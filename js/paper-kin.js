/* Toadal Eclipse: the rare ones, out of paper. variants.js says what is different about somebody and gives it a name. Here that name becomes the kind he is
   cut like, and every picture of him is dressed while it is being cut to size (sheets.js): once for each way of looking and each size, and then it is kept.

   Nothing of him is painted anew. What he has in another colour is coloured card, with its own folds and its own grain, and what he has on top of that is cut
   out and laid on. What is where on him is known from the drawings (workshop/paper/regions.js): outlines of his eyes, his mouth, his belly, his fingers, his
   head and his arms, places for spots, and places along his edge for whatever sticks out of it. All in units: 100 is as large as he is.

     K.wrap(P)       every way of painting a toad out of paper takes the name of a rare after that (paper-toads.js calls it, at its end)
     K.wear(s, ..)   for sheets.js: this picture, as whoever is being painted just now wears it
     K.now()         a word that says how he looks, for whoever keeps a picture that has been put together out of several
     K.cloth(name, colours)  the paper he is cut from
     K.box(name), K.face(name)  how much room he takes up on a page, and his face */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    K = (TE.paperKin = {}),
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }),
    casts = () => TE.sheetTable.casts,
    R = () => (TE.sheetTable && TE.sheetTable.data && TE.sheetTable.data['kin-regions']) || null;

  /* ---------- who is being painted ---------- */
  let on = null; // how he looks, as long as somebody is painting him
  const made = new WeakMap(),
    BLIND = { id: '', k: 0 };
  function guise(name) {
    const L = TE.toads.LOOKS[name];
    if (!L || !L.genes) return null;
    let g = made.get(L);
    if (g) return g;
    const s = L.genes,
      kind = L.base,
      part = q => (q.k ? q : BLIND);
    // a plain soldier wears the colours and the pattern of whoever is in charge, and has the skin he was born with
    g = { kind, z: s.z, seed: s.s, c: part(s.c), p: part(s.p), a: part(s.a), x: L.army ? BLIND : part(s.x), e: s.c.id === 'albino' && s.c.k ? BLIND : part(s.e) };
    g.plain = ![g.c, g.p, g.a, g.x, g.e].some(q => q.k);
    g.key = '~' + ['c', 'p', 'a', 'x', 'e'].map(k => g[k].id.slice(0, 5) + g[k].k).join('') + (g.p.k || g.x.k || g.c.id === 'pied' ? s.s + 'z' + s.z : '');
    made.set(L, g);
    return g;
  }
  const kindOf = name => ((TE.toads && TE.toads.LOOKS[name]) || {}).base || name;
  K.now = () => (on && !on.plain ? on.key : '');
  // f, while this is who is being painted
  function as(name, f) {
    const was = on;
    on = name ? guise(name) : null;
    try {
      return f();
    } finally {
      on = was;
    }
  }
  K.as = as;
  // How much room he takes up when he sits on a page, in units there: [left, top, right, bottom]. Nobody has to look at his picture for that, and a page that
  // has been opened from a folder is not allowed to. Nothing if there is no paper of him.
  const cut1 = name => (TE.sheets && TE.sheets.any && casts()[kindOf(name)]) || null,
    fit = A => Math.min(0.72, A.fit);
  K.box = name => {
    const A = cut1(name);
    return A && A.box.map(v => v * fit(A));
  };
  // The same for his face: { top, chin, wide: from the middle to one side }
  K.face = name => {
    const A = cut1(name);
    if (!A) return null;
    const k = fit(A),
      top = Math.min(...A.eyes.map(e => e[1] - e[3])) * k,
      chin = Math.max(...A.mouth.corners.map(q => q[1])) * k,
      wide = Math.max(...A.eyes.map(e => Math.abs(e[0]) + e[2]), ...A.mouth.corners.map(q => Math.abs(q[0]))) * k * 1.12;
    return { top, chin, wide: Math.max(wide, (chin - top) * 0.62) };
  };
  K.wrap = P => {
    // these take a name ..
    for (const [k, i] of Object.entries({ draw: 1, card: 1, large: 1, expect: 0, sprite: 0, high: 0, widest: 0, room: 0 })) {
      const f = P[k];
      P[k] = (...a) => {
        const name = a[i];
        a[i] = kindOf(name);
        return as(name, () => f(...a));
      };
    }
    // .. and these somebody in the pond, who wears whatever they wear there at the moment
    for (const k of ['mirrored', 'mud', 'ice', 'lunch']) {
      const f = P[k];
      P[k] = (c, q, ...a) => as(TE.variants ? TE.variants.of(q) : '', () => f(c, q, ...a));
    }
  };

  /* ---------- what is where ---------- */
  const GAP = '·', // between two rings of an outline
    V = (s, i) => {
      const c = s.charCodeAt(i);
      return (c > 92 ? c - 1 : c) - 35;
    },
    W = (s, i) => (V(s, i) * 91 + V(s, i + 1) - 4000) / 4;
  // The upper edge of some outlines, from the left to the right: [[x, y], ..]. For lip and chin that is where the mouth is cut.
  function top(list) {
    const at = new Map();
    for (const r of list.flatMap(n => R().line[n].split(GAP))) {
      let x = W(r, 0),
        y = W(r, 2);
      for (let i = 4; i < r.length; i += 2) {
        const X = x + (V(r, i) - 45) / 4,
          Y = y + (V(r, i + 1) - 45) / 4,
          m = Math.max(1, Math.ceil(Math.abs(X - x) / 2));
        for (let j = 0; j < m; j++) {
          const k = Math.round(lerp(x, X, j / m) / 5),
            v = lerp(y, Y, j / m);
          if (!at.has(k) || at.get(k) > v) at.set(k, v);
        }
        x = X;
        y = Y;
      }
    }
    return [...at].sort((a, b) => a[0] - b[0]).map(([k, y]) => [k * 5, y]);
  }
  const lines = [];
  function outline(n) {
    if (lines[n]) return lines[n];
    const p = new Path2D();
    for (const r of R().line[n].split(GAP)) {
      let x = W(r, 0),
        y = W(r, 2);
      p.moveTo(x, y);
      for (let i = 4; i < r.length; i += 2) p.lineTo((x += (V(r, i) - 45) / 4), (y += (V(r, i + 1) - 45) / 4));
      p.closePath();
    }
    return (lines[n] = p);
  }
  // [[x, y, r or which way is out, part]]
  const lists = new Map();
  function places(what, id) {
    const key = what + id;
    let l = lists.get(key);
    if (!l) {
      const s = R()[what][id] || '';
      l = [];
      for (let i = 0; i < s.length; i += 6) l.push([W(s, i), W(s, i + 2), what === 'rim' ? (V(s, i + 4) / 91) * TAU : V(s, i + 4) / 5, V(s, i + 5)]);
      lists.set(key, l);
    }
    return l;
  }
  K.rim = id => places('rim', id); // all along his outer edge, clockwise, in his units
  const HAS = 'EMLJBDFHANU';
  // One picture: its outlines by letter, and where its middle is, if it is not the ground under him.
  // part: which part of him it is, 0 trunk, 1 head, 2 arms, 3 jaw. -1: all of him
  const seen = new Map();
  function regions(id, n, kind) {
    const key = id + n;
    let w = seen.get(key);
    if (w) return w;
    const of = R().of[id];
    if (!of) return null;
    w = { part: -1, dx: 0, dy: 0, up: 0, from: id, rest: [kind + '.P.rest', kind + '.far'].find(q => R().mean[q]) };
    for (const [, k, v] of of[Math.min(n, of.length - 1)].matchAll(/([A-Z])(-?\d+)/g)) if (HAS.includes(k)) {
        w[k] = k === 'U' ? +v : outline(+v);
        if (k === 'L' || k === 'J') (w.lips || (w.lips = [])).push(+v);
      }
    if (w.U) w.up = w.U / 4;
    const l = id.slice(kind.length + 3);
    if (id.startsWith(kind + '.L.')) {
      w.part = /^(head|eye)/.test(l) ? 1 : l === 'arms' ? 2 : /^(jaw|mouth|lip|sac)/.test(l) ? 3 : /^(rest|fold|young)/.test(l) ? -1 : 0;
      w.from = kind + (/^(hung|legs)/.test(l) || (l === 'arms' && n) ? '.P.hang' : '.P.rest');
      if (/^eye/.test(l)) {
        const e = casts()[kind].eyes[+l[3]];
        w.dx = -e[0];
        w.dy = -e[1];
        w.eye = 1;
      }
    }
    if (!R().spots[w.from]) w.from = [kind + '.P.rest', kind + '.far'].find(q => R().spots[q]) || w.from;
    seen.set(key, w);
    return w;
  }
  const HUGE = [-400, -400, 800, 800];
  // Everything but these.
  function but(w, letters) {
    const key = '-' + letters;
    if (w[key]) return w[key];
    const p = new Path2D();
    p.rect(...HUGE);
    for (const k of letters) if (w[k]) p.addPath(w[k]);
    return (w[key] = p);
  }

  // Clip to his skin. The mouth is cut out by itself: where its outline lies over that of the lip, the two would cancel each other out.
  function skinOnly(c, w, letters) {
    c.clip(but(w, letters.replace('M', '')), 'evenodd');
    if (w.M) c.clip(but(w, 'M'), 'evenodd');
  }

  function outside(q) {
    const p = new Path2D();
    p.rect(...HUGE);
    p.addPath(q);
    return p;
  }

  /* ---------- colour ---------- */
  const rgb = h => TE.draw.hexToRgb(h),
    lum = h => {
      const [r, g, b] = rgb(h);
      return (0.3 * r + 0.59 * g + 0.11 * b) / 255;
    },
    mix = (a, b, k) => TE.draw.mix(a, b, k),
    lch = h => TE.variants.toLch(h),
    hex = v => TE.variants.fromLch(v);
  // What lies in this place gets another colour: as light or dark as from is, it becomes to, and whatever was lighter or darker than that still is. Black
  // stays black that way, and so does every cut of the knife. The hue goes last, when it is as light as it is going to be.
  function dye(c, from, to, much = 1) {
    let a = lum(from);
    const b = lum(to),
      fill = (op, col, k) => {
        if (k < 0.004) return;
        c.globalCompositeOperation = op;
        c.globalAlpha = k * much;
        c.fillStyle = col;
        c.fillRect(...HUGE);
      };
    if (b < a) {
      const g = Math.round((255 * b) / a);
      fill('multiply', `rgb(${g},${g},${g})`, 1);
    } else
      for (let i = 0; i < 3 && a < b - 0.004; i++) {
        const next = a <= 0.25 ? ((16 * a - 12) * a + 4) * a : Math.sqrt(a),
          k = Math.min(1, (b - a) / (next - a));
        fill('soft-light', '#fff', k);
        a = next;
      }
    fill('color', to, 0.94);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  function within(c, paths, fn) {
    c.save();
    for (const p of paths) c.clip(p, 'evenodd');
    fn();
    c.restore();
  }

  /* ---------- pieces of paper that are laid on ---------- */
  // t: { c, u: dots for a unit }. A piece throws a hard shadow down to the left, and its edge catches the light on the other side. Its card is not a new
  // one everywhere: a little of what it lies on comes through, or it would look printed.
  function lay(t, path, col, high = 1, much = 1) {
    const { c, u } = t,
      d = Math.max(0.8, high * 1.05 * u) / u,
      e = Math.max(0.5, 0.42 * u) / u,
      a = c.globalAlpha;
    if (high && u > 0.34) {
      c.save();
      c.translate(-0.68 * d, 0.73 * d);
      c.globalAlpha = a * 0.42 * much;
      c.fillStyle = '#061218';
      c.fill(path);
      c.restore();
      c.save();
      c.translate(0.68 * e, -0.73 * e);
      c.globalAlpha = a * much;
      c.fillStyle = mix(col, '#f6e6b4', 0.34);
      c.fill(path);
      c.restore();
    }
    c.globalAlpha = a * 0.92 * much;
    c.fillStyle = col;
    c.fill(path);
    c.globalAlpha = a;
  }
  // a line of points, cut with scissors: short straight bites with rounded corners
  function cut(p, q, close = true) {
    const n = q.length;
    if (!close) {
      q.forEach((v, i) => p[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
      return p;
    }
    const mid = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    for (let i = 0; i < n; i++) {
      const v = q[i],
        a = q[(i + n - 1) % n],
        b = q[(i + 1) % n];
      if (v[2]) {
        p[i ? 'lineTo' : 'moveTo'](v[0], v[1]);
        continue;
      }
      const s = mid(v, a, 0.34),
        e = mid(v, b, 0.34);
      p[i ? 'lineTo' : 'moveTo'](s[0], s[1]);
      p.quadraticCurveTo(v[0], v[1], e[0], e[1]);
    }
    p.closePath();
    return p;
  }
  const blot = (p, r, x, y, z, n = 8, wild = 0.25, tall = 1) => {
    const q = [],
      a0 = r() * TAU;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + (r() - 0.5) * 0.4) / n) * TAU,
        k = z * (1 - wild + 2 * wild * r());
      q.push([x + Math.cos(a) * k, y + Math.sin(a) * k * tall]);
    }
    return cut(p, q);
  };
  // So many of these places, [x, y, room, ..] with a size of its own for each, that no two of them touch.
  function apart(list, n, size, gap = 1.5) {
    const out = [];
    for (const q of list) {
      if (out.length >= n) break;
      const s = size(q);
      if (!out.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < o.s + s + gap)) out.push(Object.assign([...q], { s }));
    }
    return out;
  }
  // a strip along a line, w wide at each of its points
  function strip(p, pts, w) {
    const l = [],
      r = [],
      n = pts.length;
    pts.forEach(([x, y], i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)],
        k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        z = (typeof w === 'function' ? w(i / (n - 1)) : w) / 2,
        nx = (-(b[1] - a[1]) / k) * z,
        ny = ((b[0] - a[0]) / k) * z;
      l.push([x + nx, y + ny]);
      r.unshift([x - nx, y - ny]);
    });
    return cut(p, l.concat(r));
  }

  /* ---------- how he is dressed ---------- */
  // How much of his edge has to have room round it for what sticks out of him, in units.
  const OUT = { warty: 6, spiny: 15, fringed: 11, nosed: 16, horned: 26, mossy: 12, hairy: 14 };
  // s: what sheets.js has just cut (or still had), of the thing id its picture n. u: dots for one unit.
  K.wear = function (s, id, n, u) {
    const g = on;
    if (!g || g.plain || !s || !R()) return s;
    const mine = id.startsWith(g.kind + '.') || id === 'arrive.' + g.kind;
    if (!mine) return s;
    const key = s.key + g.key,
      pile = TE.sheets.pile,
      old = pile.get(key);
    if (old) return old;
    const wart = id === g.kind + '.L.wart',
      w = wart ? { part: 0, dx: 0, dy: 0, up: 0, from: g.kind + '.P.rest', rest: g.kind + '.P.rest', wart } : regions(id, n, g.kind);
    if (!w) return s;
    const m = OUT[g.x.id] && w.part !== 3 && !wart && !w.eye ? Math.ceil(OUT[g.x.id] * u * 1.1) : 0,
      cv = canvas(s.cv.width + 2 * m, s.cv.height + 2 * m),
      c = cv.getContext('2d'),
      mean = R().mean[id] || [],
      own = R().mean[g.kind + '.P.rest'] || R().mean[g.kind + '.far'],
      col = i => mean[i] || own[i] || own[0],
      units = () => c.setTransform(u, 0, 0, u, m - s.x + w.dx * u, m - s.y + w.dy * u);
    // Laid over itself a few times there are no half shadows any more, only card: a colour must not be laid over anything else, or it shines through.
    for (let i = 0; i < 4; i++) c.drawImage(s.cv, m, m);
    const skin = g.c.k && g.c.id !== 'pied' ? TE.variants.paint(col(0), g.c.id, g.c.k) : col(0),
      t = { c, u, w, g, skin, ink: inks(g.c.k && g.c.id !== 'pied' ? TE.variants.paint(own[0], g.c.id, g.c.k) : own[0]), A: casts()[g.kind], r: TE.draw.seeded(g.seed * 7 + 11) };
    // the eyes of a piece have their middle in the middle of the eye, and everything else is said from the ground under him
    c.setTransform(u, 0, 0, u, m - s.x, m - s.y);
    colours(t, col);
    units();
    marks(t);
    if (g.x.k) skins(t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(s.cv, m, m);
    c.globalCompositeOperation = 'source-over';
    if (m) {
      units();
      builds(t);
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    return pile.put(key, { key, cv, x: s.x - m, y: s.y - m, of: s.of, base: s.cv });
  };

  const PART = { lips: '#fbf3e0', throat: '#ecc24a', flanks: '#3a70b8', thighs: '#e28636', hands: '#d9502f', belly: '#d8482b' },
    IRIS = { copper: '#c4622d', silver: '#cfd6d4', red: '#d8322f', black: '#1b1a1a', ringed: '#58b7d6' };
  function iris(g, from) {
    const { id, k } = g.c,
      e = g.e.k;
    return id === 'albino' && k ? mix(from, '#e8718a', k) : e ? mix(from, IRIS[g.e.id], e * (g.e.id === 'ringed' ? 0.25 : 1)) : id === 'ghost' ? mix(from, '#22201f', k) : from;
  }
  // The paper somebody is cut from, skin, the dark of it, the pale of it and his eyes, as this one wears it: for whoever paints something of him that has no
  // picture of its own, a tail or only his eyes.
  K.cloth = (name, list) => {
    const g = name && guise(name);
    if (!g || g.plain) return list;
    const key = list.join();
    if (g.cloth !== key) {
      const { id, k } = g.c,
        skin = h => (h && k && id !== 'pied' ? TE.variants.paint(h, id, k) : h);
      g.cloth = key;
      g.cut = [skin(list[0]), skin(list[1]), k && ['ghost', 'albino', 'pale'].includes(id) ? skin(list[2]) : list[2], list[3] && iris(g, list[3])];
    }
    return g.cut;
  };
  // c is in the units of the picture itself here
  function colours({ c, w, g, skin, A, u }, col) {
    const bare = !R().mean[w.rest][1], // some have nothing pale about them
      k = g.c.k,
      id = g.c.id;
    if (k && id !== 'pied') {
      within(c, [but(w, bare ? 'EMN' : 'EMLJBN')], () => dye(c, col(0), skin));
      if (!bare && (id === 'ghost' || id === 'albino' || id === 'pale')) {
        const pale = new Path2D();
        for (const q of 'LJB') if (w[q]) pale.addPath(w[q]);
        within(c, [pale], () => dye(c, col(1), TE.variants.paint(col(1), 'ghost', k * 0.6)));
      }
    }
    // the eyes
    if (w.E) {
      const e = iris(g, col(3));
      if (e !== col(3)) within(c, [w.E], () => dye(c, col(3), e));
      const ring = g.e.id === 'ringed' ? '#58b7d6' : g.e.id === 'black' && g.e.k > 0.6 ? mix(skin, '#f3ead0', 0.6) : '';
      if (ring)
        within(c, [but(w, 'E')], () => {
          c.lineJoin = 'round';
          c.lineWidth = Math.max(g.e.id === 'ringed' ? 3.6 + 3.6 * g.e.k : 2.4, 2.4 / u);
          c.strokeStyle = ring;
          c.stroke(w.E);
        });
    }
    // one part of him that is a colour of its own
    const a = g.a.id,
      much = g.a.k;
    if (!a) return;
    const paint = (paths, i, all = much) => within(c, paths, () => dye(c, col(i), mix(i ? col(i) : skin, PART[a], 0.35 + 0.65 * all)));
    if (a === 'hands' && w.F) paint([w.F], 2);
    if (a === 'throat') {
      if (w.J) paint([w.J], 1);
      // and a bib of it on his chest
      if ((w.B || w.D) && A.mouth && w.part <= 0) {
        const y = (A.mouth.corners[0][1] + A.mouth.corners[1][1]) / 2,
          p = new Path2D();
        cut(p, [[-200, y - 60, 1], [200, y - 60, 1], [200, y + 16, 1], [30, y + 23], [8, y + 21.5], [-14, y + 24], [-34, y + 21], [-200, y + 17, 1]]);
        within(c, [w.B || w.D, outside(p)], () => {
          c.translate(-0.7, 1.4);
          c.fillStyle = 'rgba(6,18,24,.4)';
          c.fill(p);
        });
        paint([w.B || w.D, p], w.B ? 1 : 0);
      }
    }
    if (a === 'belly') {
      if (w.B) paint([w.B], 1);
      if (w.D) paint([w.D], 0);
    }
    if (a === 'lips' && (w.L || (bare && A.mouth && w.part % 2 && !w.eye && !w.J))) { // a throat has no lips
      // As broad at the corners as in the middle: thick in the middle and thin at the ends, it would be a row of teeth.
      if (w.L) paint([w.L], 4);
      const [m, n] = A.mouth.corners,
        l = w.top || (w.top = w.lips ? top(w.lips) : [m, m, [m[0] * 0.5, m[1] - 0.6 - w.up], [n[0] * 0.5, n[1] - 0.6 - w.up], n, n]),
        z = (2.3 + 1.9 * much) * (u < 0.95 ? 1.25 : 1),
        p = new Path2D();
      if (l.length > 3) strip(p, l.slice(1, -1).map(q => [q[0], q[1] + z * 0.42]), q => z * Math.min(1, 0.45 + 6 * Math.min(q, 1 - q)));
      c.globalAlpha = 0.45 + 0.55 * much;
      within(c, [but(w, 'M')], () => lay({ c, u }, p, PART.lips, 0.5));
      c.globalAlpha = 1;
    }
    if ((a === 'flanks' || a === 'thighs') && w.part <= 0) {
      const p = new Path2D(),
        half = A.half;
      for (const d of [-1, 1]) {
        if (a === 'flanks') p.ellipse(d * half * 0.5, -46, half * 0.34, 30, 0, 0, TAU);
        else p.ellipse(d * half * 0.72, -20, half * 0.42, 34, 0, 0, TAU);
        p.closePath();
      }
      paint([but(w, 'EMLJBDNFHA'), p], 0);
    }
  }

  /* ---------- markings ---------- */
  // The two colours that stand out on this skin.
  function inks(skin) {
    const [L, C, H] = lch(skin),
      dark = hex([clamp(L * 0.48, 0.17, 0.46), C * 0.8 + 0.012, H]),
      pale = hex([L + (0.95 - L) * 0.72, C * 0.55 + 0.01, H]);
    return { dark, pale, mark: L > 0.46 ? dark : pale };
  }
  const SKIN = 'EMLJBDNF';
  function marks(t) {
    const { c, w, g, r, u, A } = t,
      far = u < 0.95 ? 1.3 : 1, // fewer and larger ones for whoever sits across the pond
      z = lerp(0.8, 1.3, g.z) * far,
      k = g.p.k,
      ink = t.ink,
      spots = places('spots', w.from).map(q => [q[0], q[1] - (q[3] === 1 ? w.up : 0), q[2], q[3], r(), r()]),
      mine = spots.filter(q => w.part < 0 || q[3] === w.part);
    if (w.wart || w.part === 3) return;
    // everything is clipped to his skin. The outlines are in the units of the picture, and an eye has its middle elsewhere
    const zone = (letters, only, fn) => {
      c.save();
      c.translate(-w.dx, -w.dy);
      skinOnly(c, w, letters);
      if (only) c.clip(only);
      c.translate(w.dx, w.dy);
      fn();
      c.restore();
    };
    const all = fn => zone(SKIN, null, fn),
      head = fn => (w.part === 1 ? all(fn) : w.part < 0 && w.H ? zone(SKIN, w.H, fn) : w.part < 0 && !w.A ? zone(SKIN, brow(A), fn) : 0),
      rest = fn => (w.part === 0 || w.part === 2 ? all(fn) : w.part < 0 ? zone(SKIN + (w.H ? 'H' : ''), null, fn) : 0);
    if (g.c.id === 'pied') {
      // White patches, no two of them alike: a small one on his head, away from his eyes, and larger ones wherever else there is room.
      const q = TE.draw.seeded(g.seed * 3 + 5),
        P = [new Path2D(), new Path2D()],
        left = [Math.round(3 + 4 * g.c.k), g.c.k > 0.6 ? 2 : 1];
      for (const [x, y, room, part, a, b] of spots) {
        const h = part === 1 ? 1 : 0;
        if (!left[h] || b < 0.4) continue;
        const near = A.eyes ? Math.min(...A.eyes.map(e => Math.hypot(e[0] - x, e[1] - w.up - y) - Math.max(e[2], e[3]))) : 99,
          s = h ? Math.min(near - 1, 12 * z) : lerp(11, 18, a) * z;
        if (h && s < 5) continue;
        left[h]--;
        blot(P[h], q, x, y, s * 0.92, 9, 0.24);
      }
      head(() => lay(t, P[1], '#f1ead6', 0.8));
      rest(() => lay(t, P[0], '#f1ead6', 0.8));
    }
    if (!k) return;
    const E = A.eyes,
      mid = (E[0][0] + E[1][0]) / 2,
      eye = (E[0][1] + E[1][1]) / 2 - w.up,
      lips = A.mouth ? (A.mouth.corners[0][1] + A.mouth.corners[1][1]) / 2 : eye + 26,
      p = new Path2D(),
      P2 = new Path2D();
    switch (g.p.id) {
      case 'freckled':
        for (const [x, y, room, , a, b] of mine.slice(0, 20 + 36 * k))
          for (let i = 0; i < 3; i++) {
            const d = room * 0.9 * (0.25 + 0.75 * ((b * 7 * (i + 1)) % 1)),
              v = a * TAU + i * 2.2,
              s = (0.9 + 1.1 * ((a * 13 * (i + 2)) % 1)) * z;
            p.moveTo(x + Math.cos(v) * d + s, y + Math.sin(v) * d);
            p.ellipse(x + Math.cos(v) * d, y + Math.sin(v) * d, s, s * 0.86, a, 0, TAU);
          }
        all(() => lay(t, p, ink.mark, 0, 0.9));
        break;
      case 'spotted':
        for (const q of apart(mine, 12 + 26 * k, q => Math.min(q[2] * 0.86 + 0.6, (3 + 3.2 * q[4]) * z))) blot(p, r, q[0], q[1], q.s, 9, 0.1);
        all(() => lay(t, p, ink.mark, 0.7));
        break;
      case 'blotched':
        for (const q of apart(mine, (w.part < 0 ? 7 : 3) + 9 * k, q => clamp(q[2] * 1.2, 4, (7 + 6 * q[4]) * z), 0.5)) blot(p, r, q[0], q[1], q.s, 8, 0.32);
        all(() => lay(t, p, ink.mark, 0.8));
        break;
      case 'striped':
        // a pale line down its back, and its back begins at its nose
        head(() => {
          strip(p, [[mid - 1, eye - 40], [mid + 0.6, eye - 10], [mid - 0.8, eye], [mid + 0.8, lerp(eye, lips, 0.3)], [mid, lerp(eye, lips, 0.66)]], q => (q < 0.8 ? lerp(5, 8.4, q) : 8.4 * (1 - q) * 5 + 0.4) * z * (0.6 + 0.4 * k));
          lay(t, p, ink.pale, 0.8);
        });
        rest(() => {
          strip(P2, [[mid - 1, -150], [mid + 1, eye + 4]], 8 * z);
          lay(t, P2, ink.pale, 0.8);
        });
        break;
      case 'lined': {
        // from the eye to the corner of the mouth, and from there down along the arm
        const arms = spots.some(q => q[3] === 2);
        for (const d of [-1, 1]) {
          const e = E[d < 0 ? 0 : 1],
            x = A.mouth ? A.mouth.corners[d < 0 ? 0 : 1][0] : e[0] + d * 12,
            s = (4 + 2 * k) * z,
            arm = new Map();
          strip(p, [[e[0] + d * e[2] * 0.7, eye + e[3] * 0.7], [lerp(e[0], x, 0.7) + d * 2, lerp(eye, lips, 0.62)], [x + d * 3, lips + 3]], s);
          for (const q of spots.filter(q => (arms ? q[3] === 2 : q[3] === 0 && Math.abs(q[0]) > A.half * 0.42) && q[0] * d > 0)) {
            const j = Math.round(q[1] / 24),
              v = arm.get(j) || [0, 0];
            arm.set(j, [v[0] + q[0] * q[2], v[1] + q[2]]);
          }
          const l = [...arm].sort((a, b) => a[0] - b[0]).map(([j, v]) => [v[0] / v[1], j * 24]);
          if (l.length > 1) strip(P2, [[lerp(l[0][0], x, 0.7), l[0][1] - 14], ...l, [l[l.length - 1][0], l[l.length - 1][1] + 9]], s);
        }
        head(() => lay(t, p, ink.pale, 0.7));
        rest(() => lay(t, P2, ink.pale, 0.7));
        break;
      }
      case 'banded': {
        // bars across arms and legs, and never one across the face
        const gap = 15 / Math.max(1, z * 0.86);
        for (const d of [-1, 1])
          for (let i = 0, y = 4 - r() * 6; y > -96; i++, y -= gap * (0.85 + 0.3 * r())) {
            const tilt = (r() - 0.5) * 7 + 5;
            strip(p, [[d * 12, y - tilt * 0.4], [d * 60, y + 1.5], [d * 160, y + tilt]], (4 + 2.4 * k) * z * (0.85 + 0.3 * r()));
          }
        rest(() => lay(t, p, ink.mark, 0.7));
        break;
      }
      case 'masked':
        head(() => {
          const [a, b] = E,
            h = Math.max(a[3], 5),
            y = eye;
          for (const [e, d] of [[a, -1], [b, 1]])
            cut(p, [[mid + d * 2.6, y + 1.5, 1], [e[0] - d * e[2] * 1.3, y - h * 0.66], [e[0] + d * e[2] * 0.3, y - h * 1.05 - 2 * k], [e[0] + d * 60, y - h * 1.6, 1], [e[0] + d * 60, lips + 10, 1], [e[0] + d * e[2] * 1.25, lerp(y + h, lips, 0.55)], [e[0], y + h * 1.3], [e[0] - d * e[2] * 1.4, y + h * 0.72]]);
          lay(t, p, mix(ink.dark, '#20191a', 0.4), 0.8, 0.5 + 0.38 * k);
        });
        break;
      case 'marbled': {
        const tilt = r() < 0.5 ? 0.62 : -0.62;
        for (let i = 0; i < 15; i++) {
          const q = i % 3 === 1 ? P2 : p,
            b = -150 + i * 20 + r() * 6,
            f = 0.045 + r() * 0.03,
            a = r() * TAU,
            pts = [];
          for (let x = -170; x <= 170; x += 12) pts.push([x, b + x * tilt - 40 + Math.sin(x * f + a) * 7 + Math.sin(x * f * 2.3 + a * 2) * 3]);
          strip(q, pts, v => (1.4 + 5 * Math.abs(Math.sin(v * 9 + a))) * z * (0.55 + 0.45 * k));
        }
        all(() => {
          lay(t, p, ink.mark, 0.6);
          lay(t, P2, ink.pale, 0.6);
        });
        break;
      }
      case 'netted': {
        const s = 15 * z,
          j = (i, n) => {
            const h = Math.sin(i * 12.9898 + n * 78.233 + g.seed) * 43758.5453;
            return (h - Math.floor(h) - 0.5) * s * 0.42;
          },
          at = (i, n) => [(i + (n & 1) * 0.5) * s + j(i, n), -6 - n * s * 0.8 + j(n + 40, i)];
        c.lineWidth = 0;
        for (let n = -2; n < 12; n++)
          for (let i = -12; i < 12; i++) {
            const a = at(i, n);
            for (const b of [at(i + 1, n), at(i + (n & 1), n + 1)]) {
              p.moveTo(...a);
              p.lineTo(...b);
            }
          }
        all(() => {
          c.lineCap = c.lineJoin = 'round';
          c.globalAlpha = 0.6 + 0.4 * k;
          c.lineWidth = Math.max(1.5 * z * (0.7 + 0.5 * k), 1 / u);
          c.strokeStyle = ink.mark;
          c.stroke(p);
          c.globalAlpha = 1;
        });
        break;
      }
      case 'ringed': {
        // false eyes. They do not look at anything
        const pupil = new Path2D();
        for (const q of apart(mine.filter(q => q[2] > 3.2), (w.part < 0 ? 5 : 2) + 8 * k, q => Math.min(q[2] * 0.95, (4.8 + 3.4 * q[4]) * z), 3)) {
          const [x, y] = q,
            s = q.s;
          blot(p, r, x, y, s, 11, 0.06);
          blot(P2, r, x, y, s * 0.7, 10, 0.06);
          blot(pupil, r, x, y, s * 0.36, 8, 0.08);
        }
        all(() => {
          lay(t, p, ink.dark, 0.7);
          lay(t, P2, ink.pale, 0);
          lay(t, pupil, ink.dark, 0);
        });
        break;
      }
      case 'starry':
        for (const o of apart(mine, 10 + 32 * k, q => Math.min(q[2] * 1.1 + 0.6, (2.4 + 4 * q[4] * q[4]) * z), 0.4)) {
          const [x, y, , , , b] = o,
            s = o.s,
            q = [];
          for (let i = 0; i < 10; i++) {
            const v = (i / 10) * TAU + b,
              d = i % 2 ? s * 0.42 : s;
            q.push([x + Math.sin(v) * d, y - Math.cos(v) * d, 1]);
          }
          cut(p, q);
        }
        all(() => lay(t, p, '#fbf3cf', 0.6));
    }
  }
  // where the head is, in a cut that does not say so: above the mouth
  const brows = new Map();
  function brow(A) {
    let p = brows.get(A);
    if (!p) {
      brows.set(A, (p = new Path2D()));
      const y = A.mouth ? A.mouth.corners[0][1] : A.eyes[0][1] + 24;
      p.rect(-400, -400, 800, 400 + y);
    }
    return p;
  }

  /* ---------- skin and build ---------- */
  // What happens to the skin itself. Some have markings of their own, and those have to stay on a smooth one as well.
  const MARKED = { dart: 0.26, peeper: 0.3, wood: 0.3, bullfrog: 0.42, redeye: 0.5 };
  function skins(t) {
    const { c, w, g, r, u, A } = t,
      k = g.x.k,
      ink = t.ink,
      z = u < 0.95 ? 1.25 : 1;
    const zone = fn => {
      c.save();
      c.translate(-w.dx, -w.dy);
      skinOnly(c, w, SKIN);
      c.translate(w.dx, w.dy);
      fn();
      c.restore();
    };
    if (g.x.id === 'smooth')
      // no warts, no folds: one clean sheet, and most of what was on it is gone
      zone(() => {
        c.globalAlpha = (MARKED[g.kind] || 0.62) * k;
        c.fillStyle = t.skin;
        c.fillRect(...HUGE);
        c.globalAlpha = 1;
      });
    if (w.part === 3 || w.wart) return;
    const mine = places('spots', w.from).filter(q => w.part < 0 || q[3] === w.part);
    if (g.x.id === 'warty') {
      const p = new Path2D(),
        top = new Path2D();
      for (const q of apart(mine.map(q => [q[0], q[1] - (q[3] === 1 ? w.up : 0), q[2], 0, r()]), 12 + 24 * k, q => Math.min(q[2] * 0.8, 1.8 + 3.6 * q[4] * q[4]) * z, 1.6)) {
        blot(p, r, q[0], q[1], q.s, 8, 0.12);
        if (q.s > 2.6) blot(top, r, q[0] + q.s * 0.26, q[1] - q.s * 0.3, q.s * 0.42, 6, 0.14);
      }
      zone(() => {
        lay(t, p, mix(t.skin, ink.pale, 0.24), 1.2);
        lay(t, top, mix(t.skin, ink.pale, 0.55), 0);
      });
    }
    if (g.x.id === 'wrinkled' && !w.eye) {
      // Loose skin hangs: so every fold goes down at its ends. One that goes up there would be a smile.
      const E = A.eyes,
        mid = (E[0][0] + E[1][0]) / 2,
        eye = (E[0][1] + E[1][1]) / 2 - w.up,
        gap = Math.max(6, (E[1][0] - E[1][2] - E[0][0] - E[0][2]) / 2),
        p = new Path2D(),
        fold = (x, y, l, h, tilt = 0) => strip(p, [[x - l, y + h + tilt], [x - l * 0.4, y + h * 0.1 + tilt * 0.4], [x + l * 0.4, y + h * 0.1 - tilt * 0.4], [x + l, y + h - tilt]], v => 0.3 + 2.2 * z * Math.sin(Math.PI * v) * (0.6 + 0.4 * k));
      if (w.part < 0 || w.part === 1) for (let i = 0; i < 1 + 2 * k; i++) fold(mid + r() * 2 - 1, eye - 4 - i * 6.4, gap * (1.05 - i * 0.12), 2.4);
      for (const [x, y, room, part] of mine.filter(q => q[2] > 4 && q[3] !== 1).slice(0, 5 + 12 * k)) if (part !== 1) fold(x, y, room * 1.2, room * 0.45, (x < 0 ? 1 : -1) * room * 0.3);
      zone(() => {
        c.save();
        c.translate(0.5, 1);
        c.globalAlpha = 0.7;
        c.fillStyle = ink.pale;
        c.fill(p);
        c.restore();
        c.fillStyle = hex([0.24, 0.03, lch(t.skin)[2]]);
        c.fill(p);
      });
    }
  }
  // What sticks out of him, some of it in front of him and some of it behind.
  function builds(t) {
    const { c, w, g, r, u, A } = t,
      k = g.x.k,
      ink = t.ink,
      z = lerp(0.85, 1.2, g.z) * (u < 0.95 ? 1.2 : 1),
      whole = w.part < 0,
      edge = places('rim', w.from)
        .map(q => [q[0], q[1] - (q[3] === 1 ? w.up : 0), Math.cos(q[2]), Math.sin(q[2]), q[3], r(), r()])
        .filter(q => whole || q[4] === w.part),
      behind = fn => {
        c.globalCompositeOperation = 'destination-over';
        fn();
        c.globalCompositeOperation = 'source-over';
      },
      // the other way round: what lies on top is laid first
      under = (p, col, high = 1) =>
        behind(() => {
          const d = Math.max(0.8, high * 1.1 * u) / u,
            e = Math.max(0.5, 0.42 * u) / u;
          c.fillStyle = col;
          c.fill(p);
          c.translate(0.68 * e, -0.73 * e);
          c.fillStyle = mix(col, '#f6e6b4', 0.34);
          c.fill(p);
          c.translate(-0.68 * (d + e), 0.73 * (d + e));
          c.globalAlpha = 0.45;
          c.fillStyle = '#061218';
          c.fill(p);
          c.globalAlpha = 1;
          c.translate(0.68 * d, -0.73 * d);
        }),
      p = new Path2D(),
      p2 = new Path2D();
    switch (g.x.id) {
      case 'warty':
        for (const [x, y, nx, ny, , a, b] of edge) if (a < 0.2 + 0.4 * k) blot(p, r, x - nx * 0.8, y - ny * 0.8, (2.2 + 2.6 * b) * z, 8, 0.12);
        under(p, mix(t.skin, ink.pale, 0.2));
        break;
      case 'spiny':
        for (const [x, y, nx, ny, part, a, b] of edge) {
          if (ny > 0.35 || (part === 1 && ny > -0.2) || a > 0.35 + 0.65 * k) continue;
          const l = (6 + 7 * b) * z * (0.6 + 0.4 * k),
            s = 2.6 * z;
          cut(b > 0.5 ? p : p2, [[x - nx * 3 + ny * s, y - ny * 3 - nx * s, 1], [x + nx * l + ny * (a - 0.5) * 3, y + ny * l, 1], [x - nx * 3 - ny * s, y - ny * 3 + nx * s, 1]]);
        }
        under(p, mix(t.skin, ink.pale, 0.7));
        under(p2, mix(t.skin, ink.pale, 0.25));
        break;
      case 'fringed':
        // frills along arms and legs, in two layers
        for (const [x, y, nx, ny, part, a, b] of edge) {
          if (part === 1) continue;
          blot(p, r, x + nx * 0.8, y + ny * 0.8, (4 + 2 * a) * z * (0.7 + 0.3 * k), 7, 0.16);
          if (k > 0.6) blot(p2, r, x + nx * 3.4, y + ny * 3.4, (3.8 + 2.6 * b) * z, 7, 0.2);
        }
        under(p, mix(t.skin, ink.pale, 0.45), 0.7);
        under(p2, mix(ink.mark, t.skin, 0.42), 0.8);
        break;
      case 'hairy':
        for (const [x, y, nx, ny, part, a, b] of edge) {
          if (part === 1 && ny < -0.6) continue;
          for (let i = 0; i < 2 + 2 * k; i++) {
            const v = ((a * 7.3 + i * 0.37) % 1) - 0.5,
              l = (5 + 6.5 * ((b * 5.1 + i * 0.61) % 1)) * z * (0.6 + 0.4 * k),
              X = x + ny * v * 6 - nx * 2,
              Y = y - nx * v * 6 - ny * 2,
              dx = nx + ny * v * 0.8,
              dy = ny - nx * v * 0.8 + 0.5;
            strip(i & 1 ? p : p2, [[X, Y], [X + dx * l * 0.6, Y + dy * l * 0.45], [X + dx * l, Y + dy * l]], q => 1.7 * z * (1 - q) + 0.35);
          }
        }
        under(p, ink.dark, 0.5);
        under(p2, mix(ink.dark, t.skin, 0.45), 0.5);
        break;
      case 'mossy': {
        const patch = new Path2D(),
          light = new Path2D(),
          top = edge.filter(q => q[3] < -0.35);
        for (const [x, y, nx, ny, , a, b] of top) {
          if (a > 0.45 + 0.55 * k) continue;
          blot(patch, r, x - nx * 2, y - ny * 2.4, (5 + 4.6 * b) * z, 9, 0.22, 0.86);
          if (b > 0.4) blot(light, r, x - nx * 1 + 1.5, y - ny * 1 - 2, (2.6 + 2.6 * a) * z, 8, 0.24, 0.8);
        }
        const lower = places('spots', w.from).filter(q => (whole || q[3] === w.part) && (q[3] !== 1 || !A.eyes || q[1] < A.eyes[0][1]));
        for (const [x, y, room, part] of lower.slice(0, 4 + 8 * k)) blot(patch, r, x, y - (part === 1 ? w.up : 0), Math.min(room, 5 + 3 * r()) * z, 9, 0.24, 0.8);
        c.save();
        lay(t, patch, '#5d7f35', 1);
        lay(t, light, '#8fab4e', 0.7);
        c.restore();
        break;
      }
      case 'horned':
        if (whole || w.part === 1)
          A.eyes.forEach(([x, y, rx, ry], i) => {
            const d = i ? 1 : -1,
              s = Math.max(rx, 9),
              Y = y - w.up - Math.max(ry, 6) * 1.02,
              l = (12 + 9 * k) * z * clamp(s / 9, 0.8, 1.25);
            cut(p, [[x - d * s * 0.95, Y + 2.5, 1], [x - d * s * 0.2, Y - l * 0.36], [x + d * s * 0.95, Y - l, 1], [x + d * s * 0.98, Y - l * 0.3], [x + d * s * 1.12, Y + 4, 1], [x + d * s * 0.2, Y + 1.4]]);
          });
        lay(t, p, mix(t.skin, ink.pale, 0.5), 1.6);
        break;
      case 'nosed':
        if ((whole || w.part === 1) && A.nose) {
          const [x, y] = A.nose,
            Y = y - w.up,
            l = (9 + 8 * k) * z;
          cut(p, [[x - 6.4, Y + 3.4], [x - 4.2, Y - l * 0.42], [x + 1.6, Y - l, 1], [x + 5, Y - l * 0.36], [x + 6.6, Y + 3.6], [x, Y + 5.6]]);
          lay(t, p, mix(t.skin, ink.pale, 0.34), 2);
        }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
