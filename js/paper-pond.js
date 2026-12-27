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
    { mix } = TE.draw,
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
  const dyed = new Map();
  function paint(c, col, kind, tk, u, dpr) {
    const T = D('garden').tiles[kind],
      id = 'paper.' + kind;
    if (!tk || !T || !TE.sheets.has(id)) return col;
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
      p.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0]));
      if (dyed.size > 40) dyed.clear();
      dyed.set(key, p);
    }
    return p;
  }
  // One large sheet: a hard shadow to the lower left, a lit edge to the upper right, the paper. path(p, dx, dy) puts its outline into p.
  function sheet(c, path, col, o) {
    const { u, list, dpr } = o,
      d = (o.lift === undefined ? 3 : o.lift) * u,
      e = (o.edge === undefined ? 0.8 : o.edge) * u,
      out = v => {
        const p = new Path2D();
        path(p, LAMP[0] * v, LAMP[1] * v);
        return p;
      },
      whole = out(0);
    if (d) {
      c.save();
      c.globalAlpha *= list.shadow[1];
      c.fillStyle = list.shadow[0];
      c.fill(out(-d));
      c.restore();
    }
    if (e) {
      c.fillStyle = edgeOf(col, list.glow, o.shine || 0.2);
      c.fill(out(e));
    }
    c.fillStyle = paint(c, col, o.kind || 'roll', o.tk === undefined ? 0.5 : o.tk, u, dpr);
    c.fill(whole);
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
  function skyPaper(c, g, list, moon) {
    const q = g.place,
      { rings, reach } = D('garden'),
      o = { u: q.u, list, dpr: g.dpr };
    c.fillStyle = paint(c, list.rings[0], 'roll', 0.5, q.u, g.dpr);
    c.fillRect(0, 0, g.W, q.water + 2);
    if (!moon || moon.gone) return;
    const near = moon.r / 84,
      far = Math.max(near, (q.hz - moon.y) / reach);
    for (const r of rings)
      sheet(c, (p, dx, dy) => trace(p, r.line, moon.x + dx, moon.y + dy, r.group === 'far' ? far : near), list.rings[r.paint], { ...o, lift: r.lift, edge: r.edge, shine: r.shine });
  }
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
      sheets: h => ['garden', 'garden-paper', 'garden-' + h, 'water', 'water-' + h, 'water-green-' + h],
      water: h => 'water.paper@' + h,
      land: gardenLand,
      far: gardenFar,
      roof: gardenRoof,
      lamps(c, g, q) {
        const h = g.place.house,
          { on } = D('garden').house,
          dark = on[q.b && q.k > 0.5 ? q.b : q.a],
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
  // Two hours are kept at a time, so that the next can come while this one is there: morning and evening share a place, and so do noon and night.
  const slotOf = (name, h) => 'pond-' + name.replace('-' + h, '') + (ORDER.indexOf(h) % 2);
  const here = (pond, h) => PONDS[pond].sheets(h).every(TE.sheets.ready);
  const fetch = (pond, h) => PONDS[pond].sheets(h).forEach(n => TE.sheets.want(n, n.endsWith('-' + h) ? slotOf(n, h) : undefined));

  /* ---------- one pond, at one size ---------- */
  const STEPS = 48; // so many between two hours
  // s: what the backdrop is told about the pond. Everything in dots is a whole number, or it would be blurred.
  function pondOf(s, W, H) {
    const hz = s.horizon * H,
      U = Math.min(W, H * 1.15),
      kind = PONDS[s.pond],
      w = Math.ceil(W * s.dpr),
      h = Math.ceil(H * s.dpr),
      moon = { x: s.moon.x * W, y: s.moon.y * H, r: s.moon.r * U, gone: !!s.moon.gone || !!s.moon.up },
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
  const keyOf = (s, W, H) => [s.pond, W, H, s.dpr, s.horizon, s.moon.x, s.moon.y, s.moon.r, !!s.moon.gone || !!s.moon.up].join();

  // The pictures of one hour: the still one, and the water. They are cut one after the other, one in each frame, long before anybody needs them.
  function setOf(g, h) {
    if (g.sets[h]) return g.sets[h];
    const list = listOf(g.pond, h),
      S = (g.sets[h] = { h, pics: [], left: 6 }),
      done = (i, q) => {
        S.pics[i] = q;
        S.left--;
      };
    g.tasks.push([
      S,
      () => {
        const [cv, c] = solid(g.w, g.cut + Math.ceil(0.035 * g.U * g.dpr));
        c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
        c.imageSmoothingQuality = 'high';
        skyPaper(c, g, list, g.moon);
        g.kind.land(c, g, list, h);
        done(0, { cv, x: 0, y: 0 });
      }
    ]);
    for (let i = 0; i < 5; i++) g.tasks.push([S, () => done(i + 1, waterSheet(g, h, i))]);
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
    return { cv, x: -side, y: top };
  }
  function work(g, n) {
    while (n-- > 0 && g.tasks.length) {
      const i = Math.max(0, g.tasks.findIndex(([S]) => here(g.pond, S.h)));
      if (!here(g.pond, g.tasks[i][0].h)) return;
      g.tasks.splice(i, 1)[0][1]();
    }
  }
  const ready = (g, h) => g.sets[h] && !g.sets[h].left;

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
  // Which picture of number i there is to see just now. In each frame only the one is mixed again that is furthest behind.
  function mixAll(g, q) {
    const A = g.sets[q.a].pics,
      B = q.b && ready(g, q.b) ? g.sets[q.b].pics : null,
      want = B ? Math.round(q.k * STEPS) / STEPS : 0;
    if (!B || !want) {
      const was = g.now;
      g.now = A;
      g.mid = null;
      if (was !== A) g.fresh = true;
      return;
    }
    if (want === 1) {
      if (g.now !== B) g.fresh = true;
      g.now = B;
      g.mid = null;
      return;
    }
    const all = !g.mid;
    if (all) g.mid = A.map(() => null);
    let worst = -1,
      far = 0;
    for (let i = 0; i < 6; i++) {
      const m = g.mid[i],
        d = m && m.a === A[i] && m.b === B[i] ? Math.abs(m.k - want) : 9;
      if (all && d === 9 && want > 0.1) {
        g.mid[i] = blend(m, A[i], B[i], want);
        g.fresh = true;
      } else if (d > far) [far, worst] = [d, i];
    }
    if (worst >= 0 && !(all && want > 0.1)) {
      g.mid[worst] = blend(g.mid[worst], A[worst], B[worst], want);
      if (worst) g.wet = true;
      else g.fresh = true;
    }
    g.now = A.map((a, i) => g.mid[i] || a);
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
    if (s.moon.gone || s.moon.up || s.moon.act === 'off') return;
    // with a thin Moon, and in the rain, there are fewer: the short ones go first
    if (!rank) rank = W.road.map((n, i) => [n[2], i]).sort((a, b) => b[0] - a[0]).map(n => n[1]);
    const keep = new Set(rank.slice(0, Math.round(W.road.length * clamp((s.moon.lit || 1) * (1 - 0.7 * (s.rain || 0))))));
    slivers(c, g, s, W.road.filter((_, i) => keep.has(i)), [0, 1].map(p => at(g.pond, q, L => L.road[p])), s.moon.x * g.W, g.line, { down: g.down });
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
    c.restore();
  }
  function lay(g, s, q) {
    mixAll(g, q);
    const lamps = g.kind.lamps ? TE.backdrop.touched.lamps.join() + (q.b && q.k > 0.5) : '';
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
      on = false,
      roofs = null;
    const usable = s => TE.sheets.any && PONDS[s.pond] && TE.sheetTable.data.water && !s.old;

    function travel(time, ms = 0) {
      hour = time;
      old.travel(time, ms);
      if (last) trip = { secs: ms / 1000, from: null, to: null, t: 0 };
    }
    // A picture of the pond as it is on the screen just now.
    function photo() {
      const [cv, c] = solid(g.w, g.h);
      if (was && trip && trip.k < 1) {
        c.drawImage(was.cv, 0, 0, g.w, g.h);
        c.globalAlpha = trip.k;
      }
      c.drawImage(g.cv, 0, 0);
      return { cv, hz: g.cut / g.h };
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
        g = next = was = trip = null;
        return old.back(c, W, H, s);
      }
      const jump = last && on ? Math.abs(s.time - last.time) : 0;
      if (last && on && !trip && (last.pond !== s.pond || (hour === null && jump > 0.03 && jump < 0.97))) travel(hour, last.pond !== s.pond ? 450 : 900);
      last = { time: s.time, pond: s.pond };
      const time = hour === null ? s.time : hour,
        goal = TE.backdrop.lightAt(s.pond, time),
        q = pairOf(goal);
      // what is wanted now, and the hour after this one
      const to = s.loose ? { ...s, ...s.loose.to, W: s.loose.to.width, H: s.loose.to.height } : { ...s, W, H },
        key = keyOf(to, to.W, to.H);
      fetch(s.pond, q.a);
      if (q.b) fetch(s.pond, q.b);
      if ((!g || g.key !== key) && (!next || next.key !== key)) {
        if (settled[0] !== key) settled = [key, s.t];
        // while somebody is pulling at the window it is another size in every frame, and none of them is worth cutting
        if (!g || g.pond !== s.pond || s.loose || s.t - settled[1] > 0.09 || s.t < settled[1]) next = pondOf(to, to.W, to.H);
      }
      if (next && next.key !== key && g && g.key === key) next = null;
      if (next) {
        setOf(next, q.a);
        if (q.b && q.k > 0.02) setOf(next, q.b);
        work(next, g ? 2 : 99);
        if (!next.tasks.some(([S]) => S.h === q.a) && ready(next, q.a)) {
          if (g && on && g.pond !== next.pond && !trip) travel(hour, 450);
          if (trip && on && !was && g) was = photo();
          g = next;
          next = null;
          g.fresh = true;
          roofs = null;
        }
      }
      if (!g) {
        on = false;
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
            delete g.sets[h];
            g.tasks = g.tasks.filter(([S]) => S.h !== h);
          }
        work(g, trip || !ready(g, q.a) ? 3 : 1);
      }
      // where the light is going, and how it gets there
      const can = g.pond === s.pond && ready(g, q.a) && !next;
      if (trip && !trip.from && can) {
        if (!was && g.shown) was = photo();
        trip.from = trip.now = L || goal;
        trip.t = s.t;
        trip.step = 0;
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
          trip = was = null;
          k = 1;
        }
      }
      if (!trip) L = !L || JSON.stringify(goal) !== JSON.stringify(L) ? goal : L;
      if (can) g.shown = q;
      if (g.shown && ready(g, g.shown.a)) lay(g, s, g.shown);
      const cut = g.cut / g.h,
        same = g.W === W && g.H === H && g.hz === s.horizon * H;
      if (was && k < 1) fit(c, was, g.line, W, H);
      if (k > 0) {
        c.globalAlpha = k;
        if (same) c.drawImage(g.cv, 0, 0, g.w / g.dpr, g.h / g.dpr);
        else fit(c, { cv: g.cv, hz: cut }, s.horizon * H + (g.line - g.hz) * (H / g.H), W, H);
        c.globalAlpha = 1;
      }
      stars(c, W, H, s);
    }

    // Snips of paper. As it gets dark there are more of them, and none of them is paler than the others.
    function stars(c, W, H, s) {
      const dark = Math.min(1, (L.night + (s.moon.gone ? L.dusk * 0.4 : 0)) * (s.moon.gone ? 1.5 : 1));
      if (dark < 0.02) return;
      const roof = skyline(),
        hz = s.horizon * H,
        S = D('garden').stars,
        cuts = S.flat || (S.flat = S.shapes.flat()),
        n = (s.moon.gone ? old.stars.length : 90) * dark,
        u = Math.max(0.62, g.u);
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const q = old.stars[i];
        if (q[4] > s.t) continue; // that one has been knocked down
        const y = q[1] * hz * (i < 90 ? 0.8 : 0.6);
        if (y > roof[Math.min(199, Math.floor(q[0] * 200))] * hz - 2) continue; // it is behind a tree
        const size = S.sizes[i % 9 === 4 ? 2 : i % 3 === 1 ? 1 : 0],
          r = (size * u * (s.moon.gone && i % 23 === 0 ? 1.5 : 1) * (1 + 0.16 * Math.sin(s.t * 1.7 + q[3]))) / 100,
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
    const skyline = () => roofs || (roofs = g.kind.roof(g.place, 200));

    // Whatever stands in front of her is cut out of her paper. If nothing reaches so high there is no need to.
    let paper = null,
      front = null,
      frontOf = '';
    function hang(c, W, H, s, fn) {
      if (!on || s.loose || s.moon.gone || (s.moon.up && !s.moon.up.far)) return on ? fn(c) : old.hang(c, W, H, s, fn);
      const d = s.dpr,
        r = s.moon.r * g.U * 1.7,
        x = Math.floor((s.moon.x * W - r) * d),
        y = Math.floor((s.moon.y * H - r) * d),
        z = Math.ceil(r * 2 * d),
        key = [g.key, x, y, z].join();
      if (key !== frontOf) {
        frontOf = key;
        const roof = skyline(),
          low = (y + z) / d / (s.horizon * H),
          from = clamp(Math.floor((x / d / W) * 200), 0, 199),
          to = clamp(Math.ceil(((x + z) / d / W) * 200), 0, 199);
        let free = true;
        for (let i = from; i <= to; i++) if (roof[i] < low) free = false;
        front = free ? null : make(z, z);
        if (front) {
          paper = paper || make(1, 1);
          paper.width = paper.height = z;
          const f = front.getContext('2d');
          f.setTransform(d, 0, 0, d, -x, -y);
          for (const p of g.kind.far(g.place)) f.fill(p, 'evenodd');
        }
      }
      if (!front) return fn(c);
      const p = paper.getContext('2d');
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.clearRect(0, 0, z, z);
      p.setTransform(d, 0, 0, d, -x, -y);
      fn(p);
      p.setTransform(1, 0, 0, 1, 0, 0);
      p.globalAlpha = 1;
      p.globalCompositeOperation = 'destination-out';
      p.drawImage(front, 0, 0);
      p.globalCompositeOperation = 'source-over';
      c.drawImage(paper, x / d, y / d, z / d, z / d);
    }
    // Four clouds, torn, in the paint of the hour. They move by whole dots.
    const wool = [];
    function sky(c, W, H, s) {
      if (!on) return old.sky(c, W, H, s);
      const G = D('garden').clouds,
        rain = Math.round((s.rain || 0) * 4) / 4,
        q = g.shown || { a: 'night', k: 0 },
        k = Math.round(q.k * 8) / 8,
        wet = hex(rgb(G.rain).map(v => lerp(255, v, rain))),
        col = q.b ? mix(G.paint[q.a], G.paint[q.b], k) : G.paint[q.a],
        dye = hex(rgb(col).map((v, i) => (v * rgb(wet)[i]) / 255));
      let one = true;
      old.clouds.forEach((n, i) => {
        const [x, y, cw] = old.cloudAt(i, W, H, s),
          flat = TE.backdrop.touched.clouds[i],
          size = cw * s.dpr,
          key = [dye, size].join();
        if (i === 1 && L.noon > 0.05) {
          c.save();
          c.globalAlpha = G.shadow.a * Math.min(1, L.noon * 1.5);
          c.fillStyle = G.shadow.paint;
          c.fill(trace(new Path2D(), G.shadow.line, x, g.line + (H - g.line) * 0.28, (g.U * 0.36) / 200));
          c.restore();
        }
        if (x + cw < 0 || x - cw > W) return;
        let w = wool[i];
        if (!w || (w.key !== key && (one || w.size !== size))) {
          const cut = TE.sheets.cut('cloud.' + (i + 1), size * 2, 0, 200);
          w = wool[i] = { key, size, x: cut.x, y: cut.y, cv: TE.sheets.tint(cut.cv, dye) };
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
    }
    return Object.assign({}, old, {
      back,
      hang,
      sky,
      travel,
      glints: (c, w, h, s) => on || old.glints(c, w, h, s),
      shade: (c, w, h, s) => on || old.shade(c, w, h, s),
      light: () => (on && L) || old.light(),
      paper: () => (on ? g : null)
    });
  }
  P.over = over;

  // What has to be there before anybody sees the pond: the hour it is.
  TE.sheets.first(save => {
    const q = TE.backdrop.lightAt('garden', save && save.time !== undefined ? save.time : 0.45),
      { a, b } = pairOf(q),
      pond = PONDS[save && save.pond] ? save.pond : 'garden';
    return [a, b].filter(Boolean).flatMap(h => PONDS[pond].sheets(h));
  });
})(typeof window !== 'undefined' ? window : globalThis);
