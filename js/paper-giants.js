/* Toadal Eclipse: whoever is very large and sits behind the pond, out of paper.
   giants.js knows who sits where, and what they are up to. Here is only how that is cut: one hook in it for every thing that is painted, and each of
   them says no as long as there is no paper, so that it goes on painting by hand.
     A giant is a larger sheet, and not a small one blown up. He is cut from the sheets of those one can play as, at the size he has on the screen, and
     keeps the pieces in a drawer of his own (sheets.js); then the sheet is put away again. Until his has come he is cut from the small one.
     Whatever is far away has one flat veil in front of it. The lamp is at the upper right, and the shadows are hard and lie to the lower left. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    P = (TE.paperGiants = {}),
    { mix, alpha, seeded } = TE.draw,
    V = TE.scene,
    TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    soft = t => t * t * (3 - 2 * t),
    kit = () => TE.paperPond.kit,
    on = () => !!(TE.sheets && TE.sheets.any && TE.paperPond && TE.sheetTable.data.garden),
    cast = id => (on() && TE.paperKin && TE.sheetTable.casts[id]) || null,
    fitOf = A => Math.min(0.72, A.fit); // how long 100 of his units are, where everybody else is 100
  Object.defineProperty(P, 'on', { get: on });
  P.MOST = 800; // dots, for the largest of them

  /* ---------- how large they are ---------- */
  // How high the top of him is, from one shoulder to the other: 61 places, in shares of his size. deep: how much of him may be behind the bank, and that is
  // never his mouth. wide: how far he goes to either side.
  const shapes = {};
  P.shape = id => {
    const A = cast(id);
    if (!A) return null;
    if (shapes[id]) return shapes[id];
    const L = TE.paperKin.rim(id + '.P.rest'),
      k = fitOf(A),
      line = Array.from({ length: 61 }, (_, i) => {
        const x = ((i - 30) * 2) / k;
        let y = 0;
        L.forEach((a, j) => {
          const b = L[(j + 1) % L.length];
          if (a[0] <= x !== b[0] <= x) y = Math.min(y, lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])));
        });
        return (-y * k) / 100;
      }),
      chin = (-Math.max(...A.mouth.corners.map(q => q[1])) * k) / 100,
      // she lies there, and her face is what is furthest down. So she lies on top of the rise, and not behind it
      deep = TE.sheetTable.things[id + '.L.body'] ? clamp(chin - 0.09, 0.04, 0.34) : (-(A.mouth.root[1] + 8) * k) / 100;
    const rim = L.map(q => [(q[0] * k) / 100, (q[1] * k) / 100]),
      eyes = A.eyes.flatMap(e => [-0.8, 0, 0.8].map(u => [((e[0] + u * (e[2] || 10)) * k) / 100, (e[1] * k) / 100]));
    return (shapes[id] = { line, rim, eyes, lies: deep < 0, top: Math.max(...line), deep, wide: Math.max(...rim.map(q => Math.abs(q[0]))) });
  };

  /* ---------- the large sheet ---------- */
  const sheetOf = kind => {
      const T = TE.sheetTable.things,
        t = T[kind + '.L.body'] || T[kind + '.L.rest'];
      return t && t.in;
    },
    // everything that he is going to do with his face, in the order in which it is wanted. One of them is cut in every frame.
    at = (x, y) => ({ x, y }),
    POSES = [
      ...[{}, { blink: 1 }, { blink: 0.3 }, { blink: 0.55 }, { look: at(0, -0.5) }, { look: at(0, -1) }, { look: at(0, 0.8) }, { wide: 1 }, { look: at(-1, 0) }, { look: at(1, 0) }],
      ...[{ open: 0.4, out: true }, { open: 1, out: true }, { open: 0.4 }, { open: 1 }, { cheeks: 1 }, { puff: 0.5 }, { puff: 1 }, { gulp: 0.4 }, { gulp: 0.6 }, { gulp: 1 }, { gulp: 1, side: -1 }, { gulp: 1, side: 1 }],
      // and every step in between that giants.js knows. Most of them are there by now, and then it takes no time
      ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ blink: n / 9 })),
      ...[1, 2, 3, 4, 6, 7, 8, 9].map(n => ({ puff: n / 10 }))
    ];
  let bare = null; // one dot, to paint on when only the cutting matters
  // So far open: shut, half way, or wide. He is a long way away, and it takes him a tenth of a second.
  const three = P => ({ ...P, open: !(P.open > 0.12) ? 0 : P.open < 0.7 ? 0.4 : 1 });
  function cutter(name, px) {
    const kind = (TE.toads.LOOKS[name] || {}).base || name,
      A = cast(kind),
      sheet = A && sheetOf(kind);
    if (!sheet) return null;
    const long = Math.max(8, Math.round(px * fitOf(A)));
    return { key: name + '|' + px, name, kind, sheet, fit: fitOf(A), px: long, need: TE.paperToads.fineness(kind, long / 100), d: TE.sheets.newDrawer(), n: 0, todo: POSES };
  }
  const paint = (D, c, P, z) => TE.sheets.from(D.d, () => TE.paperToads.large(c || bare || (bare = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')), D.name, D.px, { ...three(P), look: P.look || at(0, 0), cut: D.px }, z));
  let busy = null; // whose sheet is out just now, and what for: { q, D, as }
  // He has one drawer, and the next one is being filled if he is to have another size or another skin. q: in giants.js, or the one that rises.
  function drawer(q, name, px) {
    px = Math.round(px / 4) * 4;
    const key = name + '|' + px;
    if (q.drawer && q.drawer.key === key) return q.drawer;
    if (!q.filling || q.filling.key !== key) q.filling = cutter(name, px);
    return q.drawer || null; // what there is of him will do until then, in the other size or in the other skin
  }
  // The pose, or if there is something in it that nobody had thought of, the nearest one that he has. That something is fetched. Never more than a dozen
  // of them: the sheet is large. He is never done small for it. Whoever has a drawer has at least himself at rest.
  function known(q, D, pose, z) {
    const more = D === q.tall ? 'rising' : 'filling';
    const has = P => {
      D.d.short = false;
      paint(D, null, P, z);
      return !D.d.short;
    };
    if (has(pose)) return pose;
    if (!q[more] && (D.more = (D.more || 0) + 1) < 12) {
      const { look, blink, wide, awake, open, puff, gulp, side, glow, wink, cheeks, tongue, strike, aim, out, dangle, felt, t } = pose;
      Object.assign((q[more] = D), { n: 0, asked: 0, todo: [{ look: { ...look }, blink, wide, awake, open, puff, gulp, side, glow, wink, cheeks, tongue, strike, aim, out, dangle, felt, t }] });
    }
    const { squash, lean, flip, turn, nod, open, out, dangle } = pose,
      still = { squash, lean, flip, turn, nod };
    return [{ ...pose, felt: undefined, wink: undefined, cheeks: 0 }, { ...still, open, out, dangle }, { ...still, open, out }].find(has) || still;
  }
  // Out there he may be a good deal larger than behind the bank. So he has a second drawer for as long as he is up, and it is begun as soon as he
  // gets up. Whoever comes right up to the front does that within half a second, and so his first pose lies there from the start, if there is room.
  const UP = 1.05,
    LARGEST = 1100,
    NEAR = { common: 0.42, peeper: 0.4, redeye: 0.5, bullfrog: 0.44, surinam: 0.38 }, // how large he is there, as a share of the pond (forward in acts-a.js, berth in acts-b.js)
    FIRST = [{}, { look: at(0, -0.9) }, { look: at(0, 0.7) }, { blink: 1 }, { cheeks: 1 }],
    near = (kind, px = 0) => Math.min(LARGEST, Math.ceil(Math.max(px, (NEAR[kind] || 0) * V.U * V.dpr) / 16) * 16),
    fits = (D, name, px) => D && D.name === name && D.px >= Math.floor(px * D.fit) / UP;
  let calm = 0; // since when there has been nothing to cut
  function drawerFor(q, px) {
    const D = q.drawer,
      now = performance.now();
    if (px * D.fit <= D.px * UP) return D;
    const want = near(D.kind, px),
      had = q.tall && q.tall.name === D.name ? q.tall : null;
    if (had) had.seen = now;
    if (!fits(q.rising, D.name, want)) {
      if (!fits(had, D.name, want)) q.rising = Object.assign(cutter(D.name, want), { seen: now });
      else if (had.ahead) q.rising = had;
    }
    if (q.rising && q.rising.ahead) Object.assign(q.rising, { ahead: false, n: 0, todo: POSES, asked: 0 }); // and now all the others
    return had && had.px > D.px ? had : D;
  }
  function ahead(list, t) {
    if (!calm) calm = t;
    if (t - calm < 3000 || V.slow || !TE.sheets.roomy) return;
    const q = list.find(q => q && NEAR[q.id] && q.drawer && !q.rising && near(q.id) * q.drawer.fit > q.drawer.px * UP && !fits(q.tall, q.drawer.name, near(q.id)));
    if (q) q.rising = Object.assign(cutter(q.drawer.name, near(q.id)), { ahead: true, todo: FIRST, seen: t });
  }
  // Once a frame: the next pieces of whoever is waiting for some. list: all of them. show: the one that is just being made. What he was cut from in the
  // water will do behind the bank, until he has pieces of the right size.
  P.tend = (list, show) => {
    if (!on()) return;
    if (show && show.drawer && show.q && !show.q.drawer) show.q.drawer = show.drawer;
    if (show) list = [show, ...list];
    const t = performance.now();
    if (show && show.z && show.name && !show.drawer && !show.filling) drawer(show, show.name, Math.min(show.z * V.dpr, P.MOST)); // before he comes up
    for (const q of list) if (q && q.tall && !q.tall.ahead && !q.rising && t - q.tall.seen > 8000) q.tall = null; // he has sat down again
    if (busy && busy.q[busy.as] !== busy.D) busy = null;
    // whoever has got up goes before those who are only sitting there
    for (const as of ['rising', 'filling']) {
      if (busy && (busy.as === as || as === 'filling')) break;
      const q = list.find(q => q && q[as]);
      if (q) busy = { q, D: q[as], as };
    }
    if (!busy) return ahead(list, t);
    calm = 0;
    const { q, D, as } = busy,
      to = as === 'rising' ? 'tall' : 'drawer',
      long = q[to] ? 1.5 : 4; // milliseconds a frame. He is there already, and has only got the small sheet
    if (!TE.sheets.sharp(D.sheet, D.need, 'giant') && !(t - D.asked > 5000 && TE.sheets.ready(D.sheet))) {
      // a coarser one of it may be out for somebody else. He waits for his own, but not for ever
      if (!D.asked || (t - D.again > 500 && !TE.sheets.coming(D.sheet))) {
        D.asked = D.asked || t;
        D.again = t;
        TE.sheets.want(D.sheet, 'giant', D.need);
      }
      return;
    }
    do paint(D, null, D.todo[D.n]);
    while (++D.n < D.todo.length && performance.now() - t < long);
    if (q[to] !== D && D.n) {
      D.d.short = false;
      q[to] = D;
      if (to === 'drawer') q.key = ''; // from now on he is sharp
    }
    if (D.n < D.todo.length) return;
    q[as] = busy = null;
    if (!list.some(o => o && ['filling', 'rising'].some(as => o[as] && o[as].sheet === D.sheet))) TE.sheets.letGo(D.sheet);
  };
  // He has got up, and somebody else paints him now (acts.js), from the same pieces, in the light of wherever he is.
  P.stands = (c, kind, x, y, size, pose, dots, z) => {
    if (size * dots < 200 || !on()) return false;
    const q = TE.giants && TE.giants.of && TE.giants.of(kind),
      name = q && q.drawer && q.drawer.name;
    if (!name || (name !== kind && TE.paperKin.as(name, TE.paperKin.now) !== TE.paperKin.now()) || (name === kind && TE.paperKin.now())) return false;
    const D = drawerFor(q, size * dots);
    pose = known(q, D, pose, z);
    const k = (size * D.fit) / D.px;
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    paint(D, c, pose, z);
    c.restore();
    return true;
  };
  // Instead of drawToad(): the same arguments. Nothing, as long as he can only be had small. px: how many dots he is going to be
  P.painter = (q, name, px, pose) => {
    if (!on() || !cast((TE.toads.LOOKS[name] || {}).base || name)) return null;
    const D = drawer(q, name, px);
    if (!D) return null;
    pose = known(q, D, pose);
    return (c, _, x, y, z) => {
      const m = c.getTransform(),
        k = (z * m.a * D.fit) / D.px;
      c.save();
      c.setTransform(k, 0, 0, k, Math.round(m.e + x * m.a), Math.round(m.f + y * m.d));
      paint(D, c, pose);
      c.restore();
    };
  };
  // How far behind the bank somebody sits: 0 on it, 1 in the back row.
  const far = q => clamp((V.hz * V.H - q.base) / (V.U * 0.086));
  // The sheets of those who are there already come through the air before all the others.
  if (TE.sheets)
    TE.sheets.soon(save =>
      Object.keys((save && save.giga) || {})
        .filter(cast)
        .map(sheetOf)
        .filter(Boolean)
    );
  // What is between us and him: the veil of the hour, and the air. One flat sheet of it.
  P.misty = (c, q, sharp) => {
    if (!on()) return false;
    const [r, g, b, a] = sharp ? TE.light.veil('far', q.x / V.W) : [0, 0, 0, 0]; // out of the small sheet he comes with one
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    if (a) {
      c.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${a})`;
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    }
    c.fillStyle = alpha(TE.light.haze || '#7da495', lerp(0.05, 0.2, far(q)));
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
    return true;
  };

  /* ---------- the land they sit on ---------- */
  // The paints of the hour that is nearest, for the shadow and the glow. The colours of the land come out of L, and go from one hour to the next.
  const HOURS = ['dawn', 'noon', 'dusk', 'night'],
    listsOf = L => {
      const { PONDS } = kit();
      return (PONDS[L.pond] || PONDS.garden).hours();
    },
    hours = () => {
      const L = V.bg.light();
      return listsOf(L)[HOURS.reduce((a, b) => (L[b] > L[a] ? b : a))];
    },
    // One paint of them, at any moment in between: the bank is of snow where everything is frozen, and L knows nothing about that.
    tone = (L, name) => {
      let col = null,
        sum = 0;
      for (const h of HOURS)
        if (L[h] > 0.001) {
          sum += L[h];
          col = col ? mix(col, listsOf(L)[h][name], L[h] / sum) : listsOf(L)[h][name];
        }
      return col || L.near;
    },
    put = (l, x = 0, y = 0) => (p, dx, dy) => {
      l.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0] + x + dx, q[1] + y + dy));
      p.closePath();
    },
    // The further away it is, the more of the air there is in the paper itself. On the bank it is of the same paper as the bank.
    land = (L, q, k) => mix(mix(L.mid, tone(L, 'bank'), k * lerp(1, 0.72, far(q))), TE.light.haze || L.far, 0.17 * far(q));
  // Leaves of grass that have been cut in one go: [x, y, how high]
  function tufts(c, list, col, o, r) {
    const p = (dx, dy) => {
        const q = new Path2D();
        for (const [x, y, h, w] of list) {
          const s = w > 0.5 ? 1 : -1;
          q.moveTo(x - h * 0.42 + dx, y + 1.5 + dy);
          q.lineTo(x - h * (0.5 + 0.3 * w) * s + dx, y - h * 0.62 + dy);
          q.lineTo(x - h * 0.08 + dx, y - h * 0.2 + dy);
          q.lineTo(x + h * 0.2 * s + dx, y - h + dy);
          q.lineTo(x + h * 0.18 + dx, y - h * 0.16 + dy);
          q.lineTo(x + h * (0.75 - 0.2 * w) * s + dx, y - h * 0.5 + dy);
          q.lineTo(x + h * 0.42 + dx, y + 1.5 + dy);
          q.closePath();
        }
        return q;
      },
      e = o.u * 0.9;
    c.save();
    c.globalAlpha *= o.list.shadow[1] * 0.8;
    c.fillStyle = o.list.shadow[0];
    c.fill(p(-0.68 * e, 0.73 * e));
    c.restore();
    c.fillStyle = col;
    c.fill(p(0, 0));
  }
  // A bush: two sheets of it, all bows. x, y: where it stands. s: how large
  function bush(c, x, y, s, r, cols, o) {
    const { sheet } = kit();
    cols.forEach((col, i) => {
      const n = 5 + Math.floor(r() * 2) - i,
        w = s * (0.52 - 0.14 * i),
        h = s * (0.86 - 0.34 * i),
        X = x + (i ? (r() - 0.7) * s * 0.18 : 0),
        l = [[X - w * 0.86, y]];
      for (let j = 0; j < n; j++) {
        const a0 = Math.PI * (1 + j / n),
          a1 = Math.PI * (1 + (j + 1) / n),
          out = 1.16 + r() * 0.12;
        for (let m = j ? 1 : 0; m <= 5; m++) {
          const a = lerp(a0, a1, m / 5),
            k = lerp(1, out, Math.sin((m / 5) * Math.PI) ** 0.7);
          l.push([X + Math.cos(a) * w * k, y - s * 0.06 + Math.sin(a) * h * 0.86 * k]);
        }
      }
      l.push([X + w * 0.86, y]);
      sheet(c, put(l), col, { ...o, lift: i ? 1.8 : 2.6, edge: 0.9, kind: 'sponge', tk: 0.8 });
    });
  }
  // The rise he sits behind, with a bush at each elbow. z: how large he is. low: so far down it goes. d: dots for a pixel
  P.ground = (c, q, z, L, low, d) => {
    if (!on()) return false;
    const { sheet } = kit(),
      list = hours(),
      r = seeded(q.spot * 97 + 41),
      u = Math.max(0.7, V.U / 840),
      o = { u, list, dpr: d },
      side = r() < 0.5 ? -1 : 1,
      col = land(L, q, 1),
      bushes = [land(L, q, 0.1), land(L, q, 0.38)];
    bush(c, side * z * 0.62, z * 0.05, Math.min(z * 0.27, V.U * 0.078) * (0.9 + r() * 0.3), r, bushes, o);
    bush(c, -side * z * 0.74, z * 0.05, Math.min(z * 0.19, V.U * 0.056), r, bushes, o);
    // one sheet, cut by hand. It runs out into the bank on both sides
    const l = [[-z * 1.24, low + 4]],
      n = 14;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * 2 - 1,
        s = Math.abs(t);
      l.push([t * z * 1.08, -z * 0.035 + z * (0.09 + (low / z) * 0.7) * Math.pow(s, 3.2) + (r() - 0.5) * z * 0.012]);
    }
    l.push([z * 1.24, low + 4]);
    sheet(c, put(l), col, { ...o, lift: 3, edge: 0.9, kind: 'roll', tk: 0.62 });
    const some = [];
    for (let i = 0; i < 7; i++) {
      const t = -0.8 + (i / 6) * 1.6 + (r() - 0.5) * 0.12;
      some.push([t * z, -z * 0.03 + z * (0.09 + (low / z) * 0.7) * Math.pow(Math.abs(t / 1.08), 3.2) + z * 0.012, V.U * (0.011 + r() * 0.012), r()]);
    }
    tufts(c, some, mix(col, tone(L, 'grass'), lerp(0.6, 0.35, far(q))), o, r);
    return true;
  };
  // A hill of one's own: four sheets, one in front of the other, each a little lower, like the lines on a map. a, b: half as wide as it is, and as high.
  P.hill = (c, q, L, { a, b }, d) => {
    if (!on()) return false;
    const { sheet } = kit(),
      list = hours(),
      r = seeded(q.spot * 31 + 7),
      u = Math.max(0.7, V.U / 840),
      o = { u, list, dpr: d },
      N = 4,
      some = [];
    for (let i = 0; i < N; i++) {
      const k = 1 - i * 0.235,
        e = (i % 2 ? -1 : 1) * a * 0.05 * i, // nobody has ever seen two of them lie straight
        p = r() * TAU,
        l = [[-a * 1.28, b * 0.06]];
      for (let j = 0; j <= 26; j++) {
        const t = Math.PI * (1.03 + (0.94 * j) / 26),
          w = 1 + 0.014 * Math.sin(t * 5 + p) + 0.012 * Math.sin(t * 11 + p * 2);
        l.push([Math.cos(t) * a * (1 + 0.045 * i) * w + e * Math.abs(Math.sin(t)), Math.sin(t) * b * k * w]);
        if (j > 3 && j < 23 && r() < 0.16) some.push([l[l.length - 1][0], l[l.length - 1][1] + 1, V.U * (0.009 + r() * 0.009), r()]);
      }
      l.push([a * 1.28, b * 0.06]);
      const col = land(L, q, 0.3 + i * 0.17);
      sheet(c, put(l), col, { ...o, lift: i ? 2.6 : 1.4, edge: 0.9, kind: 'sponge', tk: 0.8 });
      if (some.length) tufts(c, some.splice(0), mix(col, tone(L, 'grass'), 0.4), o, r);
    }
    return true;
  };

  /* ---------- a leaf on a reed ---------- */
  const SHADE = 'rgba(6,18,24,.36)',
    lit = (col, k = 0.34) => kit().edgeOf(col, '#fff2cc', k);
  function piece(c, path, col, lift, edge = 0.7) {
    c.save();
    if (lift) {
      c.translate(-0.68 * lift, 0.73 * lift);
      c.fillStyle = SHADE;
      c.fill(path);
      c.translate(0.68 * lift, -0.73 * lift);
    }
    if (edge) {
      c.translate(0.68 * edge, -0.73 * edge);
      c.fillStyle = lit(col);
      c.fill(path);
      c.translate(-0.68 * edge, 0.73 * edge);
    }
    c.fillStyle = col;
    c.fill(path);
    c.restore();
  }
  const poly = l => {
    const p = new Path2D();
    l.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    p.closePath();
    return p;
  };
  // The leaf is folded along its middle, so the lower half of it is in the shade. top: how far up the reed goes just now
  P.flag = (c, x, y, top, h, l, col, seed) => {
    if (!on()) return false;
    const calm = V.calm ? 0.3 : 1,
      sway = Math.sin(V.t * 1.7 + seed) * calm,
      flap = Math.sin(V.t * 2.9 + seed) * calm,
      t = Math.abs(l),
      s = l < 0 ? -1 : 1,
      w = Math.max(1.5, t * 0.075),
      tx = x + sway * h * 0.03,
      lift = clamp(t * 0.05, 0.9, 2.6);
    piece(c, poly([[x - w * 0.62, y], [tx - w * 0.42, top - w * 0.6], [tx + w * 0.46, top - w * 0.9], [x + w * 0.62, y]]), '#b08f56', lift, 0.5);
    if (t < 1.5) return true;
    // the two edges and the fold, from the reed to the tip
    const a = 0.12 + sway * 0.1,
      ex = tx + l * Math.cos(a),
      ey = top + t * (0.1 + Math.sin(a)) + flap * t * 0.08,
      N = 8,
      line = up => {
        const out = [];
        for (let i = 0; i <= N; i++) {
          const v = i / N,
            b = Math.sin(Math.pow(v, 0.72) * Math.PI) * (up < 0 ? 0.3 : up ? 0.25 : 0) * up;
          out.push([lerp(tx + s * w * 0.3, ex, v), lerp(top + t * 0.1, ey, v) + t * (b + 0.05 * Math.sin(v * 5 - V.t * 2.9 * calm - seed) * v)]);
        }
        return out;
      },
      up = line(-1),
      mid = line(0),
      low = line(1);
    piece(c, poly([...up, ...low.reverse()]), col, lift, 0.8);
    c.fillStyle = mix(col, '#3a2a1c', 0.24);
    c.fill(poly([...mid, ...low]));
    return true;
  };

  /* ---------- small birds ---------- */
  // b: as in giants.js. z: how large. Two sheets and a beak.
  P.bird = (c, b, z, asleep, wing) => {
    if (!on()) return false;
    const L = V.bg.light(),
      dim = v => mix(v, '#0e1f2c', 0.4 * L.night + 0.12 * L.dusk),
      col = dim('#3d5560'),
      pale = dim('#d9d2b4'),
      e = z * 0.12;
    if (wing === null) {
      const nod = asleep ? 0.22 : 0;
      piece(c, poly([[-1.2, -0.42], [-0.66, -0.78], [-0.2, -1.05], [0.1, -1.36 + nod], [0.42, -1.5 + nod], [0.74, -1.36 + nod], [0.82, -1.08 + nod], [0.66, -0.6], [0.36, -0.14], [-0.2, -0.08], [-0.6, -0.26]].map(q => [q[0] * z, q[1] * z])), col, e, 0.5);
      c.fillStyle = pale;
      c.fill(poly([[0.1, -0.86], [0.62, -0.9], [0.52, -0.44], [0.24, -0.16], [-0.14, -0.2]].map(q => [q[0] * z, q[1] * z])));
      c.fillStyle = dim('#e08a3a');
      c.fill(poly([[0.78, -1.26 + nod], [1.2, -1.08 + nod], [0.8, -1 + nod]].map(q => [q[0] * z, q[1] * z])));
    } else {
      piece(c, poly([[-1.05, -0.16], [-0.4, -0.3], [0.3, -0.36], [0.72, -0.2], [0.96, -0.02], [0.4, 0.26], [-0.3, 0.2]].map(q => [q[0] * z, q[1] * z])), col, e, 0.5);
      // one wing on each side of him
      for (const [s, v] of [[-0.55, 0.8], [0.45, 1]])
        piece(c, poly([[-0.34, 0], [0.32, 0], [s + 0.36, -wing * v * 0.9], [s, -wing * v * 1.15], [s - 0.3, -wing * v * 0.75]].map(q => [q[0] * z, q[1] * z])), mix(col, pale, 0.18), 0, 0.5);
    }
    return true;
  };

  /* ---------- his mouth, and what comes out of it ---------- */
  // His own space: (0, 0) is the ground under him, one unit is so many pixels across, and so many up and down (he is breathing).
  const space = (q, [kx, ky]) => {
    const A = cast(q.id),
      u = (q.size * fitOf(A)) / 100;
    return { A, x: q.x + q.dx, y: q.base - q.hop + q.hide * q.size * ky, ux: u * kx, uy: u * ky };
  };
  P.mouth = (q, swell) => {
    if (!cast(q.id)) return null;
    const { A, x, y, ux, uy } = space(q, swell),
      H = A.heads[TE.paperToads.level(three(q.P || { open: 0 }).open)],
      l = H.rim ? [...H.rim, ...H.roof] : (A.mouth && A.mouth.corners) || [[0, -40]],
      m = i => (Math.min(...l.map(p => p[i])) + Math.max(...l.map(p => p[i]))) / 2;
    return { x: x + m(0) * ux, y: y + m(1) * uy };
  };
  // It comes up from behind his lower lip, or hangs down from behind the upper one, if the fly is lower than that.
  P.tongue = (c, q, g, swell) => {
    if (!cast(q.id)) return false;
    const { A, x, y, ux, uy } = space(q, swell),
      H = A.heads[TE.paperToads.level(three(q.P || { open: 1 }).open)];
    if (!H.rim) return true; // his mouth is not open yet, so there is nothing to be seen
    const { k } = g,
      ex = (g.x - x) / ux,
      ey = (g.y - y) / uy,
      rx = A.mouth.root[0],
      half = (H.rim[H.rim.length - 1][0] - H.rim[0][0]) / 2,
      low = Math.max(...H.rim.map(p => p[1])),
      high = Math.min(...H.roof.map(p => p[1])),
      over = ey > H.rim[0][1],
      w = Math.min(half * 0.22, 11),
      a = over ? [rx, high - 4] : [rx, low + 5],
      b = over ? [rx + ex * 0.04, low - 2] : [rx + clamp(ex, -90, 90) * 0.05, lerp(high, low, 0.35)],
      tx = lerp(b[0], ex, k),
      ty = lerp(b[1], ey, k),
      d = Math.hypot(tx - b[0], ty - b[1]),
      bow = g.on ? Math.sin(g.t * 34) * 0.05 * Math.exp(-(g.t - 0.34) * 7) : 0,
      air = TE.light.haze || '#7da495',
      much = lerp(0.1, 0.22, far(q)),
      ink = { ...V.PINK, mid: mix(V.PINK.mid, air, much), edge: mix(V.PINK.edge, air, much) },
      s = c.getTransform(),
      big = 2000;
    c.save();
    c.transform(ux, 0, 0, uy, x, y);
    {
      const lip = over ? H.roof : H.rim,
        end = over ? big : -big;
      c.beginPath();
      lip.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      c.lineTo(big, lip[lip.length - 1][1]);
      c.lineTo(big, end);
      c.lineTo(-big, end);
      c.lineTo(-big, lip[0][1]);
      c.closePath();
      c.clip();
    }
    // strip() measures in pixels
    c.scale(1 / ux, 1 / uy);
    const line = [
      [a[0] * ux, a[1] * uy, over ? 1 : 1.9],
      [b[0] * ux, b[1] * uy, 1.35],
      [(b[0] + (tx - b[0]) * 0.15 - (ty - b[1]) * (bow + g.bend * 0.3)) * ux, (b[1] - (over ? -0.3 : 0.42) * d) * uy, tx * ux, ty * uy]
    ];
    TE.tongue.strip(c, line, w * ux, ink);
    if (over) {
      // where it comes from it is dark, in two steps, like everything here
      for (const [to, k] of [[0.66, 0.4], [0.36, 0.82]]) {
        c.beginPath();
        c.rect(-big, -big, 2 * big, big + lerp(a[1], b[1], to) * uy);
        c.clip();
        TE.tongue.strip(c, line, w * ux, { ...ink, mid: mix(ink.mid, '#2e0c1c', k), edge: mix(ink.edge, '#2e0c1c', k) });
      }
    }
    c.restore();
    c.setTransform(s);
    if (g.on) for (const f of g.on) TE.flies.drawFly(c, f.id, x + tx * ux + f.dx * k, y + ty * uy + f.dy * k, f.size * (0.55 + 0.45 * Math.min(1, k * 1.6)), V.t + f.seed, f.rot, 0.1);
    return true;
  };

  /* ---------- the sign ---------- */
  // (0, 0): the middle of its lower edge. Gold for whoever is about to be royal in size, and cream for what one of them can do.
  P.sign = (c, w, h, z, gold) => {
    if (!on()) return false;
    const l = -w / 2,
      r = w / 2,
      p = poly([[l + z * 0.12, -h + z * 0.06], [l + w * 0.44, -h - z * 0.03], [r - z * 0.05, -h + z * 0.1], [r + z * 0.04, -h * 0.45], [r - z * 0.12, -z * 0.02], [z * 0.42, 0], [z * 0.1, z * 0.62], [-z * 0.4, -z * 0.02], [l + z * 0.03, z * 0.04], [l - z * 0.04, -h * 0.55]]),
      col = gold ? '#efb137' : '#efdfae';
    piece(c, p, col, z * 0.17, 0.9);
    return true;
  };
  P.INK = ['#6b4708', '#14313a']; // how many of them there are, and what they want

  /* ---------- how they become one ---------- */
  const wet = (i, k = 0.1) => mix(V.bg.light().water[i], '#e8f6e8', k);
  // Rings on the water. r: how large, k: how old, 0 to 1
  P.rings = (c, x, y, list) => {
    if (!on()) return false;
    list.forEach(([r, k], i) => TE.paperFx.ring(c, x, y, r, k, i));
    return true;
  };
  P.crowns = (c, s, y) => {
    if (!on()) return false;
    for (const q of s.crowns) {
      const p = (s.t - q.t) / 0.55;
      if (p < 1) TE.paperFx.crown(c, s.x, y, q.r * 2.1, p);
    }
    return true;
  };
  // The water comes up in one piece, and there is something under it: three sheets, the lightest at the back. path(k, dx, dy): giants.js knows its shape
  P.dome = (c, x, y, r, h, eyes, off) => {
    if (!on()) return false;
    if (off >= 0.98) return true;
    const { sheet } = kit(),
      list = hours(),
      o = { u: Math.max(0.7, V.U / 840), list, dpr: V.dpr, edge: 1, lift: 3, kind: 'roll', tk: 0.6 };
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.2,
        up = h * (1 - i * 0.3),
        e = i ? 0 : eyes,
        l = [];
      for (let j = 0; j <= 30; j++) {
        const t = (j / 30) * 2 - 1,
          s = 1 - Math.pow(Math.abs(t), 2.6),
          two = Math.exp(-Math.pow((Math.abs(t) - 0.42) / 0.16, 2));
        l.push([t * r * k, -(up * s + e * two) + Math.sin(j * 2.1 + i * 2) * h * 0.012 * s]);
      }
      for (let j = 0; j <= 12; j++) l.push([Math.cos((j / 12) * Math.PI) * r * k, Math.sin((j / 12) * Math.PI) * r * 0.13 * k]);
      sheet(c, put(l, x, y), wet(i, 0.16 - 0.05 * i), o);
    }
    return true;
  };
  // What still runs down him: drops, all cut alike. a: how many are left, 0 to 1
  P.drips = (c, list, z, a) => {
    if (!on()) return false;
    const p = new Path2D();
    list.forEach(([x, y, l], i) => {
      const w = z * (0.008 + (i % 3) * 0.003) * a;
      if (w < 0.5) return;
      p.moveTo(x, y);
      p.quadraticCurveTo(x + w * 1.5, y + l * 0.8, x, y + l);
      p.quadraticCurveTo(x - w * 1.5, y + l * 0.8, x, y);
      p.closePath();
    });
    piece(c, p, wet(0, 0.3), 1.2, 0.5);
    return true;
  };
  P.wet = i => (on() ? wet(i, 0.12) : null);
})(typeof window !== 'undefined' ? window : globalThis);
