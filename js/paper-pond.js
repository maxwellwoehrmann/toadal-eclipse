/* Toadal Eclipse: the pond, cut out of paper.
   The sky with its sheets of light, the far bank, the water, the pads and the reeds. backdrop.js paints the old ones, and over() lays these on top
   of it: whoever asks for a backdrop gets this one as soon as its sheets have come, and the old one until then, or for ever.
   Nothing here is painted twice. A pond at a certain hour is one still picture and five sheets of water, cut to the dots of the screen once.
   Between two hours the pictures of both are laid over each other in fifty steps, one sheet at a time, so that no frame notices it. What is
   put on the screen is always one single picture, ground, in which only the water is laid anew, fifteen times a second.
   The numbers are the artists' (sheet-table.js, data). Lengths are in units of the approved picture: 840 of them are as wide as the pond. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    P = (TE.paperPond = {}),
    { mix, seeded } = TE.draw,
    D = name => TE.sheetTable.data[name];
  const lerp = (a, b, t) => a + (b - a) * t,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    LAMP = [0.68, -0.73], // where the light comes from: the upper right, always
    ORDER = ['dawn', 'noon', 'dusk', 'night'];
  const make = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  // One that covers everything that was there. That is copied, and not mixed.
  const solid = (w, h) => {
    const cv = make(w, h);
    return [cv, cv.getContext('2d', { alpha: false })];
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    hex = q => '#' + q.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''),
    lin = v => (clamp(v, 0, 255) / 255) ** 2.2;
  // Where paper is cut it catches the lamp. The recipe is the artists'.
  const edgeOf = (col, lamp, k) => {
    const L = rgb(lamp);
    return hex(rgb(col).map((v, i) => 255 * lerp(lin(v * 1.25 + 12), lin(L[i]), k) ** (1 / 2.2)));
  };
  // An outline: a flat list of x, y in tenths of a unit, put into a path at x, y, one unit k pixels long.
  const trace = (p, L, x, y, k) => {
    k /= 10;
    for (let i = 0; i < L.length; i += 2) i ? p.lineTo(x + L[i] * k, y + L[i + 1] * k) : p.moveTo(x + L[0] * k, y + L[1] * k);
    p.closePath();
    return p;
  };

  /* ---------- the hours ---------- */
  // Which two hours it is between, and how far: { a, b, k }. With only one there is no b.
  const pairOf = L => {
    const h = ORDER.filter(n => L[n] > 0.001);
    if (h.length < 2) return { a: h[0] || 'night', b: '', k: 0 };
    const i = h.length === 2 ? h.findIndex(n => h.includes(ORDER[(ORDER.indexOf(n) + 1) % 4])) : 0,
      a = h[Math.max(0, i)],
      b = h.find(n => n !== a);
    return { a, b, k: L[b] / (L[a] + L[b]) };
  };
  // The paints of a pond, for whoever asks backdrop.js what light it is. Without its paper it has its old ones.
  P.paints = pond => (TE.sheets.any && D('light') && PONDS[pond] ? PONDS[pond].hours() : null);
  // One light on its way to being another, for a journey in time.
  P.between = (A, B, k) => {
    const L = { pond: B.pond };
    for (const n in B) {
      const [a, b] = [A[n], B[n]];
      if (typeof b === 'number') L[n] = lerp(a || 0, b, k);
      else if (n !== 'pond') L[n] = Array.isArray(b) ? b.map((v, i) => mix(a[i], v, k)) : mix(a, b, k);
    }
    return L;
  };
  const listOf = (pond, h) => (PONDS[pond] || PONDS.garden).hours()[h];
  // something the lists of the hours have, at this moment
  const at = (pond, q, pick) => (q.b ? mix(pick(listOf(pond, q.a)), pick(listOf(pond, q.b)), q.k) : pick(listOf(pond, q.a)));

  /* ---------- painted paper ---------- */
  // A paint with the grain of the paper in it, to fill a path with. It is cut to the size of the screen, so one dot of it is one dot there, and
  // laid down four times, turned over, so that the strokes join.
  const dyed = TE.lost.keep(new Map());
  function paint(c, col, kind, tk, u, dpr) {
    const T = D('garden').tiles[kind],
      id = 'paper.' + kind;
    if (!tk || !T || !TE.sheets.has(id)) return col;
    if (c.paper) return c.paper(col, kind, tk, u, dpr); // see P.later
    const z = u * dpr,
      key = [kind, col, tk, z.toFixed(3)].join();
    let p = dyed.get(key);
    if (!p) {
      const s = TE.sheets.cut(id, z, 0, 1),
        w = Math.max(8, Math.round(T[0] * z)),
        h = Math.max(8, Math.round(T[1] * z)),
        n = T[2] ? 2 : 1,
        q = make(w * n, h * n),
        g = q.getContext('2d');
      g.fillStyle = col;
      g.fillRect(0, 0, w * n, h * n);
      g.globalCompositeOperation = 'overlay';
      g.globalAlpha = tk;
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++) {
          g.setTransform(a ? -1 : 1, 0, 0, b ? -1 : 1, a * 2 * w, b * 2 * h);
          g.drawImage(s.cv, -s.x, -s.y, w, h, 0, 0, w, h);
        }
      p = c.createPattern(q, 'repeat');
      TE.draw.scrap(q); // the pattern has a copy of its own
      if (dyed.size > 48) dyed.delete(dyed.keys().next().value);
    } else dyed.delete(key);
    p.at = root.performance.now();
    dyed.set(key, p); // the one that has not been asked for the longest goes first
    p.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0]));
    return p;
  }
  // Each of them is some megabytes, and a pond is laid out of fifty. Whichever has not been asked for in a while goes.
  function dry() {
    const now = root.performance.now();
    for (const [key, p] of dyed) {
      if (now - p.at < 1000) break;
      dyed.delete(key);
    }
  }
  // One large sheet: a hard shadow to the lower left, a lit edge to the upper right, the paper. path(p, dx, dy) puts its outline into p.
  // thin: for one that is laid anew in every frame, only as much of all that as is seen. under(p) puts what lies on top of it into p, a little smaller.
  function sheet(c, path, col, o) {
    const { u, list, dpr } = o,
      d = (o.lift === undefined ? 3 : o.lift) * u,
      e = (o.edge === undefined ? 0.8 : o.edge) * u,
      out = v => {
        const p = new Path2D();
        path(p, LAMP[0] * v, LAMP[1] * v);
        if (v && o.thin) p.addPath(whole);
        return p;
      },
      whole = out(0),
      rule = o.thin ? 'evenodd' : 'nonzero';
    if (d) {
      c.save();
      c.globalAlpha *= list.shadow[1];
      c.fillStyle = list.shadow[0];
      c.fill(out(-d), rule);
      c.restore();
    }
    if (e) {
      c.fillStyle = edgeOf(col, list.glow, o.shine || 0.2);
      c.fill(out(e), rule);
    }
    c.fillStyle = paint(c, col, o.kind || 'roll', o.tk === undefined ? 0.5 : o.tk, u, dpr);
    if (o.under) o.under(whole);
    c.fill(whole, rule);
    return whole;
  }

  /* ---------- the garden: the far side of the water ---------- */
  // Where everything stands in a pond W by H with its horizon at hz.
  function place(W, H, hz) {
    const G = D('garden'),
      q = G.place,
      U = Math.min(W, H * 1.15),
      t = clamp((W - q.from[0]) / (q.from[1] - q.from[0])),
      u = U / lerp(...q.units, t),
      top = hz - q.top * U,
      foot = top + q.foot * u,
      x = n => lerp(...['narrow', 'wide'].map(k => q[k][n][0] * W + q[k][n][1] * u), t),
      tree = {};
    for (const n in G.outlines) if (n !== 'house') tree[n] = [x(n), foot, u];
    return {
      W,
      H,
      U,
      hz,
      u,
      top,
      foot,
      water: hz + q.water * U,
      tree,
      tuft: Object.fromEntries(G.tufts.map(t => [t.is, x(t.is)])),
      house: { x: x('house'), y: foot, u: (lerp(...q.house, t) * U) / 88 }
    };
  }
  const stamp = (c, id, x, y, k, o) => TE.sheets.draw(c, id, x, y, k, { units: 1, ...o });
  // The paper of the sky, and behind her the four sheets of light. The two inner ones belong to her and are as large as she is. The outer ones go
  // down behind the hills, or they would be bags hanging in the air.
  // part: only so many of its sheets, from one to another. For cutting its papers in good time, a few in each frame.
  // Whoever comes after her lends it a little of his own colour, the more the nearer it is to him.
  function skyPaper(c, g, list, moon, part) {
    if (moon && !moon.gone) list = shone(list, moon.id);
    const q = g.place,
      { reach } = D('garden'),
      rings = part ? D('garden').rings.slice(...part) : D('garden').rings,
      o = { u: q.u, list, dpr: g.dpr, thin: g.thin };
    c.fillStyle = paint(c, list.rings[0], 'roll', 0.5, q.u, g.dpr);
    if (!moon || moon.gone) return c.fillRect(0, 0, g.W, q.water + 2);
    const near = moon.r / 84,
      far = Math.max(near, (q.hz - moon.y) / reach),
      ring = (p, r, dx = 0, dy = 0, k = 1) => trace(p, r.line, moon.x + dx, moon.y + dy, (r.group === 'far' ? far : near) * k),
      under = i => (g.thin && rings[i] ? p => ring(p, rings[i], 0, 0, rings[i].group === 'far' ? 0.996 : 0.985) : null),
      all = new Path2D();
    all.rect(0, 0, g.W, q.water + 2);
    if (g.thin) under(0)(all);
    c.fill(all, 'evenodd');
    rings.forEach((r, i) => sheet(c, (p, dx, dy) => ring(p, r, dx, dy), list.rings[r.paint], { ...o, under: under(i + 1), lift: r.lift, edge: r.edge, shine: r.shine }));
  }
  const own = new WeakMap();
  function shone(list, id) {
    const light = id && TE.planets.light(id);
    if (!light) return list;
    let s = own.get(list);
    if (!s || s.id !== id) own.set(list, (s = { id, list: { ...list, rings: list.rings.map((v, i) => mix(v, light[0], light[1] * [0.06, 0.16, 0.3, 0.5, 0.72][i])) } }));
    return s.list;
  }
  // Where it is, how large its light is, and whose. gone: there is none, or it is still on its way.
  const moonOf = (s, W, H, U) => {
    const m = s.moon,
      gone = !!m.gone || (!!m.up && !m.up.lit),
      id = gone ? '' : m.id || TE.planets.up();
    return { x: m.x * W, y: m.y * H, r: m.r * U * (id ? TE.planets.halo(id) : 1), gone, id };
  };
  function gardenLand(c, g, list, hour) {
    const q = g.place,
      G = D('garden'),
      { u, foot, W, U } = q,
      X = W / 2,
      o = { u, list, dpr: g.dpr };
    c.save();
    c.beginPath();
    c.rect(0, 0, W, q.water + 0.03 * U);
    c.clip();
    if (hour === 'dusk') stamp(c, 'garden.dusk', X, foot, u * Math.max(1, W / u / 1400));
    if (hour === 'dawn') stamp(c, 'garden.morning', X, foot, u * Math.max(1, W / u / 1036));
    const hill = sheet(c, (p, dx, dy) => trace(p, G.hills.line, X + dx, foot + dy, u), list.far, { ...o, ...G.hills, kind: 'sponge', tk: 0.9 });
    c.save();
    c.clip(hill);
    c.fillStyle = paint(c, list.farlit, 'sponge', 0.9, u, g.dpr);
    for (const l of G.hills.lit) c.fill(trace(new Path2D(), l, X, foot, u));
    c.restore();
    for (const n of G.order) if (q.tree[n]) stamp(c, 'garden.' + n + '@' + hour, ...q.tree[n]);
    sheet(c, (p, dx, dy) => trace(p, G.bank.line, X + dx, foot + dy, u), list.bank, { ...o, ...G.bank, kind: 'roll', tk: 0.62 });
    for (const t of G.tufts) {
      const put = d => {
        const p = new Path2D();
        for (const l of t.lines) trace(p, l, q.tuft[t.is] - 0.68 * d, foot + t.y * u + 0.73 * d, u);
        return p;
      };
      c.save();
      c.globalAlpha *= list.shadow[1];
      c.fillStyle = list.shadow[0];
      c.fill(put(0.8 * u));
      c.restore();
      c.fillStyle = list.grass;
      c.fill(put(0));
    }
    stamp(c, 'garden.house@' + hour, q.house.x, q.house.y, q.house.u);
    c.restore();
  }
  // Everything that stands beyond the water, bare, one path for each piece: whatever is behind it is cut out with these. Where two of them lie over
  // each other a single path would open a hole.
  function gardenFar(q) {
    const G = D('garden'),
      piece = n => {
        const p = new Path2D(),
          [x, y, u] = q.tree[n] || [q.house.x, q.house.y, q.house.u];
        for (const l of G.outlines[n]) trace(p, l, x, y, u);
        return p;
      };
    return [...Object.keys(G.outlines).map(piece), trace(new Path2D(), G.hills.line, q.W / 2, q.foot, q.u), trace(new Path2D(), G.bank.line, q.W / 2, q.foot, q.u)];
  }
  // How far down the sky goes, across the pond: n places, each a share of the way to the horizon. Out of the outlines alone.
  function gardenRoof(q, n) {
    const G = D('garden'),
      out = new Float32Array(n).fill(1),
      one = (L, x, y, k) => {
        k /= 10;
        for (let i = 0; i < L.length; i += 2) {
          const j = (i + 2) % L.length,
            a = [x + L[i] * k, y + L[i + 1] * k],
            b = [x + L[j] * k, y + L[j + 1] * k],
            s = n / q.W,
            lo = Math.min(a[0], b[0]) * s,
            hi = Math.max(a[0], b[0]) * s;
          for (let m = Math.max(0, Math.floor(lo)); m <= Math.min(n - 1, Math.floor(hi)); m++) {
            const t = clamp(((m + 0.5) / s - a[0]) / (b[0] - a[0] || 1e-9));
            out[m] = Math.min(out[m], lerp(a[1], b[1], t) / q.hz);
          }
        }
      };
    for (const k in G.outlines) {
      const [x, y, u] = q.tree[k] || [q.house.x, q.house.y, q.house.u];
      for (const l of G.outlines[k]) one(l, x, y, u);
    }
    one(G.hills.line, q.W / 2, q.foot, q.u);
    return out;
  }

  /* ---------- which ponds there are ---------- */
  // sheets(hour): what has to have come before it can be laid. hours(): its paints. land: the far bank at an hour, on the still picture.
  // far: the bare outlines of it. lamps: something that is lit there.
  const PONDS = {
    garden: {
      hours: () => D('light').hours,
      sheets: h => ['garden', 'garden-paper', 'moon', 'garden-' + h, 'water', 'water-' + h, 'water-green-' + h],
      water: h => 'water.paper@' + h,
      pads: { leaf: 'pad.leaf', yours: 'pad.yours' },
      reeds: true,
      land: gardenLand,
      far: gardenFar,
      roof: gardenRoof,
      lamps(c, g, q) {
        const h = g.place.house,
          { on } = D('garden').house,
          much = h => (q.a === h ? 1 - q.k : q.b === h ? q.k : 0),
          dark = on.night && (much('night') > 0.3 || much('dusk') > 0.4), // the same sums as in answers.js
          lit = [0, 1].map(i => {
            const v = TE.backdrop.touched.lamps[i];
            return v === undefined ? dark : v;
          });
        if (dark && (lit[0] || lit[1])) stamp(c, 'garden.door', h.x, h.y, h.u);
        lit.forEach((v, i) => v && stamp(c, 'garden.win.' + (i + 1), h.x, h.y, h.u));
        return lit;
      }
    }
  };
  // The other places are in paper-ponds.js, and cut with the same scissors.
  P.kit = { PONDS, LAMP, lerp, clamp, make, solid, rgb, hex, edgeOf, paint, sheet, trace, D, stamp, place };
  // Two hours are kept at a time, so that the next can come while this one is there: morning and evening share a place, and so do noon and night.
  const slotOf = (name, h) => 'pond-' + name.replace('-' + h, '') + (ORDER.indexOf(h) % 2);
  const fetch = (pond, h) => PONDS[pond].sheets(h).forEach(n => TE.sheets.want(n, n.endsWith('-' + h) && !PONDS[pond].loose ? slotOf(n, h) : undefined));
  // The water is one very large sheet. Five pictures are cut from it, and then nobody needs it until the pond has another size or another hour. Whatever else
  // there is of an hour comes from the others. wet: only that one, or only those. They may be asleep (sheets.js), and then somebody has to get them up first.
  const waterOf = (pond, h) => TE.sheetTable.things[PONDS[pond].water(h)].in,
    papers = (pond, h, wet) => PONDS[pond].sheets(h).filter(n => (n === waterOf(pond, h)) === !!wet),
    here = (pond, h, wet) => papers(pond, h, wet).every(TE.sheets.awake),
    // All of them at once, except that there is never the water of two hours on the table: work() gets the second one up when it has done with the first.
    rouse = (pond, { a, b }) => [...PONDS[pond].sheets(a), ...(b ? papers(pond, b) : [])].forEach(TE.sheets.wake);
  Object.assign(P.kit, { waterOf, papers, held: () => false }); // held: somebody else is going to cut from it in a moment

  /* ---------- one pond, at one size ---------- */
  const STEPS = 48; // so many between two hours
  // s: what the backdrop is told about the pond. Everything in dots is a whole number, or it would be blurred.
  function pondOf(s, W, H) {
    const hz = s.horizon * H,
      U = Math.min(W, H * 1.15),
      kind = PONDS[s.pond],
      w = Math.ceil(W * s.dpr),
      h = Math.ceil(H * s.dpr),
      moon = moonOf(s, W, H, U),
      wa = D('water').sheets,
      g = { pond: s.pond, kind, W, H, U, hz, w, h, dpr: s.dpr, u: U / 840, place: place(W, H, hz), moon, sets: {}, tasks: [], key: keyOf(s, W, H), tick: -9 };
    g.line = g.place.water;
    g.cut = Math.round(g.line * g.dpr); // the first row of water
    g.down = (H - g.line) / (D('water').unit.deep * g.u); // the water of a telephone is deeper than that of the picture
    const spare = wa.spare * g.u;
    g.side = moon.x; // the sheets are laid from under the Moon outwards, and in a very wide window they are stretched
    g.wide = Math.max(1, (g.side + spare) / (-wa.left * g.u), (W - g.side + spare) / (wa.right * g.u));
    [g.cv, g.c] = solid(w, h);
    return g;
  }
  const keyOf = (s, W, H) => {
    const { gone, id } = moonOf(s, 1, 1, 1);
    return [s.pond, W, H, s.dpr, s.horizon, s.moon.x, s.moon.y, s.moon.r, gone, id].join();
  };

  // The pictures of one hour: the still one, and the water. They are cut one after the other, one in each frame, long before anybody needs them.
  function setOf(g, h) {
    if (g.sets[h]) return g.sets[h];
    const list = listOf(g.pond, h),
      tall = g.kind.tall ? g.kind.tall.boxes(g) : [], // what stands in front of the clouds
      S = (g.sets[h] = { h, pics: [], left: 6 + tall.length + (g.kind.loose ? 0 : 1) }),
      done = (i, q) => {
        S.pics[i] = q;
        S.left--;
      };
    g.tasks.push([
      S,
      () => {
        const [cv, c] = solid(g.w, g.kind.bed ? g.h : g.cut + Math.ceil(0.035 * g.U * g.dpr));
        c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
        c.imageSmoothingQuality = 'high';
        skyPaper(c, g, list, g.moon);
        // The shore is cut out first, and then laid on the sky: when the pond changes its size it has to stand there without this one.
        const top = g.kind.loose ? 0 : Math.max(0, Math.floor((Math.min(...g.kind.roof(g.place, 200, g)) * g.hz - 9 * g.u) * g.dpr)),
          shore = make(g.w, g.cut + Math.ceil(0.035 * g.U * g.dpr) - top),
          q = shore.getContext('2d'),
          stands = () => {
            S.shore = { cv: shore, x: 0, y: top };
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.drawImage(shore, 0, top);
            c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
          };
        q.setTransform(g.dpr, 0, 0, g.dpr, 0, -top);
        q.imageSmoothingQuality = 'high';
        if (!g.kind.loose) {
          g.tasks.unshift([
            S,
            () => {
              g.kind.land(q, g, list, h);
              stands();
              done(0, { cv, x: 0, y: 0 });
            }
          ]);
          return S.left--;
        }
        // a place with a hundred pieces is cut in as many frames as it takes
        const far = P.later(q),
          near = P.later(c);
        g.kind.land(far, g, list, h);
        if (g.kind.round) g.kind.round(near, g, list, h);
        if (g.kind.bed) g.kind.bed(near, g, list, h); // there is more ground than water here
        const todo = [...far.todo.map(f => () => f(q)), stands, ...near.todo.map(f => () => f(c))];
        let i = 0;
        const some = () => {
          const t0 = root.performance.now();
          while (i < todo.length) {
            todo[i++]();
            if (i % 8 === 0 && root.performance.now() - t0 > 5) return g.tasks.unshift([S, some]);
          }
          done(0, { cv, x: 0, y: 0 });
        };
        g.tasks.unshift([S, some]);
      }
    ]);
    tall.forEach((box, i) => g.tasks.push([S, () => done(6 + i, g.kind.tall.cut(box, g, list, h))]));
    for (let i = 0; i < 5; i++) g.tasks.push([S, () => done(i + 1, waterSheet(g, h, i)), true]);
    return S;
  }
  // One sheet of water. It can slide to both sides without showing its ends, and it only goes as far down as it is seen.
  function waterSheet(g, h, i) {
    const id = g.kind.water(h),
      t = TE.sheetTable.things[id],
      { slide, bob } = D('water').sheets,
      [, , , ph, , ay] = t.at[0][i], // in dots of the coarse picture
      z = g.dpr * g.u,
      dn = z * g.down,
      side = Math.ceil(slide[i] * 3 * z) + 1,
      up = Math.ceil(bob[i] * 3 * z) + 1,
      top = Math.floor((-ay / t.unit) * dn),
      end = Math.min(Math.ceil(((ph - ay) / t.unit) * dn), g.h - g.cut + up),
      cv = make(g.w + side * 2, end - top),
      c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.setTransform(g.wide, 0, 0, g.down, side + g.side * g.dpr, -top);
    stamp(c, id, 0, 0, z, { frame: i });
    if (g.kind.dye) dip(cv, c, listOf(g.pond, h), i, g);
    return { cv, x: -side, y: top };
  }
  // The same sheet out of another paper: its outline is kept, and nothing else of it. The edge catches the lamp again.
  function dip(cv, c, list, i, g) {
    const w = cv.width,
      h = cv.height,
      e = Math.max(1, Math.round(0.9 * g.u * g.dpr)),
      only = make(w, h),
      o = only.getContext('2d'),
      col = list.sheets[i];
    c.setTransform(1, 0, 0, 1, 0, 0);
    // what is half there is a shadow, and it is cast anew
    c.globalCompositeOperation = 'destination-in';
    for (let n = 0; n < 2; n++) c.drawImage(cv, 0, 0);
    o.drawImage(cv, 0, 0);
    o.globalCompositeOperation = 'source-in';
    o.fillStyle = paint(o, col, 'roll', 0.62, g.u, 1);
    o.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = edgeOf(col, list.glow, 0.3);
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-atop';
    c.drawImage(only, i ? -e : 0, i ? e : 0);
    if (!i) return void TE.draw.scrap(only);
    c.globalCompositeOperation = 'destination-over';
    o.globalCompositeOperation = 'source-in';
    o.fillStyle = `rgba(${rgb(list.shadow[0]).join()},${list.shadow[1] * 0.8})`;
    o.fillRect(0, 0, w, h);
    c.drawImage(only, -2 * e, -e);
    TE.draw.scrap(only);
  }
  // So many pieces of it in this frame, and no other one when it has taken long already: ms.
  function work(g, n, ms = 6) {
    const t0 = root.performance.now();
    while (n-- > 0 && g.tasks.length) {
      const i = g.tasks.findIndex(([S, , wet]) => here(g.pond, S.h, wet));
      if (i < 0) return papers(g.pond, g.tasks[0][0].h, g.tasks[0][2]).forEach(TE.sheets.wake);
      const [S, cut, wet] = g.tasks.splice(i, 1)[0];
      cut();
      if (wet && !g.tasks.some(q => q[2] && q[0] === S)) {
        if (!P.kit.held(waterOf(g.pond, S.h))) TE.sheets.nap(waterOf(g.pond, S.h), true);
        const other = g.tasks.find(q => q[2]);
        if (other) TE.sheets.wake(waterOf(g.pond, other[0].h));
      }
      if (n < 99 && root.performance.now() - t0 > ms) return;
    }
  }
  const ready = (g, h) => g.sets[h] && !g.sets[h].left;
  // Between two hours it takes both of them: with only one it would be deep night for a moment, or noon. But a sheet that never arrives holds up nobody.
  const WAIT = 1500;
  function whole(g, q) {
    if (!ready(g, q.a)) return false;
    if (!q.b || q.k <= 0.02 || ready(g, q.b)) return true;
    const now = root.performance.now();
    if (!g.wait || g.wait[0] !== q.a + q.b) g.wait = [q.a + q.b, now];
    return now - g.wait[1] > WAIT;
  }

  // The same picture at two hours, so much of one and so much of the other. mid: where that is kept.
  function blend(mid, A, B, k) {
    if (!mid || mid.cv.width !== A.cv.width || mid.cv.height !== A.cv.height) mid = { cv: make(A.cv.width, A.cv.height) };
    const c = mid.cv.getContext('2d');
    c.globalCompositeOperation = 'copy';
    c.globalAlpha = 1 - k;
    c.drawImage(A.cv, 0, 0);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = k;
    c.drawImage(B.cv, B.x - A.x, B.y - A.y);
    return Object.assign(mid, { x: A.x, y: A.y, k, a: A, b: B });
  }
  // Nobody needs the mixed ones any more. old: whatever is worth nothing, until somebody comes and empties it.
  function unmix(g) {
    for (const m of g.mid || []) if (m) (g.old = g.old || []).push(m.cv);
    g.mid = null;
  }
  // Which picture of number i there is to see just now. In each frame only the one is mixed again that is furthest behind.
  function mixAll(g, q) {
    const A = g.sets[q.a].pics,
      B = q.b && ready(g, q.b) ? g.sets[q.b].pics : null,
      want = B ? Math.round(q.k * STEPS) / STEPS : 0;
    if (!B || !want) {
      const was = g.now;
      g.now = A;
      unmix(g);
      if (was !== A) g.fresh = true;
      return;
    }
    if (want === 1) {
      if (g.now !== B) g.fresh = true;
      g.now = B;
      unmix(g);
      return;
    }
    const all = !g.mid;
    if (all) g.mid = A.map(() => null);
    let worst = -1,
      far = 0;
    for (let i = 0; i < A.length; i++) {
      const m = g.mid[i],
        d = m && m.a === A[i] && m.b === B[i] ? Math.abs(m.k - want) : 9;
      if (all && d === 9 && want > 0.1) {
        g.mid[i] = blend(m, A[i], B[i], want);
        g.fresh = true;
      } else if (d > far) [far, worst] = [d, i];
    }
    if (worst >= 0 && !(all && want > 0.1)) {
      g.mid[worst] = blend(g.mid[worst], A[worst], B[worst], want);
      if (worst && worst < 6) g.wet = true;
      else if (!worst) g.fresh = true;
    }
    g.now = A.map((a, i) => g.mid[i] || a);
  }

  // The shore as it is just now, without a sky: between two hours it is mixed of both, and the lamps are lit.
  function shoreOf(g, q) {
    const A = g.sets[q.a] && g.sets[q.a].shore,
      B = q.b && ready(g, q.b) ? g.sets[q.b].shore : null,
      k = B ? Math.round(q.k * 24) / 24 : 0,
      key = [q.a, q.b, k, g.lit].join();
    if (!A) return null;
    if (g.shoreIs === key) return g.shore;
    g.shoreIs = key;
    if (!k && !g.kind.lamps) return (g.shore = A);
    if (g.shore) (g.old = g.old || []).push(g.shore.cv); // if it is still the one of an hour, or somebody is fading out of it, it stays
    const mid = (g.shore = blend(null, A, B || A, k));
    if (g.kind.lamps) {
      const c = mid.cv.getContext('2d');
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.setTransform(g.dpr, 0, 0, g.dpr, 0, -mid.y);
      c.imageSmoothingQuality = 'high';
      g.kind.lamps(c, g, q);
    }
    return mid;
  }
  // The papers of the sky at this moment.
  let sheer = ['', null];
  function skyList(pond, q) {
    const A = listOf(pond, q.a),
      B = q.b && listOf(pond, q.b),
      k = B ? Math.round(q.k * 24) / 24 : 0,
      key = [pond, q.a, q.b, k].join();
    if (!k) return A;
    if (sheer[0] !== key)
      sheer = [key, { rings: A.rings.map((v, i) => mix(v, B.rings[i], k)), shadow: [mix(A.shadow[0], B.shadow[0], k), lerp(A.shadow[1], B.shadow[1], k)], glow: mix(A.glow, B.glow, k) }];
    return sheer[1];
  }

  /* ---------- the water ---------- */
  // How far each sheet has slid and risen, in units. They all swing in their own time, and further where something has fallen in.
  const phase = [0, 1, 2, 3, 4].map(i => i * 1.9 + 0.6),
    shaken = [0, 0, 0, 0, 0];
  let clock = -1;
  function swing(s) {
    const { speed } = D('water').sheets,
      dt = clock < 0 || s.t < clock ? 0 : Math.min(0.1, s.t - clock),
      M = TE.mirror;
    clock = s.t;
    for (let i = 0; i < 5; i++) {
      let most = 0;
      // the water has been listening to every splash, in thirty-four strips
      if (M && !s.calm) for (let j = Math.floor((i / 5) ** 0.75 * M.N); j < ((i + 1) / 5) ** 0.75 * M.N; j++) most = Math.max(most, M.now[j] || 0);
      shaken[i] = most;
      phase[i] += dt * speed[i] * (s.calm ? 0.55 : 1 + 3 * most);
    }
  }
  const slid = (i, calm) => {
    const { slide, bob } = D('water').sheets,
      k = (1 + 2 * shaken[i]) * (calm ? 0.35 : 1);
    return [Math.sin(phase[i]) * slide[i] * k, Math.sin(phase[i] * 1.31 + i) * bob[i] * k];
  };
  const sheetAt = y => {
    const { at } = D('water').sheets;
    let i = 0;
    while (i < 4 && y > at[i + 1]) i++;
    return i;
  };
  // Spindles of light. All that are of one paper are one path: first the shadow of all of them, and then they.
  // list: [x, y, length, thickness, which paper, which of the ten shapes], in units, from X, Y.
  function slivers(c, g, s, list, papers, X, Y, o = {}) {
    const { slivers: cuts } = D('water'),
      u = g.u,
      dn = o.down || 1,
      jig = s.calm ? 0.4 : 1,
      lies = list.map(([x, y, l, t, p, n], i) => {
        const w = 0.8 + 0.26 * Math.sin(s.t * 1.15 * (s.calm ? 0.5 : 1) + i * 2.4),
          on = slid(sheetAt(y), s.calm),
          far = Math.sin(s.t * 0.7 + i * 2.2) * (0.8 + y / 60) * jig;
        return [X + (x * (o.stretch || 1) + far + on[0]) * u, Y + (y * dn + (y > 34 ? on[1] : 0)) * u, l * u * w, Math.max(0.9, t * u), p, n];
      }),
      run = (p, dx, dy) => {
        c.beginPath();
        for (const [x, y, l, t, q, n] of lies) {
          if (p >= 0 && q !== p) continue;
          cuts[n].forEach(([a, b], j) => (j ? c.lineTo(x + a * l + dx, y + b * t + dy) : c.moveTo(x + a * l + dx, y + b * t + dy)));
          c.closePath();
        }
      },
      d = 1.1 * u;
    run(-1, -0.68 * d, 0.73 * d);
    c.fillStyle = 'rgba(6,18,24,.5)';
    c.fill();
    papers.forEach((q, i) => {
      run(i, 0, 0);
      c.fillStyle = q;
      c.fill();
    });
  }
  let rank = null; // the longest first
  // What lies on the water: what is left of the evening, streaks, and the road of the Moon. When she is inside you it begins at your pad.
  function shine(c, g, s, q) {
    const W = D('water');
    for (const h of [q.a, q.b]) {
      const G = W.glow[h],
        much = h === q.a ? 1 - q.k : q.k;
      if (!G || much < 0.08) continue;
      const left = G.from === 'left'; // it gets thinner, and not paler
      slivers(c, g, s, G.list.map(n => [n[0], n[1], n[2], n[3] * Math.min(1, much * 1.4), n[4], n[5]]), G.papers, left ? 0 : g.W / 2, g.line, {
        down: g.down,
        stretch: left ? 1 : Math.max(1, g.W / g.U)
      });
    }
    for (const p of [1, 2])
      slivers(c, g, s, W.streaks.filter(n => n[4] === p).map(n => [n[0], n[1], n[2], n[3], 0, n[5]]), [at(g.pond, q, L => L.sheets[p])], g.side, g.line, { down: g.down });
    if (s.lamp) return slivers(c, g, s, W.own.list.slice(0, Math.round(W.own.list.length * clamp(s.lamp.k))), W.own.papers, s.lamp.x, s.lamp.y, {});
    const { gone, id } = moonOf(s, 1, 1, 1),
      light = TE.planets.light(id);
    if (gone || s.moon.act === 'off') return;
    // with a thin Moon, and in the rain, there are fewer: the short ones go first
    if (!rank) rank = W.road.map((n, i) => [n[2], i]).sort((a, b) => b[0] - a[0]).map(n => n[1]);
    const keep = new Set(rank.slice(0, Math.round(W.road.length * clamp((s.moon.lit || 1) * (1 - 0.7 * (s.rain || 0))))));
    slivers(c, g, s, W.road.filter((_, i) => keep.has(i)), [0, 1].map(p => (light ? mix(at(g.pond, q, L => L.road[p]), light[0], light[1] * 0.8) : at(g.pond, q, L => L.road[p]))), s.moon.x * g.W, g.line, { down: g.down });
  }
  // Lays the water of this moment into the ground, if it has moved by a dot, or if it is time to.
  function water(g, s, q) {
    const c = g.c,
      z = g.u * g.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.save();
    c.beginPath();
    c.rect(0, g.cut, g.w, g.h - g.cut);
    c.clip();
    if (g.kind.pool) {
      if (!g.pool) {
        g.pool = new Path2D();
        g.kind.pool(g.pool, g);
        g.dots = new Path2D();
        g.dots.addPath(g.pool, new DOMMatrix([g.dpr, 0, 0, g.dpr, 0, 0]));
      }
      c.clip(g.dots);
    }
    for (let i = 0; i < 5; i++) {
      const p = g.now[i + 1],
        [x, y] = slid(i, s.calm);
      c.drawImage(p.cv, p.x + Math.round(x * z), g.cut + p.y + (i ? Math.round(y * z) : 0));
    }
    // it is cut off below, and what is under it is the same paper
    const end = g.cut + g.now[5].y + g.now[5].cv.height - 3 * Math.ceil(z * 2);
    if (end < g.h) {
      c.fillStyle = at(g.pond, q, L => L.sheets[4]);
      c.fillRect(0, end, g.w, g.h - end);
    }
    c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    shine(c, g, s, q);
    if (g.kind.lies) g.kind.lies(c, g, listOf(g.pond, q.b && q.k > 0.5 ? q.b : q.a), q.b && q.k > 0.5 ? q.b : q.a, (i, y) => slid(i === undefined ? sheetAt(y) : i, s.calm));
    c.restore();
  }
  function lay(g, s, q) {
    mixAll(g, q);
    const lamps = g.kind.lamps ? TE.backdrop.touched.lamps.join() + Math.round(q.k * 20) : '';
    if (lamps !== g.lit) g.fresh = true;
    if (g.fresh) {
      g.lit = lamps;
      g.c.setTransform(1, 0, 0, 1, 0, 0);
      g.c.drawImage(g.now[0].cv, 0, 0);
      if (g.kind.lamps) {
        g.c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
        g.c.imageSmoothingQuality = 'high';
        g.kind.lamps(g.c, g, q);
      }
      g.wet = true;
    }
    g.fresh = false;
    const busy = Math.max(...shaken) > 0.05;
    if (g.wet || s.t < g.tick || s.t - g.tick > (busy ? 0.024 : s.calm ? 0.2 : 0.066)) {
      water(g, s, q);
      g.tick = s.t;
      g.wet = false;
    }
  }

  /* ---------- small pieces in the light of the hour ---------- */
  // Pads, reeds and whatever else there is one picture of for every hour. Between two hours a piece is mixed of both in twelve steps, a few pieces
  // in each frame. P.now: which pond somebody has just laid, and at what hour.
  P.now = null;
  // What it is cut from, for whoever has to get everything back at once (sheets.js).
  P.needs = () => (P.now ? PONDS[P.now.pond].sheets(P.now.q.a) : []);
  const bits = TE.lost.keep(new Map());
  let budget = 0;
  // Two pictures laid over each other with a common corner: so much of A, and so much of B.
  function between2(A, B, ka, kb, how, mid) {
    const x = Math.min(A.x, B.x),
      y = Math.min(A.y, B.y),
      w = Math.max(A.x + A.cv.width, B.x + B.cv.width) - x,
      h = Math.max(A.y + A.cv.height, B.y + B.cv.height) - y,
      cv = mid && mid.width === w && mid.height === h ? mid : make(w, h),
      c = cv.getContext('2d');
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    c.globalAlpha = ka;
    c.drawImage(A.cv, A.x - x, A.y - y);
    c.globalCompositeOperation = how;
    c.globalAlpha = kb;
    c.drawImage(B.cv, B.x - x, B.y - y);
    return { cv, x, y };
  }
  // id without its hour. z: dots for one unit. shade: what lies under it, [id, alpha], in the same picture
  // c: whoever paints on that can wait for a moment, if there has never been one of these (later in sheets.js).
  const BARE = { cv: make(1, 1), x: 0, y: 0 },
    olds = TE.lost.keep(new Map()); // how each of them was cut last, at whatever size
  let late = false; // that is what somebody has got just now
  // While the window is being pulled at everything has another size, and the sheet has to get up first: for three frames the old one is pulled as well.
  function pulled({ pic, z: was }, z) {
    const k = z / was,
      cv = make(pic.cv.width * k, pic.cv.height * k);
    cv.getContext('2d').drawImage(pic.cv, 0, 0, cv.width, cv.height);
    late = true;
    return { cv, x: Math.round(pic.x * k), y: Math.round(pic.y * k) };
  }
  function bit(id, frame, z, shade, c) {
    const { a, b, k } = P.now.q,
      n = b ? Math.round(k * 12) : 0,
      key = id + '#' + frame + '@' + z.toFixed(3) + (shade ? 's' : ''),
      at = a + (n ? b + n : ''),
      had = bits.get(key);
    if (had && (had.at === at || budget <= 0)) return had.pic;
    // The sheet of the coming hour may still be asleep, and then the leaf waits for a moment in the light that it has.
    const name = id + '#' + frame + (shade ? 's' : ''),
      old = olds.get(name);
    if (had || old || c) {
      const lies = [n < 12 && id + '@' + a, n && id + '@' + b, shade && shade[0]].find(q => q && TE.sheets.has(q) && !TE.sheets.handy(q, z, frame, 1));
      if (lies && had) return had.pic;
      if (lies && old) return pulled(old, z);
      if (lies && TE.sheets.later(TE.sheetTable.things[lies].in, c)) return BARE;
    }
    const one = h => {
      const q = TE.sheets.cut(id + '@' + h, z, frame, 1);
      if (!q || !shade) return q;
      const s = TE.sheets.cut(shade[0], z, frame, 1);
      return s ? between2(s, q, shade[1], 1, 'source-over') : q;
    };
    const A = n < 12 && one(a),
      B = n && one(b);
    if (!A && !B) return had ? had.pic : null;
    if (had) budget--;
    if (bits.size > 260) bits.clear();
    const pic = A && B ? between2(A, B, 1 - n / 12, n / 12, 'lighter', had && had.own) : A || B;
    bits.set(key, { at: A || n === 12 || !n ? at : '', pic, own: A && B ? pic.cv : null });
    olds.set(name, { pic, z });
    return pic;
  }
  // One of them, dot on dot if nobody has turned anything. s: how many times as large.
  function put(c, q, x, y, dpr, s = 1, turn = 0) {
    const m = c.getTransform();
    c.save();
    if (s === 1 && !turn && !m.b && !m.c && Math.abs(m.a - dpr) < 1e-6) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(q.cv, Math.round(m.e + x * m.a) + q.x, Math.round(m.f + y * m.d) + q.y);
    } else {
      c.translate(x, y);
      if (turn) c.rotate(turn);
      c.scale(s / dpr, s / dpr);
      c.drawImage(q.cv, q.x, q.y);
    }
    c.restore();
  }
  // Is it a place with leaves of this kind, and have they come?
  const green = () => P.now && P.now.pads && come(P.now.pads.leaf + '.mid');
  // Has it come, in the paint of the hour? If the clock has jumped it may be on its way while the last one has gone: then what was cut from that is
  // used until there is something better (bit), and nobody sees an old leaf in between.
  const came = new Set();
  function come(id) {
    if (TE.sheets.has(id + '@' + P.now.q.a)) came.add(id);
    return came.has(id);
  }

  /* ---------- pads, and the flower ---------- */
  // r: half its width. o: { z: how far away (light.js), notch: which one of the three, now: { k, a }: it is coming up, or going over }
  P.pad = (c, x, y, r, o = {}) => {
    if (P.now && P.now.kind.pad) return !cutting && other(c, x, y, r, o);
    if (!green()) return false;
    const W = D('water').pads,
      m = c.getTransform(),
      dpr = Math.hypot(m.a, m.b) || 1,
      { now } = o,
      yours = o.z === 'hero' || r > P.now.U * 0.17,
      row = yours ? 'yours' : o.z === 'far' ? 'far' : o.z === 'mid' ? 'mid' : 'near',
      R = Math.max(2, Math.round((r * dpr) / 2) * 2), // a few sizes, so that nobody needs a new one for being a little smaller
      s = (o.k === undefined ? 1 : o.k) * (now ? now.k : 1),
      { leaf, yours: own } = P.now.pads,
      id = yours ? own : leaf + '.' + row,
      f = yours ? 0 : Math.abs(Math.round((o.notch || 0) * 7)) % 3,
      z = R / W[row].rx,
      under = yours ? 'pad.yours.shadow' : 'pad.shadow.' + row;
    if (s < 0.03) return true;
    if (now && now.a) {
      const sh = TE.sheets.cut(under, z, f, 1),
        q = bit(id, f, z);
      if (!q) return false;
      c.save();
      c.globalAlpha *= W.shadow;
      if (sh) put(c, sh, x, y, dpr, s);
      c.restore();
      put(c, q, x, y, dpr, s, now.a);
      return true;
    }
    const q = bit(id, f, z, [under, W.shadow], c);
    if (!q) return false;
    put(c, q, x, y, dpr, s);
    return true;
  };
  // What there is to sit on in the other places. Each is cut once for every size and hour.
  let cutting = false; // some of them are leaves like any other, and ask for one
  function other(c, x, y, r, o) {
    const m = c.getTransform(),
      dpr = Math.hypot(m.a, m.b) || 1,
      { now } = o,
      R = Math.max(2, Math.round((r * dpr) / 2) * 2),
      s = (o.k === undefined ? 1 : o.k) * (now ? now.k : 1),
      n = o.notch === undefined ? -0.5 : Math.round(o.notch * 20) / 20,
      q = P.now.q,
      half = q.b && q.k > 0.5 ? q.b : q.a,
      key = 'pad' + P.now.pond + n + '#' + R,
      had = bits.get(key);
    if (s < 0.03) return true;
    let pic = had && had.pic;
    if (!had || (had.at !== half && budget > 0)) {
      if (had) budget--;
      const w = Math.ceil(R * 2.6),
        h = Math.ceil(R * 1.5),
        cv = make(w, h);
      cv.getContext('2d').translate(w / 2, h * 0.52);
      cutting = true;
      P.now.kind.pad(cv.getContext('2d'), 0, 0, R, n, listOf(P.now.pond, half), 1, { dawn: 0.12, noon: 0, dusk: 0.3, night: 0.5 }[half]);
      cutting = false;
      pic = { cv, x: -Math.round(w / 2), y: -Math.round(h * 0.52) };
      if (had) TE.draw.scrap(had.pic.cv);
      if (bits.size > 260) bits.clear();
      bits.set(key, { at: half, pic });
    }
    put(c, pic, x, y, dpr, s, now ? now.a : 0);
    return true;
  }
  // Under somebody who sits in the water, or on the bank: one flat sheet of dark, to the lower left.
  P.shadow = (c, x, y, wide, much = 0.42) => {
    if (!P.now) return false;
    c.save();
    c.globalAlpha *= much;
    c.fillStyle = '#06151b';
    c.beginPath();
    c.ellipse(x - wide * 0.05, y, wide / 2, wide * 0.09, 0, 0, 7);
    c.fill();
    c.restore();
    return true;
  };
  // The lily at the edge of your leaf, on a small one of its own. open: 0 to 1.
  P.lotus = (c, x, y, size, open) => {
    if (!P.now || !TE.sheets.has('lotus') || !TE.sheets.has('lotus.pad@' + P.now.q.a)) return false;
    const { pad, on } = D('water').lotus,
      m = c.getTransform(),
      dpr = Math.hypot(m.a, m.b) || 1,
      k = (size * 1.15) / 50, // the flower is fifty units wide
      z = k * pad,
      q = bit('lotus.pad', 0, z * dpr, ['lotus.pad.shadow', D('water').pads.shadow]);
    if (!q) return false;
    put(c, q, x, y, dpr);
    TE.sheets.draw(c, 'lotus', x + on[0] * z, y + on[1] * z, k, { units: 1, frame: Math.round(clamp(open) * 4), z: 'hero' });
    return true;
  };

  /* ---------- reeds ---------- */
  // What stands in the two corners. Each corner is a picture of its own, and it is only laid anew when one of the reeds has moved by a dot.
  const corners = [{}, {}];
  TE.lost.on(() => corners.forEach(M => (M.size = '')));
  // Bent as scissors do it: the picture is cut level into slices, and each is pushed to the side until its foot is where the one below ends.
  // tip: how far to the side it ends, push: how much of that somebody is doing. What is bent over is not as tall. In dots.
  const off = s => (s <= 0 ? 0 : s ** 1.75);
  function bend(c, q, x, y, h, tip, push) {
    const n = Math.abs(tip) > h * 0.16 ? 7 : 4,
      low = 1 - Math.min(0.3, (push * push * 0.45) / (h * h)),
      w = q.cv.width,
      foot = -q.y;
    for (let i = 0; i < n; i++) {
      const s0 = i / n,
        s1 = (i + 1) / n,
        o0 = off(s0) * tip,
        lean = (off(s1) * tip - o0) / (h * (s1 - s0)),
        a = i === n - 1 ? 0 : Math.max(0, Math.round(foot - s1 * h)),
        b = i ? Math.round(foot - s0 * h) : q.cv.height;
      if (b <= a) continue;
      // the cuts lie on whole dots, so the slices need not lie over each other: where they do there is a dash
      const side = r => o0 + lean * (foot - r - s0 * h),
        top = Math.round(y - (foot - a) * low),
        end = Math.round(y - (foot - b) * low);
      if (end <= top) continue;
      c.save();
      c.transform(1, 0, (side(b) - side(a)) / (end - top), 1, x + side(b), end);
      c.drawImage(q.cv, 0, a, w, b - a, q.x, top - end, w, end - top);
      c.restore();
    }
    return [x + tip, y - h * low, Math.atan(((off(1) - off(1 - 1 / n)) * n * tip) / h) * 0.9];
  }
  /* ---------- the plants at the front, and who sits behind them ---------- */
  // Where somebody sits behind one of them it is shorter, and thinner by as much, or there is none, so that one sees who it is. That goes for all the
  // ponds: whoever paints a plant asks here first how large it is to be, short() and fit(), and in the old look it is always as large as it ever was.
  // It is worked out at once when nobody has seen it yet: when one comes to a pond, begins a life, or comes back to the page. After that only while
  // something else is changing the light anyway, one hour into the next, rain that sets in, or while something lies over the pond, and then one lot
  // is laid over the other slowly. Nothing jumps, and nothing grows or shrinks in front of anybody.
  const SIZES = [1, 0.86, 0.72, 0.58, 0.46, 0.34], // the last one only for a blade
    FADE = 2.4;
  let row = null, // the sizes, while a front is being painted
    nth = 0,
    asked = null, // the plants themselves, while they are being counted
    away = 0;
  const plan = { key: '', row: null, was: null, from: 0, next: 0 };
  TE.lost.on(() => (plan.was = plan.now = null));
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => document.hidden && away++);
  // x, y: its foot. h: how tall, and less than nothing if it hangs. tip: how far to the side it ends. w: half its width. is: 'head' for one that carries
  // something, 'leaf' for one that is always there, 'thing' for what is no plant at all, 'tool' for one that somebody may have taken home. How large it is to be, 1 or less, or 0.
  P.short = (x, y, h, tip, w = 0, is = w ? '' : 'head') => {
    if (asked) return asked.push({ x, y, h, tip, w, is }), 1;
    const k = row ? row[nth++] : 1;
    return k === undefined ? 1 : k;
  };
  // The same for whoever wants all of its measures: [x, y, h, lean, sway, width]
  P.fit = (x, y, h, lean, sway, ...wd) => {
    const k = P.short(x, y, h, lean, wd.length ? wd[0] / 2 : 0);
    return k === 1 ? [x, y, h, lean, sway, ...wd] : [x, y, h * k, lean * k, sway * k, ...wd.map(v => v * Math.sqrt(k))];
  };
  // The faces there are, from above the eyes to below the mouth: [left, right, top, bottom]
  function faces(H) {
    const V = TE.scene,
      at = TE.toads.at,
      out = [];
    for (const q of [...V.toads.filter(q => !q.on && !q.up), ...V.others]) {
      const half = at(q, 'half') * 0.56,
        mouth = at(q, 'mouth'),
        eyes = at(q, 'eyes') || [],
        head = at(q, 'top');
      if (!(half > 0) || !head) continue;
      const x = mouth ? mouth.x : q.x,
        top = eyes.length ? Math.min(...eyes.map(e => e.y - e.ry * 1.5)) : head.y,
        low = mouth ? mouth.y + q.size * 0.09 : lerp(head.y, q.y, 0.62);
      if (low > top) out.push([Math.min(x - half, ...eyes.map(e => e.x - e.rx)), Math.max(x + half, ...eyes.map(e => e.x + e.rx)), top, low]);
    }
    const web = V.hz * H * 0.7;
    if (V.susanAt && TE.game.state.flags.susan) out.push([V.U * 0.03, V.U * 0.12, web + V.U * 0.04, web + V.U * 0.13]); // what hangs lowest in her web
    return out;
  }
  // So much of each of them would be behind it if it were k times as large.
  function hides({ x, y, h, tip, w, is }, k, faces, u) {
    const out = [];
    for (let j = 2; j < 40; j++) {
      const v = j / 40,
        px = x + off(v) * tip * k,
        py = y - v * h * k,
        head = is === 'head' && v > 0.8 && v < 0.97,
        wide = is === 'head' ? (head ? 10 : 2.4) * u * k : is === 'leaf' ? Math.sin(v * Math.PI) * w * k : is ? w * k : (w * (1 - v) + 1.5 * u) * k;
      for (let n = 0; n < faces.length; n++) {
        const [l, r, t, b] = faces[n];
        if (py <= t || py >= b) continue;
        const over = Math.min(r, px + wide) - Math.max(l, px - wide);
        if (over > 0) out[n] = (out[n] || 0) + ((head ? 3 : 1) * over * Math.abs(h) * k) / 40 / ((r - l) * (b - t));
      }
    }
    return out;
  }
  // What a size costs: whoever is hidden by it, more so if there is something in front of them already, and what is missing of the plant.
  const NONE = 0.5,
    price = (gone, load, k) => gone.reduce((v, q, n) => v + q * 8 * (1 + 7 * (load[n] || 0)), 0) + (1 - k) * 0.55,
    add = (gone, load) => gone.forEach((q, n) => (load[n] = (load[n] || 0) + q));
  // One after the other, each with those before it in mind. Of three blades one may go sooner than the other two. A 'leaf' and a 'thing' always stay.
  function sizesFor(list, all, u) {
    const load = [],
      tried = list.map((q, i) => {
        let best = 1,
          least = 1e9,
          its = [];
        for (const k of SIZES) {
          if (q.is && k < 0.4) break;
          const gone = hides(q, k, all, u),
            v = price(gone, load, k);
          if (v < least - 1e-6) (least = v), (best = k), (its = gone);
        }
        const none = q.is === 'leaf' || q.is === 'thing' ? 1e9 : q.is || !(i % 3) ? NONE : NONE * 1.3,
          alone = its.reduce((v, n) => v + n, 0);
        if (least <= none) add(its, load);
        return { best, alone, head: q.is === 'head', none, k: least > none ? 0 : best };
      });
    // One stays in any case, the one that hides the least, and rather one with a head: there is something in it for a tongue.
    const may = tried.filter(q => q.none < 1e9).sort((a, b) => b.head - a.head || a.alone - b.alone);
    if (may.length && !may.some(q => q.k && q.head === may[0].head)) may[0].k = may[0].best;
    return tried.map(q => q.k);
  }
  function worth(list, sizes, all, u) {
    const load = [];
    return list.reduce((v, q, i) => {
      if (!sizes[i]) return v + NONE;
      const gone = hides(q, sizes[i], all, u),
        w = price(gone, load, sizes[i]);
      add(gone, load);
      return v + w;
    }, 0);
  }
  // Is there something going on in which it is not noticed?
  const wet = { now: 0, till: -1 };
  function busy(s) {
    const { b, k } = P.now.q;
    if (TE.acts && TE.acts.now) return false; // that is enough to paint, and most of them bring some rain of their own
    return (b && k > 0.02 && k < 0.9) || (s.t < wet.till && s.t > wet.till - 1) || !!(TE.moments && TE.moments.now) || !!document.querySelector('dialog[open]');
  }
  // paint(c): the front of this pond, on whatever canvas that is.
  P.fore = (c, W, H, s, paint) => {
    const V = TE.scene,
      { u, dpr } = P.now,
      all = q => ((row = q), (nth = 0));
    if (c !== V.c) {
      all(null); // on a postcard
      return paint(c);
    }
    if (Math.abs((s.rain || 0) - wet.now) > 0.002) Object.assign(wet, { now: s.rain || 0, till: s.t + 0.5 });
    const night = V.only || V.egg, // the toads are not to be seen then
      key = [P.now.pond, away, TE.game.state.life.metas, !!V.lane].join(), // the lane: once it is there everybody has moved up
      size = W + 'x' + H,
      fresh = !plan.row || (!night && plan.key !== key);
    // while the pond changes its size they stay as large as they were, and when it has come to rest that is looked at again
    if (plan.size !== size) Object.assign(plan, { size, still: s.t, ask: true });
    const rest = plan.ask && (s.t - plan.still > 0.25 || s.t < plan.still);
    if (fresh || (!night && !plan.was && (rest || (s.t > plan.next && !plan.ask && busy(s))))) {
      plan.ask = false;
      plan.next = s.t + 4;
      const list = (asked = []);
      TE.backdrop.deaf(() => paint(blind));
      asked = null;
      const who = night ? [] : faces(H),
        to = sizesFor(list, who, u);
      if (fresh || plan.row.length !== to.length) Object.assign(plan, { key: night ? '' : key, row: to, was: null });
      else if (worth(list, plan.row, who, u) - worth(list, to, who, u) > 0.6) {
        // a picture of how it was, and that goes
        const cv = make(Math.ceil(W * dpr), Math.ceil(H * dpr)),
          k = cv.getContext('2d');
        k.scale(dpr, dpr);
        all(plan.row);
        TE.backdrop.deaf(() => paint(k));
        Object.assign(plan, { row: to, was: cv, now: make(cv.width, cv.height), from: s.t });
        V.stems.length = 0;
      }
    }
    if (s.t < plan.next - 4.1) plan.next = 0; // the clock has been put back
    const p = plan.was ? (s.t - plan.from) / FADE : 1;
    if (!(p >= 0 && p < 1)) {
      plan.was = plan.now = null;
      all(plan.row);
      paint(c);
    } else {
      const k = plan.now.getContext('2d');
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, plan.now.width, plan.now.height);
      k.setTransform(dpr, 0, 0, dpr, 0, 0);
      all(plan.row);
      paint(k);
      c.save();
      for (const [cv, a] of [[plan.was, Math.cos((p * Math.PI) / 2)], [plan.now, Math.sin((p * Math.PI) / 2)]]) {
        c.globalAlpha = a;
        c.drawImage(cv, 0, 0, cv.width / dpr, cv.height / dpr);
      }
      c.restore();
    }
    all(null);
  };
  const blind = make(8, 8).getContext('2d');
  P.front = (c, W, H, s) => {
    if (!P.now || !P.now.reeds || !come('reed.blade')) return false;
    P.fore(c, W, H, s, c => reeds(c, W, H, s));
    return true;
  };
  function reeds(c, W, H, s) {
    const N = P.now;
    const R = D('water').reeds,
      { u, dpr } = N,
      z = u * dpr,
      wide = Math.ceil(230 * z),
      tall = Math.ceil(570 * z),
      stem = TE.backdrop.stem,
      sway = i => Math.sin(s.t * 0.8 + i * 1.3) * (s.calm ? 2 : 4.4) * u,
      lies = [[], []],
      sizes = [];
    R.list.forEach(([side, kind, f, x, lean], i) => {
      const rush = kind === 'rush',
        X = side ? W - x * u : x * u,
        full = (rush ? R.rushes[f] : R.blades[f]) * u,
        m = P.short(X, H + 3 * u, full, lean * u, rush ? 0 : 7 * u),
        h = full * m;
      sizes.push(m);
      if (!m) return;
      const tip = (lean * u + sway(i)) * m,
        q = stem(X, H + 3 * u, h, tip, 0, 0, rush ? 'cattail' : '');
      lies[side].push([rush, f, X, h, q.tip === undefined ? tip : q.tip, q.push || 0, q.bare || 0, m]);
    });
    if (asked) return;
    const hour = N.q.a + (N.q.b ? N.q.b + Math.round(N.q.k * 12) : '');
    lies.forEach((list, side) => {
      const M = corners[side],
        size = [z.toFixed(3), wide, tall, hour, sizes].join(),
        // how far the one has moved that has moved most
        far = M.size !== size ? 99 : Math.max(...list.map((q, i) => Math.abs(q[4] + q[5] - M.list[i][4] - M.list[i][5]) * dpr + (q[6] !== M.list[i][6] ? 9 : 0))),
        pushed = list.some(q => q[5]);
      if (far > 0.5 && (far > 9 || pushed || s.t - M.at > 0.066 || s.t < M.at)) {
        Object.assign(M, { size, list, at: s.t });
        if (!M.cv || M.cv.width !== wide || M.cv.height !== tall) M.cv = make(wide, tall);
        const k = M.cv.getContext('2d'),
          left = side ? W * dpr - wide : 0;
        k.setTransform(1, 0, 0, 1, 0, 0);
        k.clearRect(0, 0, wide, tall);
        late = false;
        for (const [rush, f, X, h, tip, push, bare, m] of list) {
          const q = bit(rush ? 'reed.bare' : 'reed.blade', f, z * m);
          if (!q) continue;
          const end = bend(k, q, X * dpr - left, tall + 3 * z, h * dpr, (tip + push) * dpr, push * dpr);
          if (!rush) continue;
          const n = R.heads.filter(v => v <= 1 - bare + 1e-6).length - 1, // it burst, and this is the next one
            head = n >= 0 && bit('reed.head.' + (f + 1), n, z * m);
          if (!head) continue;
          k.save();
          k.translate(end[0] + R.tips[f] * z * m, end[1]);
          k.rotate(end[2]);
          k.drawImage(head.cv, head.x, head.y);
          k.restore();
        }
        if (late) M.size = '';
      }
      if (M.cv) c.drawImage(M.cv, side ? W - wide / dpr : 0, H - tall / dpr, wide / dpr, tall / dpr);
    });
  }

  /* ---------- the Moon ---------- */
  // She is up, and bored. Both lids are half down, and she looks at whatever is going on: see gaze(). When something comes near her, or somebody makes
  // a Stretch that nobody has made before, one lid goes up. Until a tongue is as long as she is wide she does not look at you if she can help it.
  const NOTICE = 3474800,
    her = { t: -9, felt: -9, saw: -9, odd: null, l: [0, 0.8], r: [0, 0.8] };
  const game = () => TE.game && TE.game.state;
  // on the night of a real eclipse she is red. how: S.moon.how
  const paperOf = how => (how && how.red && TE.sheets.has('moon.red') ? 'red' : '');
  const circle = (c, x, y, r) => {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
  };
  // Tonight's phase: her night side is a piece of dark paper that lies over her, half a disc and half an ellipse of it, with an edge that can be seen.
  // how: { e: degrees since she was new, side: which way round she is where the player lives }, full: 0 to 1, she is filling up.
  function nightSide(x, y, r, how, full) {
    const k = lerp(Math.cos((how.e * Math.PI) / 180), -1, full);
    if (k < -0.97) return null;
    const pts = [],
      R = r * 1.012,
      turn = 0.32 * how.side,
      dot = (a, b) => pts.push([x + (a * how.side * Math.cos(turn) - b * Math.sin(turn)) * R, y + (a * how.side * Math.sin(turn) + b * Math.cos(turn)) * R]);
    for (let i = 0; i <= 14; i++) dot(-Math.sin((i / 14) * Math.PI), -Math.cos((i / 14) * Math.PI));
    for (let i = 1; i < 14; i++) dot(Math.sin((i / 14) * Math.PI) * k, Math.cos((i / 14) * Math.PI));
    return (p, dx = 0, dy = 0) => {
      pts.forEach(([a, b], i) => (i ? p.lineTo(a + dx, b + dy) : p.moveTo(a + dx, b + dy)));
      p.closePath();
    };
  }
  // Not the colour of the sky, or it would look as if she had been cut in half.
  const nightly = list => mix(mix(list.rings[0], list.rings[2], 0.55), '#8b9fc4', 0.6);
  function phasePaper(c, x, y, r, how, full, list, dpr, q) {
    const side = nightSide(x, y, r, how, full);
    if (!side) return;
    c.save();
    circle(c, x, y, r * 0.995);
    c.clip();
    const shade = sheet(c, side, nightly(list), { u: r / 84, list, dpr, lift: 2.4, edge: 0.9, shine: 0.34, kind: 'roll', tk: 0.5 });
    // and through it you can still see that it is her
    c.clip(shade);
    c.globalCompositeOperation = 'multiply';
    put(c, q, x, y, dpr);
    c.restore();
  }
  // She herself, without a face, r pixels in radius.
  P.disc = (c, x, y, r, dpr, o = {}) => {
    const N = P.now;
    if (!(N ? come('moon.disc') : TE.sheets.has('moon.disc@dusk'))) return false;
    const z = (r * dpr) / 100,
      kind = paperOf(o),
      q = kind ? TE.sheets.cut('moon.' + kind, z, 0, 1) : N ? bit('moon.disc', 0, z) : TE.sheets.cut('moon.disc@dusk', z, 0, 1);
    if (!q) return false;
    put(c, o.how && !o.red && o.how.e !== undefined && N ? tonight(q, r, o.how, o.full || 0, dpr) : q, x, y, dpr);
    return true;
  };
  // Her with her night side on. It is the same all night, so it is painted once.
  let dressed = null;
  TE.lost.on(() => (dressed = null));
  const evening = (how, full) => [how.e.toFixed(1), how.side, full.toFixed(2), nightly(P.now.list)].join();
  function tonight(q, r, how, full, dpr) {
    const { a, b, k } = P.now.q,
      key = [evening(how, full), a, b, b ? Math.round(k * 12) : 0, r.toFixed(2), dpr].join();
    if (dressed && dressed.key === key && dressed.of === q) return dressed;
    const own = dressed && dressed.cv.width === q.cv.width && dressed.cv.height === q.cv.height,
      cv = own ? dressed.cv : make(q.cv.width, q.cv.height),
      c = cv.getContext('2d');
    if (own) c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(q.cv, 0, 0);
    c.save();
    c.setTransform(dpr, 0, 0, dpr, -q.x, -q.y);
    phasePaper(c, 0, 0, r, how, full, P.now.list, dpr, q);
    c.restore();
    return (dressed = { key, of: q, cv, x: q.x, y: q.y });
  }
  // Her eyes and her mouth. eyes: { l, r }: 'shut', 'low' or 'half'. at: her pupils, { l, r }: [across, down], each from -1 to 1.
  function features(c, x, y, r, dpr, eyes, at, how, mouth = 0, full = 0) {
    const z = (r * dpr) / 100,
      kind = paperOf(how),
      night = how && !how.red && how.e !== undefined && P.now;
    for (const s of ['l', 'r']) {
      const q = TE.sheets.lately('moon.eye.' + s, z, eyes[s], 1);
      if (q && night) put(c, shadedLid(q, r, how, full, dpr), x, y, dpr);
      else if (q) put(c, kind ? dyedLid(q, kind) : q, x, y, dpr);
      pupil(c, x, y, r, s, eyes[s], at[s]);
    }
    const m = TE.sheets.lately('moon.mouth', z, mouth, 1);
    if (m) put(c, m, x, y, dpr);
  }
  // No picture of an open eye has a pupil in it. It is put in here, always, and only as far as the lid leaves room for it (things/moon.js: lid).
  const PUPIL = '#0c181b';
  function pupil(c, x, y, r, side, lid, [a, b]) {
    if (lid === 'shut') return;
    const { eyes, gap, lift } = D('moon'),
      [ex, ey, w, turn] = eyes[side],
      wide = lid === 'wide', // only in the ending (paper-end.js)
      [low, half, most] = gap[side],
      up = wide ? lift * w : 0,
      d = w * (lid === 'low' ? low : wide ? most : half),
      // half shut there is not much of it to be seen, so it does not go up behind the lid
      py = wide ? lerp(-up * 0.75, d * 0.36, (b + 1) / 2) : lerp(2.6, 6.6, clamp(b * 0.5 + 0.5)) * (lid === 'low' ? 0.5 : 1);
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    c.translate(ex, ey);
    c.rotate((turn * Math.PI) / 180);
    c.beginPath();
    c.moveTo(-w, 2.4 - up);
    c.quadraticCurveTo(0, 5 - up, w, 2.4 - up);
    if (wide) c.lineTo(w, -up * 0.4);
    c.quadraticCurveTo(w * 0.8, d * 0.96, 0, d);
    c.quadraticCurveTo(-w * 0.8, d * 0.96, -w, wide ? -up * 0.4 : 2.4);
    c.closePath();
    c.clip();
    c.beginPath();
    c.ellipse(a * w * 0.55, py, w * 0.3, w * 0.32, 0, 0, 7);
    c.fillStyle = PUPIL;
    c.fill();
    c.restore();
  }
  // The same for everybody who comes after her (planets.js): what can be seen of the ball below the edge of the lid, and in there an iris and a pupil, or a button.
  function stare(c, x, y, r, { eyes, ball, low, hang, look }, side, lid, [a, b]) {
    if (lid === 'shut') return;
    const [ex, ey, w, turn] = eyes[side],
      [by, tall] = ball,
      edge = (lid === 'low' ? low * w : 0) + 2,
      dot = (dx, dy, k, col) => {
        c.beginPath();
        c.arc(dx, dy, k * w, 0, 7);
        c.fillStyle = col;
        c.fill();
      },
      px = a * look.out * w,
      // when the lid is nearly down she looks a little lower, or for one picture there would be no pupil
      py = (lerp(look.by[0], look.by[1], (b + 1) / 2) + (lid === 'low' ? low * 0.35 : 0)) * w;
    c.save();
    c.translate(x, y);
    c.scale(r / 100, r / 100);
    c.translate(ex, ey);
    c.rotate((turn * Math.PI) / 180);
    c.beginPath();
    c.moveTo(-w * 1.1, edge);
    c.quadraticCurveTo(0, edge + 2 * hang * w, w * 1.1, edge);
    c.lineTo(w * 1.1, w * 2);
    c.lineTo(-w * 1.1, w * 2);
    c.clip();
    c.beginPath();
    c.ellipse(0, by * w, w * 0.97, tall * w * 0.97, 0, 0, 7);
    c.clip();
    if (look.iris) dot(px, py, look.iris[1], look.iris[0]);
    dot(px, py, look.pupil, PUPIL);
    if (look.button) for (const k of [-1, 1]) dot(px + 0.12 * k * w, py + 0.03 * k * w, 0.06, look.button);
    c.restore();
  }
  // On a red night her lids are of the same paper as she is.
  const lids = TE.lost.keep(new Map()),
    PAPER = { red: ['#c4673c', 0.75, '#dc9474'] };
  function dyedLid(q, kind) {
    const key = q.key + kind;
    let s = lids.get(key);
    if (!s) {
      const cv = make(q.cv.width, q.cv.height),
        c = cv.getContext('2d');
      c.drawImage(q.cv, 0, 0);
      // as light as it was, and of another colour, so that what is black in it stays black
      c.globalCompositeOperation = 'color';
      [c.fillStyle, c.globalAlpha] = PAPER[kind];
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = PAPER[kind][2];
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(q.cv, 0, 0);
      if (lids.size > 60) lids.clear();
      lids.set(key, (s = { cv, x: q.x, y: q.y }));
    }
    return s;
  }
  // And on her night side they are the same lids with less light on them, as far as its edge goes, and no further.
  function shadedLid(q, r, how, full, dpr) {
    const key = [q.key, evening(how, full), r.toFixed(2)].join();
    let s = lids.get(key);
    if (!s) {
      const side = nightSide(0, 0, r, how, full);
      if (!side) return q;
      const cv = make(q.cv.width, q.cv.height),
        c = cv.getContext('2d');
      c.drawImage(q.cv, 0, 0);
      c.save();
      c.setTransform(dpr, 0, 0, dpr, -q.x, -q.y);
      c.beginPath();
      side(c);
      c.clip();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = nightly(P.now.list);
      c.fillRect(0, 0, cv.width, cv.height);
      c.restore();
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(q.cv, 0, 0);
      if (lids.size > 60) lids.clear();
      lids.set(key, (s = { cv, x: q.x, y: q.y }));
    }
    return s;
  }
  // What she looks at just now: a place in the pond. Whatever everybody looks at comes first; then an odd fly that has only just turned up, a tongue, your
  // finger as long as it is doing something, and the odd fly again. When there is nothing she looks about: at somebody, to one side, at nothing at all,
  // and now and then at you. Once a tongue is as long as she is wide it is mostly at you. x, y, r: she. It is the same in the old look (scene.js).
  P.gaze = (S, x, y, r) => {
    const { t, ptr, hero } = S,
      odd = (S.flies || []).find(f => f.special && !f.dead) || null,
      w = S.whip,
      lick = (S.tongues || []).find(g => !g.over && (g.q === hero || Math.hypot(g.x - x, g.y - y) < r * 2.1)),
      at = S.lookAt,
      you = hero || { x: x - r * 4, y: y + r * 6 };
    if (t < her.t - 1) her.felt = her.saw = -9;
    if (odd !== her.odd) (her.odd = odd), odd && (her.saw = t);
    if (ptr) {
      if (her.ptr && (ptr.down || Math.hypot(ptr.x - her.ptr[0], ptr.y - her.ptr[1]) > 2)) her.felt = t;
      her.ptr = [ptr.x, ptr.y];
    }
    if (at && Math.hypot(at.x - x, at.y - y) > 1) return at;
    if (odd && t - her.saw < 2.5) return odd;
    if (w) return w;
    if (lick) return lick;
    if (ptr && t - her.felt < 2.2) return ptr;
    if (odd) return odd;
    const long = S.calm ? 6.5 : 3.7,
      n = Math.floor(t / long),
      a = chance(n),
      b = chance(n + 0.5),
      noticed = TE.game.derived.reach >= NOTICE;
    if (a < (noticed ? 0.55 : 0.12)) return you;
    if (a < 0.75 && S.toads && S.toads.length) return S.toads[Math.floor(b * S.toads.length)];
    return { x: x + (b < 0.5 ? -1 : 1) * r * 9, y: y + r * (a * 9 - 6) };
  };
  const chance = n => (((Math.sin(n * 127.1 + 3.7) * 43758.5453) % 1) + 1) % 1;
  // Each eye looks at it for itself, and gets there quickly, but not at once: at least one hand's breadth or not at all, or they would tremble.
  function follow(S, x, y, r, eyes = D('moon').eyes) {
    const goal = P.gaze(S, x, y, r),
      dt = S.t - her.t,
      k = dt < 0 || dt > 0.5 ? 1 : 1 - Math.exp(-dt * 18);
    her.t = S.t;
    for (const s of ['l', 'r']) {
      const [ex, ey] = eyes[s],
        dx = goal.x - x - (ex * r) / 100,
        dy = goal.y - y - (ey * r) / 100,
        d = Math.hypot(dx, dy) || 1,
        m = Math.min(1, d / (r * 0.8)),
        to = [clamp((dx / d) * 1.4, -1, 1) * m, clamp((dy / d) * 1.1, -1, 1) * m],
        E = her[s],
        G = E.goal || to;
      if (!E.goal || k === 1 || Math.hypot(to[0] - G[0], to[1] - G[1]) > 0.09) E.goal = to;
      E[0] += (E.goal[0] - E[0]) * k;
      E[1] += (E.goal[1] - E[1]) * k;
    }
    return her;
  }
  // The same for her two eyes in the old look: how far from the middle of them, 1 at the most.
  P.glance = (S, x, y, r) => {
    const { l, r: right } = follow(S, x, y, r, { l: [-27, -28], r: [14, -28] });
    return [l, right].map(([a, b]) => [a, b].map(v => v / Math.max(1, Math.hypot(a, b))));
  };
  // She blinks: down, shut and up again in a quarter of a second, every few seconds, and never as a clock does it.
  function blinks(S, every = 4.6) {
    const n = Math.floor(S.t / every),
      v = S.t - (n + 0.15 + 0.6 * chance(n + 0.25)) * every;
    return v < 0 || v > 0.26 ? '' : v < 0.06 || v > 0.19 ? 'low' : 'shut';
  }
  // Everything scene.js knows about her. Says no if there is something that has not come yet, and then she is painted as she was.
  TE.sheets.slow('moon-acts');
  P.face = (c, S, W, H, U) => {
    if (!P.now || !TE.sheets.has('moon.eye.l')) return false;
    let { act } = S.moon;
    if (TE.game.derived.reach >= NOTICE || act || game().life.eclipses || (S.moon.how && S.moon.how.red)) TE.sheets.want('moon-acts');
    // she does it as soon as she has got her things out, which is three frames later
    if (act && act !== 'rock' && TE.sheets.has('moon.' + act) && !TE.sheets.wake('moon-acts')) act = '';
    const dpr = P.now.dpr,
      x = S.moon.x * W,
      y = S.moon.y * H,
      r = S.moon.r * U,
      z = (r * dpr) / 100,
      lay = (id, n = 0, down = 0, k = 1) => {
        const q = TE.sheets.cut(id, z * k, n, 1);
        if (q) put(c, q, x, y + down, dpr);
      };
    if (act && act !== 'rock' && !TE.sheets.has('moon.' + act)) return false;
    if (act === 'back') return lay('moon.back'), true;
    const m = S.hero || { x: W / 2, y: H * 0.8 },
      // behind her cloud: every now and then she takes it down a bit, to see whether you are still looking. While it moves
      // her eyes are shut, or its edge would lie over a pupil and leave the white
      peek = act === 'cloud' && !S.calm ? (S.t % 7.4) - 1 : -1,
      shut = (peek > -0.05 && peek < 0.3) || (peek > 1.85 && peek < 2.16) ? 'shut' : blinks(S, act === 'off' ? 2.6 : 4.6),
      at = follow(S, x, y, r),
      eyes = { l: shut || 'half', r: shut || 'half' }; // whatever comes by, she looks at it, and does not lift a lid for it
    if (act === 'off') {
      lay('moon.off', shut ? 1 : 0);
      if (!shut) for (const s of ['l', 'r']) pupil(c, x, y, r, s, 'half', at[s]);
      return true;
    }
    features(c, x, y, r, dpr, eyes, at, S.moon.how, 0, S.moon.full || 0);
    if (act === 'lamp') lay('moon.lamp');
    if (act === 'cloud') {
      const soft = k => clamp(k) * clamp(k) * (3 - 2 * clamp(k));
      lay('moon.cloud', 0, 0.58 * r * soft(peek / 0.3) * (1 - soft((peek - 1.9) / 0.24)));
    }
    return true;
  };
  // She, for whoever wants her somewhere else, face and all (planets.js).
  P.whole = (c, x, y, r, dpr, eyes, at, mouth, bare) => {
    if (!TE.sheets.any || !TE.sheets.has('moon.eye.l') || !P.disc(c, x, y, r, dpr)) return false;
    if (!bare) features(c, x, y, r, dpr, eyes, at, null, mouth);
    return true;
  };
  // Very small, in the pictures of the other ponds: there as well she has a face, and looks at him who sits in the middle.
  P.portrait = (c, s, W, H) => {
    if (!TE.sheets.has('moon.eye.l') || TE.planets.up() !== 'moon') return; // whoever comes after her has a face already
    const { x, y, r } = s.moon;
    features(c, x * W, y * H, r * Math.min(W, H * 1.15), s.dpr, { l: 'half', r: 'half' }, { l: [-0.9, 0.8], r: [-0.9, 0.8] }, s.moon.how, 0, s.moon.full || 0);
  };
  // Very large and very near, in the ending (paper-end.js): only the pupils, wherever that picture has an open eye.
  P.pupils = (c, x, y, r, S, lid) => {
    const at = follow(S, x, y, r);
    for (const s of ['l', 'r']) pupil(c, x, y, r, s, lid, at[s]);
  };
  // Without a face, for whoever has always taken her from backdrop.js: her radius is 0.47 of the picture.
  let sprite = null;
  TE.lost.on(() => (sprite = null));
  P.moonSprite = () => {
    if (!TE.sheets.any || !TE.sheets.has('moon.disc@night')) return null;
    if (!sprite) {
      const q = TE.sheets.cut('moon.disc@night', (512 * 0.47) / 100, 0, 1);
      sprite = make(512, 512);
      sprite.getContext('2d').drawImage(q.cv, 256 + q.x, 256 + q.y);
    }
    return sprite;
  };
  Object.assign(P, { put, stare, follow, blinks }); // for planets.js
  // After you have licked her she throws something. It is a lump of herself. Mars does that as well, and its lumps are red.
  let thrown = -9;
  function rock(c, S, W, H, U) {
    if (S.moon.act !== 'rock') return (thrown = -9);
    if (thrown < 0) thrown = S.t;
    const k = (S.t - thrown) / 0.7;
    if (k > 1) return;
    const x = lerp(S.moon.x * W, W * 0.62, k),
      y = lerp(S.moon.y * H, S.waterY(0.4), k * k) - Math.sin(k * Math.PI) * U * 0.05,
      r = U * lerp(0.03, 0.06, k),
      a = k * 5,
      N = P.now,
      lump = [-88, -30, -50, -82, 20, -92, 78, -54, 96, 10, 58, 74, -6, 92, -70, 62];
    sheet(
      c,
      (p, dx, dy) => {
        for (let i = 0; i < lump.length; i += 2) {
          const X = x + dx + ((lump[i] * Math.cos(a) - lump[i + 1] * Math.sin(a)) * r) / 100,
            Y = y + dy + ((lump[i] * Math.sin(a) + lump[i + 1] * Math.cos(a)) * r) / 100;
          i ? p.lineTo(X, Y) : p.moveTo(X, Y);
        }
        p.closePath();
      },
      TE.planets.up() === 'moon' ? N.list.moon : TE.planets.col(),
      { u: N.place.u, list: N.list, dpr: N.dpr, lift: 5, edge: 1.2, shine: 0.5, kind: 'sponge', tk: 0.8 }
    );
  }

  /* ---------- the weather ---------- */
  // weather.js knows what the weather is, S. V: the scene. old: how it used to be painted.
  P.weather = (S, V, old) => {
    const kept = TE.lost.keep({}),
      keep = (id, key, fn) => (kept[id] && kept[id].key === key ? kept[id].it : (kept[id] = { key, it: fn() }).it),
      go = (name, fn) =>
        (...a) =>
          P.now ? fn(...a) : old[name](...a),
      SLANT = Math.tan((9 * Math.PI) / 180),
      night = () => (P.now.q.a === 'night' ? 1 - P.now.q.k : P.now.q.b === 'night' ? P.now.q.k : 0),
      dim = (col, k = 0.45) => mix(col, P.now.list.rings[1], k * night());
    // A strip of torn paper that joins on to itself: its lower edge, all the way along.
    const torn = (P0, h, seed, waves) => {
      const r = seeded(seed),
        big = Array.from({ length: waves }, () => 0.35 + r() * 0.65),
        n = Math.round(P0 / 5),
        out = [];
      for (let i = 0; i <= n; i++) {
        const v = ((i % n) / n) * waves,
          a = Math.floor(v),
          f = v - a,
          k = f * f * (3 - 2 * f);
        out.push([(i / n) * P0, h * (0.3 + 0.62 * lerp(big[a % waves], big[(a + 1) % waves], k)) + (i % n ? (r() - 0.5) * 2.6 : 0)]);
      }
      return out;
    };
    // It comes down from the top edge in two layers, long and torn, and goes back up when it has finished.
    function over(c, W, H, U) {
      if (S.pipe && S.r > 0.02) rain(c, W, H, 'far', S.r, V.hz * H);
      if (S.r < 0.02 || S.age > 98) return;
      const N = P.now,
        d = N.dpr,
        w = Math.ceil(W * 1.3 * d),
        h = Math.ceil(Math.min(H * 0.2, U * 0.24) * d),
        tone = S.snow ? '#9fb4b8' : '#5f767c',
        cvs = keep('roof', [w, h, N.list.rings[0], tone].join(), () =>
          [0, 1].map(i => {
            const cv = make(w, h),
              q = cv.getContext('2d'),
              low = torn(w, h, 23 + i * 8, i ? 7 : 9),
              col = mix(tone, N.list.rings[0], (i ? 0.52 : 0.3) + 0.2 * night()),
              lay = (dy, fill) => {
                q.beginPath();
                q.moveTo(0, -9);
                low.forEach(([x, y], j) => q.lineTo(x, y * (i ? 0.8 : 0.96) + dy + (dy ? Math.sin(j * 0.9) * 0.9 * d : 0)));
                q.lineTo(w, -9);
                q.closePath();
                q.fillStyle = fill;
                q.fill();
              };
            lay(5 * d, 'rgba(6,18,24,.3)');
            lay(1.2 * d, mix(col, '#efe9d6', 0.26)); // where it is torn one sees what it is made of
            lay(0, col);
            q.globalCompositeOperation = 'source-atop';
            q.globalAlpha = 0.5;
            lay(0, paint(q, col, 'roll', 0.6, N.place.u, 1));
            return cv;
          })
        );
      cvs.forEach((cv, i) => {
        const x = (Math.round(V.t * (i ? 9 : 5) * d) % w) - w,
          y = Math.round(-h * (1 - S.r * S.r * (3 - 2 * S.r)) * (1.05 + i * 0.4));
        c.save();
        const m = c.getTransform();
        c.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f));
        for (const q of [0, w]) if (x + q < W * d && x + q + w > 0) c.drawImage(cv, x + q, y);
        c.restore();
      });
    }
    // Slips of pale paper, or snips of cream: one path, a square of it repeated until it is larger than the pond, so that it only has to be moved.
    // In four parts, because it does not start to rain all at once.
    const FLAKES = [
      [-9, -3, 1, -10, 10, -2, 5, 9, -6, 7],
      [-10, 1, -2, -9, 9, -6, 7, 6, -3, 10],
      [-7, -8, 8, -9, 10, 5, -2, 9, -10, 4],
      [-10, -4, 3, -8, 9, 3, -1, 9],
      [-8, 6, -7, -7, 6, -9, 10, 7, 0, 10]
    ];
    function tile(id, W, H, n, long, wide) {
      const k = clamp(P.now.U / 520, 0.8, 1.5),
        T = 205 * k;
      return keep(id, [W, H, k].join(), () => {
        const r = seeded(n * 7 + 3),
          paths = [0, 1, 2, 3].map(() => new Path2D());
        for (let i = 0; i < n; i++) {
          const x = ((i + r() * 0.8) / n) * T,
            y = ((i * 0.618 + r() * 0.12) % 1) * T,
            l = long * (0.7 + r() * 0.6) * k,
            z = wide * (0.7 + r() * 0.7) * k,
            f = FLAKES[i % 5],
            p = paths[i % 4];
          for (let a = x; a < W + T * 1.2; a += T)
            for (let b = y; b < H + T; b += T) {
              if (long) {
                p.moveTo(a, b);
                p.lineTo(a - l * 0.6 * SLANT + z, b + l * 0.6);
                p.lineTo(a - l * SLANT, b + l);
                p.lineTo(a - l * 0.35 * SLANT - z * 0.4, b + l * 0.35);
              } else for (let j = 0; j < f.length; j += 2) j ? p.lineTo(a + (f[j] * z) / 10, b + (f[j + 1] * z) / 10) : p.moveTo(a + (f[0] * z) / 10, b + (f[1] * z) / 10);
              p.closePath();
            }
        }
        return { paths, T };
      });
    }
    function rain(c, W, H, which, much, low) {
      const far = which === 'far',
        Q = S.snow ? (far ? tile('snow', W, H, 26, 0, 1.7) : tile('flakes', W, H, 6, 0, 4.4)) : far ? tile('far', W, H, 20, 12, 0.85) : tile('near', W, H, 5, 60, 1.25),
        speed = S.snow ? (far ? 0.12 : 0.2) : far ? (V.calm ? 0.7 : 1) : 1.9,
        d = V.t * speed * H,
        x = S.snow ? Math.sin(V.t * 0.7) * 14 - V.t * 9 : -d * SLANT;
      c.save();
      if (low) {
        c.beginPath();
        c.rect(0, 0, W, low);
        c.clip();
      }
      c.translate((((x % Q.T) + Q.T) % Q.T) - Q.T, (d % Q.T) - Q.T);
      c.fillStyle = S.snow ? dim(far ? '#dfe6dc' : '#f4eedb', 0.3) : dim(far ? '#a5c1bd' : '#cfdfd8');
      Q.paths.slice(0, Math.ceil(much * 4)).forEach(p => c.fill(p));
      c.restore();
    }
    // Less light, and a different colour of it. One plain sheet, because it covers everything.
    function veil(c, W, H) {
      if (S.r < 0.02) return;
      const a = S.r * (1 - 0.5 * night());
      c.fillStyle = S.snow ? `rgba(206,221,224,${0.18 * a})` : `rgba(66,94,102,${0.34 * a})`;
      c.fillRect(0, 0, W, H);
    }
    // One sheet over the sky and one over the water, in three steps, and for a moment the trees are black paper in front of it.
    function behind(c, W, H, U) {
      const N = P.now,
        B = S.bolt,
        hz = N.line;
      if (S.after > 0) along(c, N, () => warm(c, N, N.g.W));
      if (!B || B.t > 0.22) return;
      const step = Math.min(2, Math.floor(B.t / 0.074)),
        weak = B.k < 0.8 ? 1 : 0;
      c.fillStyle = ['#dfeae6', '#b4cdca', '#7fa5a5'][Math.min(2, step + weak)];
      c.fillRect(0, 0, W, hz);
      c.fillStyle = `rgba(223,234,230,${[0.42, 0.26, 0.12][Math.min(2, step + weak)]})`;
      c.fillRect(0, hz, W, H - hz);
    }
    // The Moon is further away than any weather: this is laid over her. Whatever stands on the far bank is in front of it.
    function before(c, W, H, U) {
      const N = P.now,
        B = S.bolt;
      if (S.after > 0 && !S.snow) along(c, N, () => bow(c, N, N.g.W, N.U));
      if (!B || B.t > 0.22) return;
      if (B.k > 0.8) {
        const out = B.cut || (B.cut = [cutBolt(B.pts, U * 0.0125, 3), cutBolt(B.twig, U * 0.0065, 5)]);
        for (const [col, dx, dy] of [
          ['#8fb6c4', -U * 0.004, U * 0.0045],
          ['#fbf8ea', 0, 0]
        ]) {
          c.save();
          c.translate(dx, dy);
          c.fillStyle = col;
          out.forEach(p => c.fill(p));
          c.restore();
        }
      }
      c.fillStyle = '#0c222a';
      along(c, N, () => {
        c.beginPath();
        c.rect(0, 0, N.g.W, N.line);
        c.clip();
        for (const p of far(N)) c.fill(p, 'evenodd');
      });
    }
    // While the pond changes its size the shore is not where it was cut for (see lies), and whatever ends behind it goes along with it.
    function along(c, N, fn) {
      c.save();
      if (N.lie) N.lie(c);
      fn();
      c.restore();
    }
    const far = N => keep('far', N.key, () => N.kind.far(N.place, N.g));
    // Torn along a zigzag: wide at the top, and nothing at the end of it.
    function cutBolt(line, w, seed) {
      const r = seeded(seed),
        pts = line.flatMap(([x, y], i) => {
          const b = line[i + 1];
          return b ? [[x, y], [lerp(x, b[0], 0.55) + (i % 2 ? 1 : -1) * w * (1.5 + r() * 1.6), lerp(y, b[1], 0.42)]] : [[x, y]];
        }),
        p = new Path2D(),
        side = d =>
          pts.map(([x, y], i) => {
            const k = 1 - i / (pts.length - 1);
            return [x + d * w * (0.25 + k) * (0.7 + r() * 0.6), y + (r() - 0.5) * w * 1.6];
          }),
        out = [...side(-1), ...side(1).reverse()];
      out.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      p.closePath();
      return p;
    }
    // The Sun, or whatever there is of it, comes in underneath: three torn strips, one after the other, low down behind the trees.
    function warm(c, N, W) {
      const d = N.dpr,
        top = N.hz - N.U * 0.3,
        h = N.line - top,
        cvs = keep('warm', N.key + night().toFixed(1), () =>
          [0, 1, 2].map(i => {
            const cv = make(W * d, h * d),
              q = cv.getContext('2d'),
              up = torn(W, h, 61 + i * 5, 6 + i),
              cols = [0.3, 0.6, 0.86].map(v => dim(mix(N.list.rings[3], '#ecd092', v), 0.8)),
              line = dy => {
                q.beginPath();
                up.forEach(([x, y], j) => (j ? q.lineTo(x, y * 0.34 + h * (0.12 + i * 0.2) + dy) : q.moveTo(-9, y * 0.34 + h * (0.12 + i * 0.2) + dy)));
                q.lineTo(W + 9, h + 9);
                q.lineTo(-9, h + 9);
                q.closePath();
              };
            q.scale(d, d);
            line(2);
            q.fillStyle = 'rgba(6,18,24,.22)';
            q.fill();
            line(-1.2);
            q.fillStyle = mix(cols[i], '#fff6dc', 0.4);
            q.fill();
            line(0);
            q.fillStyle = cols[i];
            q.fill();
            q.globalCompositeOperation = 'destination-out';
            q.translate(0, -top);
            for (const p of far(N)) q.fill(p, 'evenodd');
            return cv;
          })
        );
      cvs.slice(0, Math.ceil(clamp(S.glow) * 3 - 0.02)).forEach(cv => c.drawImage(cv, 0, top, cv.width / d, cv.height / d));
    }
    // Five flat bands, and both ends of them are behind whatever stands on the far bank. They come one after the other, and go like that as well.
    function bow(c, N, W, U) {
      const since = 12 - S.after,
        R = Math.min(U * 0.62, N.hz * 0.94 + U * 0.1),
        w = U * 0.0165,
        x = W * 0.3,
        y = N.hz + U * 0.1,
        far0 = Math.max(0, x - R),
        d = N.dpr,
        // one band, as much of it as there is by now
        band = (p, i, k) => {
          const r = R - w * i,
            a = Math.asin(clamp((U * 0.09) / r)),
            to = lerp(Math.PI + a, Math.PI * 2 - a, k * k * (3 - 2 * k));
          for (let j = 0; j <= 40; j++) {
            const v = lerp(Math.PI + a, to, j / 40);
            p[j ? 'lineTo' : 'moveTo'](x + Math.cos(v) * r, y + Math.sin(v) * r);
          }
          for (let j = 40; j >= 0; j--) {
            const v = lerp(Math.PI + a, to, j / 40);
            p.lineTo(x + Math.cos(v) * (r - w * 1.01), y + Math.sin(v) * (r - w * 1.01));
          }
          p.closePath();
        },
        cv = keep('bow', N.key + night().toFixed(1), () => {
          const cv = make((x + R - far0) * d, N.line * d),
            q = cv.getContext('2d');
          q.scale(d, d);
          q.translate(-far0, 0);
          ['#a4543a', '#d2b067', '#87994f', '#4d8d86', '#6b5270'].forEach((col, i) => {
            q.beginPath();
            band(q, i, 1);
            q.fillStyle = mix(col, N.list.rings[1], 0.3 + 0.35 * night());
            q.fill();
          });
          q.globalCompositeOperation = 'destination-out';
          for (const p of far(N)) q.fill(p, 'evenodd');
          return cv;
        }),
        k = [0, 1, 2, 3, 4].map(i => clamp((since - i * 0.16) / 0.9) * clamp((S.after - (4 - i) * 0.16) / 0.9));
      if (k.every(v => v <= 0)) return;
      c.save();
      if (k.some(v => v < 1)) {
        c.beginPath();
        k.forEach((v, i) => v > 0 && band(c, i, v));
        c.clip();
      }
      c.drawImage(cv, far0, 0, cv.width / d, cv.height / d);
      c.restore();
    }
    // From inside the drain one only sees as much of it as the end of the tunnel lets in.
    const outside = fn => (c, ...a) => {
      const { mouth, kind, g } = P.now;
      if (!kind.mouth) return fn(c, ...a);
      c.save();
      circle(c, ...(mouth || kind.mouth(g)));
      c.clip();
      fn(c, ...a);
      c.restore();
    };
    return {
      behind: go('behind', outside(behind)),
      before: go('before', outside(before)),
      over: go('over', outside(over)),
      veil: go('veil', veil),
      far: go('far', (c, W, H) => S.r < 0.02 || S.pipe || rain(c, W, H, 'far', S.r)),
      near: go('near', (c, W, H) => S.r < 0.02 || V.calm || V.slow || S.pipe || rain(c, W, H, 'near', S.r))
    };
  };
  // What is left of a drop: a ring in three goes, or off something solid five snips in two. c: two rows of three, z by z.
  P.splash = (c, z) => {
    if (!TE.sheets.any) return false;
    c.fillStyle = '#d9e9dd';
    for (let i = 0; i < 3; i++) {
      const [r, w] = [
        [0.2, 0.075],
        [0.38, 0.055],
        [0.52, 0.03]
      ][i];
      c.beginPath();
      c.ellipse(z * (0.6 + i * 1.2), z * 0.5, z * r, z * r * 0.34, 0, 0, 7);
      c.ellipse(z * (0.612 + i * 1.2), z * 0.508, z * (r - w), z * (r * 0.34 - w * 0.62), 0, 7, 0, true);
      c.fill();
    }
    for (let i = 0; i < 2; i++)
      for (let j = -2; j <= 2; j++) {
        const a = j * 0.52,
          d = z * (i ? 0.42 : 0.24),
          s = z * (i ? 0.05 : 0.066);
        c.save();
        c.translate(z * (0.6 + i * 1.2) + Math.sin(a) * d * 1.15, z * 1.75 - Math.cos(a) * d);
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, -s * 2);
        c.lineTo(s, s * 0.5);
        c.lineTo(s * 0.2, s * 1.3);
        c.lineTo(-s * 0.9, s * 0.6);
        c.closePath();
        c.fill();
        c.restore();
      }
    return true;
  };

  /* ---------- in the water ---------- */
  // Tadpoles: a body, and a tail that beats. list: as water.js has them.
  P.tadpoles = (c, list, see) => {
    if (!P.now || !TE.sheets.has('tadpole.body')) return false;
    const T = D('water').tadpole;
    for (const q of list) {
      const z = T.unit * P.now.U * q.k * q.in,
        f = q.legs ? (q.legs < 0.7 ? 1 : 2) : 0;
      if (z <= 0) continue;
      c.save();
      c.globalAlpha *= see;
      c.translate(q.x, q.y);
      c.scale(1, T.flat);
      c.rotate(q.a);
      c.save();
      c.translate(T.joint[0] * z, T.joint[1] * z);
      c.rotate(Math.sin(q.wag) * T.wag);
      stamp(c, 'tadpole.tail', 0, 0, z, { frame: f });
      c.restore();
      stamp(c, 'tadpole.body', 0, 0, z, { frame: f });
      c.restore();
    }
    return true;
  };
  // A ring on the water: cut out of the paper of the light, wide at first and thin in the end, and then it is over. k: 0 to 1.
  P.ring = (c, x, y, r, k, thick = 1) => {
    if (!P.now) return false;
    const w = Math.max(0, (1 - k) ** 0.7) * thick * Math.max(1.2, 2.6 * P.now.u);
    if (w < 0.25) return true;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.32, 0, 0, 7);
    c.ellipse(x + w * 0.2, y + w * 0.12, Math.max(0, r - w), Math.max(0, r * 0.32 - w * 0.6), 0, 7, 0, true);
    c.fillStyle = P.now.light;
    c.fill();
    return true;
  };

  // Is there water in this place? In the desert and on the frozen lake there is not much of it.
  let probe = null;
  P.deep = (x, y) => {
    const g = P.now && P.now.g;
    if (!g || !g.kind.pool || !g.pool) return true;
    if (!probe) probe = document.createElement('canvas').getContext('2d');
    return probe.isPointInPath(g.pool, x, y);
  };
  // So whoever has to lie in some has a hole of their own: its edge, which is thick, and the water, a little lower.
  const HOLE = [[-0.98, 0.1], [-0.84, -0.62], [-0.36, -0.94], [0.22, -1], [0.74, -0.74], [1, -0.16], [0.9, 0.5], [0.46, 0.92], [-0.12, 1], [-0.66, 0.78]];
  P.hole = (c, x, y, r, high) => {
    if (!P.now) return;
    const L = P.now.list,
      d = r * 0.045,
      lay = (k, dx, dy, col) => {
        c.beginPath();
        HOLE.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * r * k + dx, y + b * high * k + dy));
        c.closePath();
        c.fillStyle = col;
        c.fill();
      };
    lay(1.07, 0, 0, mix(P.now.light, L.sheets[0], 0.35));
    lay(1, 0, 0, L.sheets[4]);
    c.save();
    c.clip();
    lay(1, -d * 0.7, d * 1.6, L.sheets[2]);
    c.restore();
  };

  // Light, on the water or in the air: three flat sheets of it, one on the other, cut by hand. No glow has ever been cut out of paper.
  P.gleam = (c, x, y, r, k, col, high = 0.42) => {
    if (!P.now) return false;
    c.save();
    c.fillStyle = col;
    [1, 0.72, 0.46].forEach((q, j) => {
      const n = 26;
      c.globalAlpha = Math.min(1, k * [0.26, 0.34, 0.42][j]);
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          R = r * q * (1 + 0.028 * Math.sin(i * 5.1 + j * 2.3));
        c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R * high);
      }
      c.closePath();
      c.fill();
    });
    c.restore();
    return true;
  };

  // The lamp on the porch: what falls on the willow, and what of it falls on the water. Two moths, each folded once.
  P.porch = (c, x, y, U, lit) => {
    if (!P.gleam(c, x, y, U * 0.105, Math.min(1, lit) * 0.56, '#f0cf7c', 1)) return false;
    const V = TE.scene;
    return P.gleam(c, x - U * 0.004 + Math.sin(V.t * 1.6) * 1.5, V.hz * V.H + U * 0.036, U * 0.05, Math.min(1, lit) * 0.42, '#f0cf7c', 0.34);
  };
  P.moths = (c, x, y, U) => {
    if (!P.now) return false;
    const V = TE.scene,
      r = Math.max(2.4, U * 0.0072);
    for (let i = 0; i < 2; i++) {
      const a = V.t * (2.3 + i * 0.9) + i * 2.6,
        up = 0.25 + 0.75 * Math.abs(Math.sin(V.t * 19 + i));
      c.save();
      c.translate(x + Math.cos(a) * U * (0.026 + 0.012 * Math.sin(V.t * 1.7 + i)), y + Math.sin(a * 1.3) * U * 0.022);
      c.rotate(Math.sin(a) * 0.5);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(0, r * 0.35);
        c.lineTo(s * r * up, -r * 0.62);
        c.lineTo(s * r * 1.15 * up, r * 0.1);
        c.lineTo(s * r * 0.5 * up, r * 0.62);
        c.closePath();
        c.fillStyle = s < 0 ? '#cdbf9a' : '#f1e6c8';
        c.fill();
      }
      c.restore();
    }
    return true;
  };

  // Everybody who was laid along with you, round your pad: a disc of tracing paper each, a dab of black paper in it that is going to be somebody, and
  // between two that lie close a strip of the same jelly. all: [x, y, how large, which way round], the far ones first. front: only those in front.
  P.spawn = (c, all, front) => {
    if (!TE.sheets.any) return false;
    const snip = (x, y, r, s, high = 0.95, n = 17) => {
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + s,
          R = r * (1 + 0.03 * Math.sin(i * 2.4 + s * 5));
        c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R * high);
      }
      c.closePath();
    };
    c.fillStyle = 'rgba(150,196,184,.4)';
    all.forEach(([x, y, z], i) => {
      let to = null,
        d = z * 4.2;
      for (const q of all.slice(i + 1)) {
        const l = Math.hypot(q[0] - x, q[1] - y);
        if (l < d) (d = l), (to = q);
      }
      if (!to || y > 0 !== !!front || to[1] > 0 !== !!front) return;
      const nx = (-(to[1] - y) / d) * z,
        ny = ((to[0] - x) / d) * z,
        [mx, my] = [(x + to[0]) / 2, (y + to[1]) / 2 + z * 0.2];
      c.beginPath();
      c.moveTo(x + nx * 0.62, y + ny * 0.62);
      c.lineTo(mx + nx * 0.26, my + ny * 0.26);
      c.lineTo(to[0] + nx * 0.62, to[1] + ny * 0.62);
      c.lineTo(to[0] - nx * 0.62, to[1] - ny * 0.62);
      c.lineTo(mx - nx * 0.3, my - ny * 0.3);
      c.lineTo(x - nx * 0.62, y - ny * 0.62);
      c.closePath();
      c.fill();
    });
    for (const [x, y, z, a] of all) {
      if (y > 0 !== !!front) continue;
      const e = Math.max(0.8, z * 0.09);
      snip(x - z * 0.16, y + z * 0.2, z, a);
      c.fillStyle = 'rgba(3,20,26,.42)';
      c.fill();
      snip(x + e * 0.7, y - e * 0.8, z, a);
      c.fillStyle = '#d6ebdf';
      c.fill();
      snip(x, y, z, a);
      c.fillStyle = '#6fa39a';
      c.fill();
      // the plane that is turned to the lamp ends with a straight cut
      c.save();
      c.clip();
      c.beginPath();
      c.moveTo(x - z * 0.25, y - z * 1.2);
      c.lineTo(x + z * 1.3, y - z * 1.2);
      c.lineTo(x + z * 1.3, y + z * 0.7);
      c.closePath();
      c.fillStyle = 'rgba(214,235,223,.42)';
      c.fill();
      c.restore();
      c.save();
      c.translate(x - Math.cos(a) * z * 0.12, y);
      c.rotate(a);
      c.fillStyle = '#12201f';
      c.beginPath();
      const tail = [[0.05, 0.22], [0.36, 0.27], [0.55, 0.12], [0.58, -0.18], [0.47, -0.38], [0.43, -0.1], [0.34, 0.06], [0.14, 0.04]];
      for (const [p, q] of tail) c.lineTo(p * z, q * z);
      c.closePath();
      c.fill();
      snip(-z * 0.1, 0, z * 0.34, a, 0.84, 10);
      c.fill();
      c.restore();
    }
    return true;
  };

  /* ---------- what answers ---------- */
  // Touch goes by what one sees. answers.js asks here where it is.
  // The house as it knows it: the chimney is 0.29 to the right of x and 1.1 above y.
  P.house = V => {
    if (!P.now) return null;
    const { x, y, u } = P.now.place.house,
      s = V.U * 0.14,
      [a, b] = D('garden').house.chimney;
    return { x: x + a * u - s * 0.29, y: y + b * u + s * 1.1, s };
  };
  P.window = (x, y) => {
    const h = P.now.place.house,
      X = (x - h.x) / h.u,
      Y = (y - h.y) / h.u,
      [l, t, r, b] = D('garden').house.stack;
    if (X > l - 7 && X < r + 7 && Y > t - 22 && Y < b) return { smoke: true };
    return X > -42 && X < 38 && Y > -52 && Y < 5 ? { win: X < -14 ? 0 : 1 } : null;
  };
  const pen = document.createElement('canvas').getContext('2d');
  P.tree = (x, y) => P.now.kind.far(P.now.place, P.now.g).slice(0, -2).some(p => pen.isPointInPath(p, x, y, 'evenodd'));
  // Somebody looks out of the window that has just been lit again. k: how far they have come up.
  P.look = (c, i, k) => {
    if (!P.now || !TE.sheets.has('garden.face')) return false;
    const h = P.now.place.house,
      H = D('garden').house,
      [x, y] = H.sill[i];
    c.save();
    c.clip(trace(new Path2D(), H.win[i], h.x, h.y, h.u));
    stamp(c, 'garden.face', h.x + x * h.u, h.y + (y + H.rise * (1 - k)) * h.u, h.u);
    c.restore();
    return true;
  };
  P.smoke = (c, x, y, r, k) => {
    if (!P.now) return false;
    const w = P.now.U * 0.008 * (1 - k * k);
    if (w < 0.3) return true;
    for (const [d, col] of [
      [w * 0.35, 'rgba(6,18,24,.35)'],
      [0, mix('#dfe3d2', P.now.list.rings[2], 0.2 + 0.3 * k)]
    ]) {
      c.beginPath();
      c.ellipse(x - d, y + d, r, r * 0.52, 0, 0, 7);
      c.ellipse(x - d + w * 0.1, y + d, Math.max(0, r - w), Math.max(0, r * 0.52 - w * 0.75), 0, 7, 0, true);
      c.fillStyle = col;
      c.fill();
    }
    return true;
  };
  P.drop = (c, x, y, s, long, col) => {
    if (!P.now) return false;
    c.beginPath();
    c.moveTo(x, y - s * (1.3 + long));
    c.lineTo(x + s * 0.9, y + s * 0.2);
    c.lineTo(x + s * 0.3, y + s * (1 + long * 0.5));
    c.lineTo(x - s * 0.8, y + s * 0.5);
    c.closePath();
    c.fillStyle = col || '#d3e6da';
    c.fill();
    return true;
  };
  // A leaf that has let go: two halves with a fold between them.
  P.fallen = (c, z, f) => {
    if (!P.now) return false;
    const col = f.show < 0 && !f.down ? f.back : f.col,
      half = d => {
        c.beginPath();
        c.moveTo(-z * 1.25, 0);
        c.lineTo(-z * 0.5, d * z * 0.5);
        c.lineTo(z * 0.3, d * z * 0.46);
        c.lineTo(z * 1.2, 0);
        c.closePath();
        c.fill();
      };
    if (!f.down) {
      c.save();
      c.translate(-z * 0.12, z * 0.16);
      c.fillStyle = 'rgba(6,18,24,.35)';
      half(-1);
      half(1);
      c.restore();
    }
    c.fillStyle = mix(col, '#f6ecc6', 0.16);
    half(-1);
    c.fillStyle = mix(col, '#1a1410', 0.12);
    half(1);
    c.fillRect(-z * 1.8, -z * 0.07, z * 0.9, z * 0.14);
    return true;
  };
  // A star that has been knocked down. It runs out to a point, and does not fade. In Calm it only winks.
  const FIVE = [-33, -8, -9, -12, 0, -36, 11, -11, 35, -9, 16, 7, 22, 29, -1, 14, -22, 26, -14, 6];
  const five = (c, x, y, r, a) => {
    c.beginPath();
    for (let i = 0; i < FIVE.length; i += 2) c.lineTo(x + ((FIVE[i] * Math.cos(a) - FIVE[i + 1] * Math.sin(a)) * r) / 34, y + ((FIVE[i] * Math.sin(a) + FIVE[i + 1] * Math.cos(a)) * r) / 34);
    c.closePath();
    c.fill();
  };
  P.falls = (c, s, U, k) => {
    if (!P.now) return false;
    c.fillStyle = '#f4eedb';
    if (s.calm) return five(c, s.x, s.y, U * 0.014 * (k < 0.15 ? 0.6 : k < 0.6 ? 1.25 : k < 0.8 ? 0.85 : 0.45), 0.2), true;
    const at = q => [s.x + s.d * U * 0.068 * q, s.y + U * 0.145 * q * (0.6 + 0.4 * q)],
      [ax, ay] = at(Math.max(0, k - 0.5)),
      [bx, by] = at(k),
      l = Math.hypot(bx - ax, by - ay) || 1,
      w = Math.max(1.1, U * 0.0034) * (1 - k ** 4),
      nx = (-(by - ay) / l) * w,
      ny = ((bx - ax) / l) * w;
    c.fillStyle = '#b9c9a0';
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(bx + nx, by + ny);
    c.lineTo(bx - nx, by - ny);
    c.closePath();
    c.fill();
    c.fillStyle = '#f4eedb';
    five(c, bx, by, U * 0.016 * (1 - 0.5 * k * k), k * 2.4 * s.d);
    return true;
  };
  // Until it is back it lies at the bottom.
  P.sunk = (c, x, y, U, t) => {
    if (!P.now || !TE.sheets.has('star.sunk')) return false;
    if (t > 0.1 && t < 10.6) TE.sheets.draw(c, 'star.sunk', x, y, U * 0.052 * Math.min(1, t * 3), { frame: Math.floor(t * 1.4) % 2 });
    return true;
  };
  // The colours of what splashes: flat ones, without an outline and without a light on them.
  P.wet = (L, mix, snow) => {
    const pale = mix(L.sheets ? L.sheets[0] : L.water[0], '#f4f3e2', 0.55);
    return {
      drop: pale,
      shine: pale,
      edge: 'rgba(6,18,24,0)',
      shade: 'rgba(6,18,24,.3)',
      deep: mix(L.water[2], '#06181c', 0.25),
      pool: mix(L.water[1], L.water[2], 0.6),
      snow,
      chill: 'rgba(6,18,24,.3)',
      dust: mix(mix(L.near, L.glow, 0.35), '#d8c29c', 0.3),
      sand: mix(L.near, L.glow, 0.7),
      earth: mix(L.mid, L.frame, 0.5)
    };
  };
  P.rings = (c, dots, t) => {
    if (!P.now) return false;
    for (const d of dots) {
      const k = Math.min(1, Math.floor(((t - d.t) / 0.5) * 6) / 6);
      P.ring(c, d.x, d.y, d.r * (0.5 + k * 1.5), k, 0.8);
    }
    return true;
  };

  /* ---------- in front of the old backdrop ---------- */
  function over(old) {
    let g = null, // the pond there is
      next = null, // the one that is being cut
      was = null, // a picture of what there was, while one fades into the other
      trip = null, // { from, to, t, secs, k }
      hour = null,
      L = null,
      last = null,
      settled = ['', 0],
      lap = 0, // when the last frame was, and how long it took
      gap = 16,
      slide = null, // { a, to }: a slide of the page, and where it ends
      view = null, // the pond as it has to be now: g itself, or only its measures, while there is none cut for them
      on = false,
      lost = TE.lost.n, // how often all pictures have gone (lost.js)
      roofs = null;
    const usable = s => TE.sheets.any && PONDS[s.pond] && TE.sheetTable.data.water && !s.old;

    function travel(time, ms = 0) {
      hour = time;
      old.travel(time, ms);
      if (trip && trip.from && was && !was.melt && g) {
        spend(held(was));
        was = photo();
      } // on the way already: it goes on from here, and not from where that one began
      if (last) trip = { secs: ms / 1000, from: null, to: null, t: 0, ...(P.now ? { pond: P.now.pond, q: P.now.q, list: P.now.list } : {}) };
    }
    // A picture of the pond as it is on the screen just now. seen: how much of g there was in the last frame, and the rest was still the one before.
    let seen = 1,
      wool = ''; // what the clouds are dyed with
    function photo() {
      const [cv, c] = solid(g.w, g.h),
        other = was && seen < 1 && (was.other || was.g.pond !== g.pond); // there is another pond in it as well
      if (was && seen < 1) {
        if (was.g.W !== g.W || was.g.H !== g.H) {
          view = g;
          c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
          apart(c, g.W, g.H, seen);
          return { ...kept(cv), other };
        }
        c.drawImage(was.cv, 0, 0, g.w, g.h);
        c.globalAlpha = seen;
      }
      c.drawImage(g.cv, 0, 0);
      return { ...kept(cv), other };
    }
    // cv: how it looked. The rest is for laying it out at another size.
    const kept = cv => ({ cv, hz: g.cut / g.h, g, hour: (g.shown && g.shown.a) || 'night', shore: g.shown && shoreOf(g, g.shown), list: g.sky || (g.shown && skyList(g.pond, g.shown)) });

    /* While the pond changes its size nothing that has a shape is pulled out of it. The sky is laid anew in every frame, with her light round her.
       The shore stands on the waterline, at its own scale. Only the water, which has no shape, is as deep as there is room for. */
    // What a new pond needs for its first picture, one thing in each frame. Is there still something left?
    function warm(g, s, q) {
      const list = (g.sky = g.sky || skyList(g.pond, q)),
        n = D('garden').rings.length,
        m = n >> 1;
      g.warm = g.warm || [() => skyPaper(blank, g, list, g.moon, [0, m]), () => skyPaper(blank, g, list, g.moon, [m, n]), () => (shoreOf(g, q), lay(g, s, q))];
      const next = g.warm.shift();
      if (next) next();
      return !!next;
    }
    const blank = make(8, 8).getContext('2d');
    const measures = (W, H, s) => {
      const U = Math.min(W, H * 1.15),
        hz = s.horizon * H,
        line = hz + D('garden').place.water * U;
      return {
        W,
        H,
        U,
        hz,
        line,
        u: g.u,
        dpr: g.dpr,
        key: g.key,
        moon: moonOf(s, W, H, U),
        place: { u: g.place.u, hz, water: line },
        thin: true
      };
    };
    // How a pond lies in this one: everything s times as large, and never so small that it does not reach both sides. x: where its left end is, y: how
    // far up or down it goes. Whatever is painted anew in every frame in one place of it (hold) stays where it is.
    function lies(g) {
      const s = Math.max(view.U / g.U, view.W / g.W),
        d = g.dpr;
      return { s, x: ((g.kind.hold || 0) * Math.round((view.W - g.W * s) * d)) / d, y: Math.round(view.line * d) / d - (g.cut / d) * s };
    }
    // A picture that belongs to a pond, in its place. What hangs from above (high: so much of the sky) still does: it is only longer.
    function stand(c, g, pic) {
      const { s, x, y } = lies(g),
        d = g.dpr,
        { width: w, height: h } = pic.cv,
        X = x + (pic.x / d) * s,
        Y = y + (pic.y / d) * s,
        mid = Math.round(g.cut * (g.kind.high || 0)) - pic.y;
      if (!(y > 0 && mid > 0)) return c.drawImage(pic.cv, X, Y, (w / d) * s, (h / d) * s);
      const at = y + ((mid + pic.y) / d) * s,
        top = (at * pic.y) / (mid + pic.y);
      c.drawImage(pic.cv, 0, 0, w, mid, X, top, (w / d) * s, at - top);
      c.drawImage(pic.cv, 0, mid, w, h - mid, X, at, (w / d) * s, ((h - mid) / d) * s);
    }
    // A pond is a dozen pictures as large as the window, and when it has got another size, or it is another pond, they are worth nothing. They are emptied at
    // once, and not when the browser gets round to it, but one of them may still be fading away: whatever anybody here still holds on to stays.
    const spent = new Set(),
      cvs = list => (list || []).map(p => p && p.cv),
      picsOf = S => cvs([S.shore, ...S.pics]),
      held = q => (q ? [...cvs([q, q.shore, ...(q.now || []), ...(q.mid || [])]), ...Object.values(q.sets || {}).flatMap(picsOf)] : []),
      spend = list => list.forEach(cv => cv && spent.add(cv));
    function empty() {
      if (g && g.old) spend(g.old);
      if (g) g.old = null;
      if (!spent.size) return;
      const still = new Set([g, next, was].flatMap(held));
      for (const cv of spent)
        if (!still.has(cv)) {
          TE.draw.scrap(cv);
          spent.delete(cv);
        }
    }
    // k: how much of the new one there is by now, if there was another one before.
    function apart(c, W, H, k) {
      const a = c.globalAlpha,
        A = was && was.shore && k < 1 ? was : null,
        B = { ...kept(g.cv), list: (g.sky = g.sky || skyList(g.pond, g.shown || { a: 'night' })) }, // as long as it moves it is the same sky, or there would be new papers to cut
        foot = Math.round(view.line * g.dpr) / g.dpr,
        each = (fn, first, then) => {
          if (A) {
            c.globalAlpha = a * first;
            if (first > 0) fn(A);
          }
          c.globalAlpha = a * (A ? then : 1);
          fn(B);
          c.globalAlpha = a;
        };
      if (!A || A.list === B.list) skyPaper(c, view, B.list, view.moon);
      else each(q => skyPaper(c, view, q.list, view.moon), 1, k);
      // first the new shore comes, and then the old one goes, or the sky would be seen through both
      each(
        q => {
          if (q.shore) stand(c, q.g, q.shore);
          if (!q.g.kind.round) return;
          if (A && A.g.pond === g.pond && A.hour === B.hour) {
            // the same one, and it does not come or go
            if (q === A) return;
            c.globalAlpha = a;
          }
          q.g.kind.round(c, { ...view, u: q.g.u, moving: next || q.g }, listOf(q.g.pond, q.hour), q.hour);
        },
        Math.min(1, 2 - 2 * k),
        Math.min(1, 2 * k)
      );
      each(q => (q.g.kind.bed ? floor : flood)(c, q, foot, W, H), 1, k);
    }
    // Water. If there is enough of it one only sees less of it, and it lies as it is to lie in the end. If there is not it is stretched.
    function flood(c, { cv, g }, y, W, H) {
      const d = g.dpr,
        w = Math.max(W, g.W),
        x = g.kind.mouth ? lies(g).x : view.moon.x - g.moon.x; // the light lies under the Moon
      c.drawImage(cv, 0, g.cut, g.w, g.h - g.cut, Math.round(clamp(x, W - w, 0) * d) / d, y, w, Math.max(H - y, (g.h - g.cut) / d));
    }
    // Ice and mud are not water, and keep their scale as well. What is missing at the bottom is the lower half of it once more, turned over so that it joins.
    function floor(c, { cv, g }, y, W, H) {
      const { s, x } = lies(g),
        z = s / g.dpr,
        h = g.h - g.cut,
        half = h >> 1;
      c.drawImage(cv, 0, g.cut, g.w, h, x, y, g.w * z, h * z);
      y += h * z;
      for (let up = true; y < H; up = !up, y += half * z - 1 / g.dpr) {
        c.save();
        c.translate(x, y - 1 / g.dpr + (up ? half * z : 0));
        c.scale(1, up ? -1 : 1);
        c.drawImage(cv, 0, g.h - half, g.w, half, 0, 0, g.w * z, half * z);
        c.restore();
      }
    }
    function fits(g, s, W, H) {
      const { x, y, r, gone, id } = g.moon,
        m = moonOf(s, W, H, Math.min(W, H * 1.15)),
        by = (a, b) => Math.abs(a - b) < 0.6;
      return g.pond === s.pond && g.dpr === s.dpr && by(g.W, W) && by(g.H, H) && by(g.hz, s.horizon * H) && by(x, m.x) && by(y, m.y) && by(r, m.r) && gone === m.gone && id === m.id;
    }
    // Where the size is going. The page slides by a transition, and that can be asked how it ends: once for each.
    function bound(s) {
      const e = document.getElementById('game'),
        a = e && e.getAnimations && e.getAnimations().find(a => /^grid-template/.test(a.transitionProperty || '') && a.playState === 'running');
      if (!a) return null;
      if (!slide || slide.a !== a) {
        const t = a.currentTime;
        let r;
        try {
          a.currentTime = a.effect.getComputedTiming().endTime - 0.001;
          r = TE.scene.cv.getBoundingClientRect();
        } finally {
          a.currentTime = t;
        }
        slide = { a, W: r.width, H: r.height };
      }
      const { W, H } = slide;
      if (W < 2 || H < 2) return null;
      // the same sums as in scene.js. If they were other ones the pond would only be cut once more, at the end
      return {
        W,
        H,
        horizon: H / W > 1.25 ? 0.6 : 0.55,
        moon: { ...s.moon, x: lerp(0.64, 0.79, clamp((W - 430) / 140, 0, 1)), y: clamp(0.115 + (0.1 * Math.min(W, H * 1.15)) / H, 0.17, 0.25) }
      };
    }
    // One picture laid over all of the pond, though it was made for another size: the sky as high as the sky is, and the water as deep as the water.
    function fit(c, pic, hz, W, H) {
      const { width: w, height: h } = pic.cv,
        cut = Math.round(pic.hz * h);
      c.drawImage(pic.cv, 0, 0, w, cut, 0, 0, W, hz);
      c.drawImage(pic.cv, 0, cut, w, h - cut, 0, hz, W, H - hz);
    }
    function back(c, W, H, s) {
      if (!usable(s)) {
        on = false;
        spend([g, next, was].flatMap(held));
        g = next = was = trip = P.now = null;
        return old.back(c, W, H, s);
      }
      const jump = last && on ? Math.abs(s.time - last.time) : 0,
        ms = root.performance.now();
      gap = ms - lap > 400 ? 16 : ms - lap;
      lap = ms;
      if (last && on && !trip && (last.pond !== s.pond || (hour === null && jump > 0.03 && jump < 0.97))) travel(hour, last.pond !== s.pond ? 450 : 900);
      last = { time: s.time, pond: s.pond };
      const time = hour === null ? s.time : hour,
        goal = TE.backdrop.lightAt(s.pond, time),
        q = pairOf(goal);
      // what is wanted now, and the hour after this one
      const real = keyOf(s, W, H);
      // a slide does not end on the last dot (scene.js leaves off half a one before): what has been cut for that place is good enough for this one
      for (const q of [g, next])
        if (q && q.key !== real && fits(q, s, W, H)) Object.assign(q, { W, H, hz: s.horizon * H, key: real });
      const ends = s.loose || !on || (g && g.key === real) ? null : bound(s),
        to = s.loose ? { ...s, ...s.loose.to, W: s.loose.to.width, H: s.loose.to.height } : { ...s, W, H, ...ends },
        key = keyOf(to, to.W, to.H);
      fetch(s.pond, q.a);
      if (q.b) fetch(s.pond, q.b);
      // They have gone again. It is cut anew in one go, like the first one, as soon as what it is cut from is up again. If that does not come at all, the old
      // drawings have to do.
      if (lost !== TE.lost.n) {
        rouse(s.pond, q);
        const all = PONDS[s.pond].sheets(q.a);
        if (all.every(TE.sheets.awake) || all.some(n => !TE.sheets.ready(n) && !TE.sheets.coming(n))) {
          lost = TE.lost.n;
          spend([g, next, was].flatMap(held));
          g = next = was = null;
          frontOf = '';
          torn.length = 0;
        }
      }
      if ((!g || g.key !== key) && (!next || next.key !== key)) {
        if (settled[0] !== key) settled = [key, s.t];
        // while somebody is pulling at the window it is another size in every frame, and none of them is worth cutting
        if (!g || g.pond !== s.pond || s.loose || ends || s.t - settled[1] > 0.09 || s.t < settled[1]) {
          spend(held(next));
          next = pondOf(to, to.W, to.H);
          next.just = true;
        }
      }
      if (next && next.key !== key && g && g.key === key) {
        spend(held(next));
        next = null;
      }
      if (next) {
        setOf(next, q.a);
        if (q.b && q.k > 0.02) setOf(next, q.b);
        const n = next.tasks.length;
        if (n) rouse(next.pond, q); // somebody is waiting
        // where frames are slow there are few of them, and somebody is waiting. The first one has enough to do as it is
        if (!g || !next.just) work(next, g ? Math.max(2, Math.round(gap / 16)) : 9999, Math.max(6, gap / 5));
        next.just = false;
        if (g ? n === next.tasks.length && whole(next, q) && !warm(next, s, q) : ready(next, q.a)) {
          if (g && on && g.pond !== next.pond && !trip) travel(hour, 450);
          if (on && g && !(trip && was && !was.melt)) {
            spend(held(was));
            was = was && seen < 1 ? photo() : kept(g.cv);
            if (!trip) was.melt = s.t + 1e-9;
          }
          spend(held(g));
          g = next;
          next = null;
          g.fresh = g.just = true;
          roofs = null;
        }
      }
      if (!g) {
        on = false;
        P.now = null;
        return old.back(c, W, H, s);
      }
      on = true;
      swing(s);
      // the hours of this pond, as far as they have come. An hour that has not is waited for
      if (g.pond === s.pond && !ready(g, q.a) && !g.sets[q.a]) setOf(g, q.a);
      const p = ((((time % 1) + 1) % 1) * 4) % 1,
        ahead = ORDER[(ORDER.indexOf(q.a) + 1) % 4];
      if (g.pond === s.pond) {
        if (q.b) setOf(g, q.b);
        else if (hour === null && p > 0.08 && p < 0.5 && !trip) {
          fetch(s.pond, ahead);
          setOf(g, ahead);
        }
        for (const h in g.sets)
          if (h !== q.a && h !== q.b && h !== ahead && !(g.shown && (h === g.shown.a || h === g.shown.b))) {
            spend(picsOf(g.sets[h]));
            delete g.sets[h];
            g.tasks = g.tasks.filter(([S]) => S.h !== h);
          }
        // it has only just been laid, and that is enough for one frame. And with another one on the way there is nothing worth cutting for this one
        if (!next && (!g.just || !ready(g, q.a))) work(g, trip || !ready(g, q.a) ? 3 : 1);
        g.just = false;
      }
      // where the light is going, and how it gets there
      const can = g.pond === s.pond && ready(g, q.a) && !next;
      if (trip && !trip.from && can && whole(g, q)) {
        if ((!was || was.melt) && g.shown) {
          spend(held(was));
          was = photo();
        }
        trip.from = trip.now = L || goal;
        trip.t = s.t;
        trip.step = 0;
        trip.wool = wool;
        g.shown = null;
      }
      let k = 1;
      if (trip) {
        const v = !trip.from ? 0 : trip.secs > 0 ? clamp((s.t - trip.t) / trip.secs) : 1;
        k = trip.k = v * v * (3 - 2 * v);
        if (trip.from) {
          const step = Math.round(k * 12);
          if (step !== trip.step) {
            trip.step = step;
            trip.now = P.between(trip.from, goal, step / 12);
          }
          L = trip.now;
        }
        if (trip.from && v >= 1) {
          spend(held(was));
          trip = was = null;
          k = 1;
        }
      }
      if (was && was.melt) {
        const v = s.t < was.melt - 1 ? 1 : clamp((s.t - was.melt) / 0.45);
        k = v * v * (3 - 2 * v);
        if (v >= 1) {
          spend(held(was));
          was = null;
        }
      }
      if (!trip) L = !L || JSON.stringify(goal) !== JSON.stringify(L) ? goal : L;
      if (can && !(trip && !trip.from)) g.shown = q;
      if (g.shown && ready(g, g.shown.a)) lay(g, s, g.shown);
      budget = 3;
      const now = hourOf(g.shown || q, k);
      P.now = { pond: g.pond, q: now, u: g.u, U: g.U, dpr: g.dpr, pads: g.kind.pads, reeds: g.kind.reeds, light: at(g.pond, now, n => n.sheets[0]), line: g.line, hz: g.hz, key: g.key, kind: g.kind, roof: skyline(), g, place: g.place, list: trip && trip.list && was && !was.melt && k < 0.5 ? trip.list : listOf(g.pond, now.b && now.k > 0.5 ? now.b : now.a) };
      const same = g.W === W && g.H === H && g.hz === s.horizon * H;
      view = same ? g : measures(W, H, s);
      P.now.fade = was && !was.melt && (was.other || was.g.pond !== g.pond) ? k : 1;
      if (!was) k = 1; // while the next one is still being cut there is nothing to fade from, and the old one stays where it is
      seen = k;
      if (same && (!was || (was.g.W === W && was.g.H === H))) {
        g.sky = null;
        if (g.kind.still) g.kind.still();
        if (was && k < 1) fit(c, was, g.line, W, H);
        if (k > 0) {
          c.globalAlpha = k;
          c.drawImage(g.cv, 0, 0, g.w / g.dpr, g.h / g.dpr);
          c.globalAlpha = 1;
        }
      } else apart(c, W, H, k);
      if (!same) {
        const { s: z, x, y } = lies(g),
          { house } = g.place;
        P.now.put = q => stand(c, g, q);
        P.now.at = ([X, Y]) => [x + X * z, y + Y * z];
        P.now.lie = c => c.transform(z, 0, 0, z, x, y);
        P.now.mouth = g.kind.mouth && g.kind.mouth(view);
        if (house) P.now.place = { ...g.place, house: { x: x + house.x * z, y: y + house.y * z, u: house.u * z } };
      }
      stars(c, W, H, s);
      empty();
      dry();
    }

    // What stands in the pond goes along with it: on the way from one hour to another it is as far as the sky is. k: how far.
    const near = p => (p.b && p.k > 0.5 ? p.b : p.a);
    function hourOf(q, k) {
      if (!trip || !trip.q || !was || was.melt || trip.pond !== g.pond) return q;
      return !trip.from ? trip.q : near(trip.q) === near(q) ? q : { a: near(trip.q), b: near(q), k };
    }

    // Snips of paper. As it gets dark there are more of them, and none of them is paler than the others.
    function stars(c, W, H, s) {
      // without anything up there one sees more of them, and when somebody comes they go one after the other
      const bare = s.moon.gone ? 1 : s.moon.up ? 1 - s.moon.up.t / s.moon.up.secs : 0,
        dark = Math.min(1, (L.night + bare * L.dusk * 0.4) * (1 + 0.5 * bare));
      if (dark < 0.02) return;
      const roof = roofAt(),
        { kind } = was && seen < 0.5 ? was.g : g,
        hole = kind.mouth && kind.mouth(view),
        hz = s.horizon * H,
        S = D('garden').stars,
        cuts = S.flat || (S.flat = S.shapes.flat()),
        n = lerp(90, old.stars.length, bare) * dark,
        u = Math.max(0.62, g.u);
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const q = old.stars[i];
        if (q[4] > s.t) continue; // that one has been knocked down
        const y = q[1] * hz * (i < 90 ? 0.8 : 0.6);
        if (hole && Math.hypot(q[0] * W - hole[0], y - hole[1]) > hole[2] - 3) continue;
        if (y > roof(q[0] * W) - 2) continue; // it is behind a tree
        const size = S.sizes[i % 9 === 4 ? 2 : i % 3 === 1 ? 1 : 0],
          r = (size * u * (i % 23 === 0 ? 1 + 0.5 * bare : 1) * (1 + 0.16 * Math.sin(s.t * 1.7 + q[3]))) / 100,
          cut = cuts[i % cuts.length],
          a = Math.cos(q[3]) * r,
          b = Math.sin(q[3]) * r,
          x = q[0] * W;
        for (let j = 0; j < cut.length; j += 2) {
          const X = x + cut[j] * a - cut[j + 1] * b,
            Y = y + cut[j] * b + cut[j + 1] * a;
          j ? c.lineTo(X, Y) : c.moveTo(X, Y);
        }
        c.closePath();
      }
      c.fillStyle = S.paint;
      c.fill();
    }
    const skyline = () => roofs || (roofs = g.kind.roof(g.place, 200, g));
    // How far down the sky goes at x, as the shore stands just now.
    function roofAt() {
      const all = skyline(),
        { s, x, y } = view === g ? { s: 1, x: 0, y: 0 } : lies(g);
      return X => y + all[clamp(Math.floor(((X - x) / s / g.W) * 200), 0, 199)] * g.hz * s;
    }

    // Whatever stands in front of her is cut out of her paper. If nothing reaches so high there is no need to.
    let paper = null,
      front = null,
      frontOf = '';
    function hang(c, W, H, s, fn) {
      if (!on || s.loose || s.moon.gone || (s.moon.up && !s.moon.up.far)) return on ? fn(c) : old.hang(c, W, H, s, fn);
      // whoever is only just coming may be anywhere in the sky
      const d = s.dpr,
        all = !!s.moon.up,
        r = s.moon.r * view.U * TE.planets.reach(),
        x = all ? 0 : Math.floor((s.moon.x * W - r) * d),
        y = all ? 0 : Math.floor((s.moon.y * H - r) * d),
        z = all ? Math.ceil(W * d) : Math.ceil(r * 2 * d),
        h = all ? Math.ceil(view.line * d) : z,
        at = view === g ? { s: 1, x: 0, y: 0 } : lies(g),
        key = [g.key, x, y, z, h, at.s, at.x, at.y].join();
      if (key !== frontOf) {
        frontOf = key;
        const roof = roofAt();
        let free = true;
        for (let i = 0; i <= 200; i++) if (roof((x + (z * i) / 200) / d) < (y + h) / d) free = false;
        front = free ? null : make(z, h);
        if (front) {
          paper = paper || make(1, 1);
          paper.width = z;
          paper.height = h;
          const f = front.getContext('2d');
          f.setTransform(d * at.s, 0, 0, d * at.s, at.x * d - x, at.y * d - y);
          for (const p of g.kind.far(g.place, g)) f.fill(p, 'evenodd');
        }
      }
      if (!front) return fn(c);
      const p = paper.getContext('2d');
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.clearRect(0, 0, z, h);
      p.setTransform(d, 0, 0, d, -x, -y);
      fn(p);
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.globalAlpha = 1;
      p.globalCompositeOperation = 'destination-out';
      p.drawImage(front, 0, 0);
      p.globalCompositeOperation = 'source-over';
      c.drawImage(paper, x / d, y / d, z / d, h / d);
    }
    // These clouds are of paper, and nobody looks through them. One that would go by in front of her face goes by over her forehead, all the way.
    const lift = [0, 0, 0, 0];
    let lifted = -9;
    function above(i, W, H, s) {
      if (s.moon.gone || s.moon.up || !view) return 0;
      const [, y, cw] = old.cloudAt(i, W, H, s),
        r = s.moon.r * view.U,
        id = TE.planets.up(),
        q = id && id !== 'moon' && TE.planets.numbers(id),
        eyes = s.moon.y * H - r * (q ? 0.1 - Math.min(...['l', 'r'].map(n => q.eyes[n][1] - q.eyes[n][2])) / 100 : 0.42),
        chin = s.moon.y * H + r * (q ? q.size * 0.5 : 0.32);
      return y - cw * 0.36 < chin ? Math.max(0, y + cw * 0.1 - eyes) : 0;
    }
    function rise(W, H, s) {
      const dt = s.t - lifted,
        k = dt < 0 || dt > 1 ? 1 : 1 - Math.exp(-dt * 1.5); // slowly, when the window is another one
      lifted = s.t;
      lift.forEach((v, i) => (lift[i] = v + (above(i, W, H, s) - v) * k));
    }
    function cloudAt(i, W, H, s) {
      const [x, y, cw] = old.cloudAt(i, W, H, s);
      return [x, on ? y - lift[i] : y, cw];
    }
    // Four clouds, torn, in the paint of the hour. They move by whole dots.
    const torn = [];
    function sky(c, W, H, s) {
      if (!on) return old.sky(c, W, H, s);
      const G = D('garden').clouds,
        rain = Math.round((s.rain || 0) * 4) / 4,
        q = g.shown || { a: 'night', k: 0 },
        k = Math.round(q.k * 8) / 8,
        wet = hex(rgb(G.rain).map(v => lerp(255, v, rain))),
        woolly = h => listOf(g.pond, h).cloud || G.paint[h],
        goal = q.b ? mix(woolly(q.a), woolly(q.b), k) : woolly(q.a),
        // on the way from one hour to another they go along with the sky, and until it sets out they wait like the rest
        col = !trip || !wool ? goal : trip.from ? mix(trip.wool || goal, goal, Math.round(trip.k * 8) / 8) : wool,
        dye = hex(rgb(col).map((v, i) => (v * rgb(wet)[i]) / 255));
      let one = true;
      const { kind } = was && seen < 0.5 ? was.g : g,
        hole = kind.mouth && kind.mouth(view),
        here = c === TE.scene.c;
      if (here) {
        rise(W, H, s);
        wool = col;
      }
      if (hole) {
        // there is only as much sky as the end of the tunnel lets in
        c.save();
        circle(c, ...hole);
        c.clip();
      }
      old.clouds.forEach((n, i) => {
        const [x, low, cw] = old.cloudAt(i, W, H, s),
          y = low - (here ? lift[i] : above(i, W, H, s)),
          flat = TE.backdrop.touched.clouds[i],
          size = cw * s.dpr,
          key = [dye, size].join();
        if (i === 1 && L.noon > 0.05) {
          c.save();
          c.globalAlpha = G.shadow.a * Math.min(1, L.noon * 1.5);
          c.fillStyle = G.shadow.paint;
          c.fill(trace(new Path2D(), G.shadow.line, x, view.line + (H - view.line) * 0.28, (view.U * 0.36) / 200));
          c.restore();
        }
        if (x + cw < 0 || x - cw > W) return;
        let w = torn[i];
        if (!w || (w.key !== key && (one || w.size !== size))) {
          const cut = TE.sheets.cut('cloud.' + (i + 1), size * 2, 0, 200);
          w = torn[i] = { key, size, x: cut.x, y: cut.y, cv: TE.sheets.tint(cut.cv, dye) };
          one = false;
        }
        c.save();
        if (flat) {
          c.translate(x, y);
          c.scale(...flat);
          c.scale(1 / s.dpr, 1 / s.dpr);
          c.drawImage(w.cv, w.x, w.y);
        } else {
          const m = c.getTransform();
          c.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f));
          c.drawImage(w.cv, Math.round(x * s.dpr) + w.x, Math.round(y * s.dpr) + w.y);
        }
        c.restore();
      });
      if (hole) c.restore();
    }
    function moon(c, W, H, s) {
      if (!on) return old.moon(c, W, H, s);
      if (s.moon.gone || s.moon.up) return;
      if (TE.planets.up() !== 'moon') return void (s.moon === (TE.scene && TE.scene.moon) || TE.planets.draw(c, TE.planets.up(), s.moon.x * W, s.moon.y * H, s.moon.r * view.U)); // over the pond scene.js lays it
      P.disc(c, s.moon.x * W, s.moon.y * H, s.moon.r * view.U, s.dpr, { how: s.moon.how, red: s.moon.how && s.moon.how.red, full: s.moon.full }) || old.moon(c, W, H, s);
    }
    function glints(c, W, H, s) {
      if (!on) return old.glints(c, W, H, s); // the road lies on the water already
      if (TE.scene && TE.scene.moon === s.moon) rock(c, TE.scene, W, H, view.U);
    }
    // What moves in the other places, and what stands at the front of them.
    const lively = name => (c, w, h, s) => {
      if (on && s.pond !== g.pond) {
        if (name === 'swim') return;
        s = { ...s, pond: g.pond }; // the next one is still being cut
      }
      return on && g.kind.loose ? P.lively(name, g.pond)(c, w, h, s, L) : old[name](c, w, h, s);
    };
    return Object.assign({}, old, {
      extra: lively('extra'),
      swim: lively('swim'),
      front: lively('front'),
      back,
      moon,
      hang,
      sky,
      cloudAt,
      travel,
      glints,
      shade: (c, w, h, s) => on || old.shade(c, w, h, s),
      light: () => (on && L) || old.light(),
      paper: () => (on ? g : null),
      wet: () => [g, next].some(q => q && q.tasks.some(q => q[2])), // there is water to be cut yet
      // it was only there for one picture
      leave() {
        spend([g, next, was].flatMap(held));
        g = next = was = trip = null;
        on = false;
        empty();
      }
    });
  }
  P.over = over;

  // What has to be there before anybody sees the pond: the hour it is. The clock went on while one was away, so somebody else is sent away for as long.
  function hour(save) {
    try {
      const g = TE.createGame(save ? JSON.parse(JSON.stringify(save)) : null),
        gap = save ? (Date.now() - save.last) / 1000 : 0;
      if (gap > 8) g.away(gap);
      return g.state.time;
    } catch (e) {
      return (save && save.time) || 0.42;
    }
  }
  TE.sheets.first(save => {
    const q = TE.backdrop.lightAt('garden', hour(save)),
      { a, b } = pairOf(q),
      pond = PONDS[save && save.pond] ? save.pond : 'garden';
    return [a, b].filter(Boolean).flatMap(h => PONDS[pond].sheets(h));
  });
})(typeof window !== 'undefined' ? window : globalThis);
