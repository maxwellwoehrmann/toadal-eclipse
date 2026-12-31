/* Toadal Eclipse: a cape.
   Two people of a certain name wear one (names.js), whoever they are in this life, so there is one cut for everybody you can be: the fourteen, and the
   common toad, whom one can only be as a rare. It hangs behind him and shows wherever he does not cover it, its collar stands up beside his head, and
   something small holds it. Two are cut differently: the one who is seen from the side has it over his back, and so has the one who lies flat in the water.
   There are two cloths (CLOTH): a dark one, held by a moon with a piece missing, and a wizard's, with stars on it, held by a star.
   Nothing of it is on a sheet. It is cut while the game runs, with the scissors of paper-nest.js, so it is always as sharp as he is.
     paper(c, h, layer, frame, wide, dy, cloth)   one layer of it: 'back' (behind him), 'front' (collar and moon) or 'over' (on his back). h: { id, px, u, z } as in
                                       paper-toads.js, where it is laid down. frame: rest, up (he has been pushed about) or hung (nothing under his feet)
     has(id, layer)                    whether there is such a layer for that one
     brush(c, layer, id, x, y, size, cloth)   the same, painted by hand, for whoever is not cut out of paper
     broader(id)                       how much more room he needs in it */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  // deep: where a fold goes in, fold: and where it comes out, rim: the side that is turned to the light, inside: of the collar, clasp: what holds it
  const CLOTH = {
      dark: { ink: '#262b41', deep: '#1c2033', fold: '#333a56', rim: '#3d4565', inside: '#54243a', clasp: '#e9e2c8', line: '#454c6c' },
      wizard: { ink: '#513f8c', deep: '#3e2f70', fold: '#5f4d9b', rim: '#7261ac', inside: '#23727f', clasp: '#f3e6b0', line: '#8d78cc', stars: '#f3e6b0' }
    },
    clothOf = k => CLOTH[k] || CLOTH.dark;

  // In the units of whoever wears it. chin: how low his jaw comes, shut. neck: half as wide as his throat is there. tip: of the collar. side: from the
  // shoulder down to the hem, on the right, and the left is the same.
  const CUT = {
    you: { chin: -43, neck: 56, tip: [86, -126], side: [[78, -94], [111, -62], [131, -22], [139, 5]] },
    common: { chin: -44, neck: 46, tip: [68, -108], side: [[62, -84], [97, -58], [111, -24], [118, 5]] },
    peeper: { chin: -64, neck: 38, tip: [60, -114], side: [[50, -78], [86, -52], [101, -20], [108, 5]] },
    redeye: { chin: -64, neck: 26, tip: [64, -104], side: [[44, -72], [80, -56], [97, -22], [104, 5]] },
    bullfrog: { chin: -40, neck: 48, tip: [68, -112], side: [[58, -82], [103, -60], [120, -26], [128, 5]] },
    dart: { chin: -51, neck: 33, tip: [54, -108], side: [[44, -80], [80, -57], [96, -22], [103, 5]] },
    wood: { chin: -62, neck: 36, tip: [60, -108], side: [[40, -76], [70, -58], [84, -24], [91, 5]] },
    cane: { chin: -50, neck: 54, tip: [78, -122], side: [[70, -98], [102, -72], [120, -28], [128, 5]] },
    spadefoot: { chin: -52, neck: 48, tip: [74, -114], side: [[64, -92], [92, -60], [103, -24], [109, 5]] },
    glass: { chin: -53, neck: 30, tip: [66, -102], side: [[38, -60], [76, -46], [95, -20], [102, 5]] },
    flying: { chin: -78, neck: 20, tip: [72, -122], side: [[32, -80], [68, -62], [96, -26], [107, 5]] },
    goliath: { chin: -40, neck: 60, tip: [86, -100], side: [[76, -86], [114, -60], [134, -24], [142, 5]] },
    clawed: { chin: -24, neck: 44, tip: [68, -72], side: [[48, -46], [74, -32], [89, -10], [95, 7]] },
    surinam: { flat: true },
    purple: { aside: true }
  };
  const kind = id => (TE.toads.LOOKS[id] && TE.toads.LOOKS[id].base) || id,
    of = id => CUT[kind(id)] || CUT.you;
  const has = (id, layer) => {
    const Q = of(id);
    return (layer === 'over') === !!(Q.flat || Q.aside);
  };

  /* ---------- the cut ---------- */
  // Hanging, it is narrower and longer. When he is pushed about it flies up at the sides.
  function sides(Q, frame) {
    const s = Q.side.map(p => p.slice()),
      [a, b, c, d] = s;
    if (frame === 'hung') {
      b[0] = a[0] + (b[0] - a[0]) * 0.55;
      c[0] = b[0] + 5;
      d[0] = b[0] - 3;
      c[1] += 8;
      d[1] = 40;
    } else if (frame === 'up') {
      b[0] += 3;
      c[0] += 9;
      c[1] -= 7;
      d[0] += 14;
      d[1] -= 13;
    }
    return [s, s.map(([x, y]) => [-x, y])];
  }
  // The hem, from one corner to the other, in waves.
  function hem(from, to, n, deep) {
    return Array.from({ length: n - 1 }, (_, i) => {
      const t = (i + 1) / n;
      return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t + (i % 2 ? deep : -deep)];
    });
  }
  // What is printed on the wizard's: stars, and here and there a moon. They end where the cloth ends.
  const star = (x, y, z, turn = 0) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + turn,
        k = z * (i % 2 ? 0.46 : 1);
      return [x + Math.sin(a) * k, y - Math.cos(a) * k, 1];
    });
  const crescent = (x, y, z) => {
    const arc = (cx, k, from, to, n) =>
      Array.from({ length: n }, (_, i) => {
        const a = from + ((to - from) * i) / (n - 1);
        return [cx + Math.cos(a) * k, Math.sin(a) * k];
      });
    return [...arc(0, z, 0.87, Math.PI * 2 - 0.87, 11), ...arc(z * 0.45, z * 0.79, Math.PI * 2 - 1.32, 1.32, 9).slice(1, -1)].map(([a, b]) => [x + a * 0.9 + b * 0.44, y - a * 0.44 + b * 0.9]);
  };
  function printed(h, K, list) {
    list.forEach(([x, y, z, what = 'star'], i) => {
      if (what === 'moon') h.flat(crescent(x, y, z), K.stars, { cut: 0.1, tk: 0.2 });
      else if (what === 'dot') h.dab(x, y, z, z, 0, K.stars, { n: 7, lift: 0, edge: 0, tk: 0.2 });
      else h.flat(star(x, y, z, ((i * 37) % 50) / 50 - 0.5), K.stars, { cut: 0.15, tk: 0.2 });
    });
  }
  // Down both sides, where it can be seen, and along the hem for whoever has thin legs.
  function sky(r, l, low) {
    const list = [];
    for (const [s, d] of [[r, 1], [l, -1]]) {
      const at = (i, t, inn, up) => [s[i][0] + (s[i + 1][0] - s[i][0]) * t - d * inn, s[i][1] + (s[i + 1][1] - s[i][1]) * t + up];
      list.push([...at(0, 0.72, 3, 9), 4.4], [...at(1, 0.28, 11, 4), 2, 'dot'], [...at(1, 0.72, 9, 0), 6.6, d > 0 ? 'star' : 'moon'], [...at(2, 0.25, 21, 3), 2, 'dot'], [...at(2, 0.62, 11, 0), 5.4, d > 0 ? 'moon' : 'star'], [...at(2, 0.3, 36, 0), 4.2]);
    }
    const w = Math.max(22, low[0][0] - 44),
      n = Math.max(2, Math.min(7, Math.round(w / 13))); // when he hangs there is only room for a few
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * 2 * w;
      list.push([x, low[0][1] - (i % 2 ? 26 : 13), i % 2 ? 5 : 5.8, i === 2 ? 'moon' : 'star'], [x + w / (n - 1), low[0][1] - (i % 2 ? 11 : 33), 2, 'dot']);
    }
    return list;
  }
  function back(h, Q, frame, K) {
    const [r, l] = sides(Q, frame),
      top = r[0][1],
      low = [r[3], l[3]],
      line = [...r, ...hem(low[0], low[1], 11, frame === 'up' ? 4 : 2.6), ...l.slice().reverse()],
      q = h.piece(line, K.ink, { lift: 3, tex: 'brush', tk: 0.5, edge: 0.9 });
    // It falls in folds, and they all begin at his neck.
    h.on(q, () => {
      const N = 11,
        at = i => {
          const t = i / N;
          return [low[0][0] + (low[1][0] - low[0][0]) * t, low[0][1] + (low[1][1] - low[0][1]) * t + 14];
        };
      for (let i = 0; i < N; i += 2) {
        const a = at(i - 0.1),
          b = at(i + 0.86),
          x = (a[0] + b[0]) / 2;
        h.flat([[x * 0.42, top + 8], [x * 0.42 - Math.sign(x || 1) * 3, top + 8], b, a], i % 4 ? K.fold : K.deep, { cut: 0.4, tk: 0.3 });
      }
      for (const [s, d] of [[r, 1], [l, -1]]) h.flat([[s[0][0] - d * 6, s[0][1]], [s[1][0] - d * 9, s[1][1] + 7], [s[2][0] - d * 9, s[2][1] + 2], [s[3][0] - d * 8, s[3][1] + 9], [s[3][0] + d * 9, s[3][1] + 9], [s[2][0] + d * 9, s[2][1]], [s[1][0] + d * 9, s[1][1] - 9]], d > 0 ? K.rim : K.fold, { cut: 0.4, tk: 0.3 });
      if (K.stars) printed(h, K, sky(r, l, low));
    });
  }
  // What holds it.
  function clasp(h, K, x, y, z = 6) {
    if (K.stars) return h.piece(star(x, y + 0.6, z * 1.5), K.clasp, { lift: 1.4, edge: 0.6, tex: 'chalk', cut: 0.2 });
    h.dab(x, y, z, z, 0, K.clasp, { n: 12, lift: 1.4, edge: 0.6, tex: 'chalk' });
    h.dab(x + z * 0.36, y - z * 0.24, z * 0.72, z * 0.72, 0, K.ink, { n: 11 });
  }
  function front(h, Q, K) {
    const { chin, neck, tip } = Q,
      deep = chin + 9;
    for (const d of [-1, 1]) {
      const [sx, sy] = Q.side[0],
        p = (x, y, k) => (k ? [d * x, y, 1] : [d * x, y]),
        w = h.piece([p(0, deep - 2), p(neck * 0.6, chin - 1), p(neck * 0.95, chin - 18), p(tip[0] - 13, tip[1] + 16), p(tip[0], tip[1], 1), p(tip[0] + 3, tip[1] + 22), p(sx + 5, sy + 8), p(neck * 0.9, chin + 5), p(3, deep + 5)], K.ink, { v: d > 0 ? 0.3 : 0.1, lift: 2.4, edge: 0.9, tk: 0.5 });
      // one sees into it a little
      h.on(w, () => h.flat([p(0, deep - 9), p(neck * 0.7, chin - 5), p(neck, chin - 14), p(tip[0] - 5, tip[1] + 9), p(tip[0] - 24, tip[1] - 6), p(0, chin - 30)], K.inside, { v: d > 0 ? 0.2 : -0.1, cut: 0.4 }));
    }
    clasp(h, K, 0, deep + 2);
  }
  // He is seen from the side, and it lies on his back from the nape down to the ground.
  function aside(h, Q, K) {
    const q = h.piece([[8, -106], [30, -114], [62, -111], [92, -100], [113, -80], [124, -48], [127, -8, 1], [116, -14], [104, -5], [92, -15], [79, -6], [67, -19], [55, -13], [46, -28], [36, -40], [27, -53], [14, -60], [2, -66]], K.ink, { lift: 3, edge: 0.9, tk: 0.5 });
    h.on(q, () => {
      const N = [[127, 6], [110, 6], [92, 2], [74, -2], [56, -10], [42, -28], [26, -48]];
      for (let i = 0; i < 6; i += 2) h.flat([[22 + i * -2, -100], [20 + i * -2, -96], N[i + 1], N[i]], i === 2 ? K.deep : K.fold, { cut: 0.4, tk: 0.3 });
      h.flat([[24, -120], [62, -106], [96, -92], [112, -66], [116, -30], [118, 6], [140, 6], [140, -120]], K.rim, { cut: 0.4, tk: 0.3 });
      if (K.stars) printed(h, K, [[52, -94, 6.4], [79, -84, 6.2, 'moon'], [100, -62, 6.8], [66, -66, 2.2, 'dot'], [60, -48, 6], [84, -48, 2.2, 'dot'], [82, -26, 6.4], [112, -34, 5.6, 'moon'], [104, -17, 2.2, 'dot'], [96, -82, 2.2, 'dot'], [41, -72, 4.4]]);
    });
    const w = h.piece([[-16, -60], [4, -52], [27, -55], [35, -76], [38, -104], [40, -128, 1], [24, -118], [14, -104], [16, -84], [4, -70]], K.ink, { v: 0.3, lift: 2.4, edge: 0.9, tk: 0.5 });
    h.on(w, () => h.flat([[-20, -70], [6, -65], [22, -74], [27, -98], [35, -122], [30, -136], [0, -120]], K.inside, { v: 0.1, cut: 0.4 }));
    clasp(h, K, 3, -55);
  }
  // And she is seen from above: it covers all of her back, and hangs over the end of her.
  function flat(h, Q, K) {
    const q = h.piece([[-46, -22], [-24, -27], [0, -28], [24, -27], [46, -22], [57, -40], [63, -60], [62, -78], [50, -85], [36, -92], [18, -92], [2, -97], [-14, -93], [-34, -93], [-48, -86], [-62, -78], [-63, -60], [-57, -40]], K.ink, { lift: 3, edge: 0.9, tk: 0.5 });
    h.on(q, () => {
      for (const [x, col] of [[-44, K.fold], [-20, K.deep], [6, K.fold], [30, K.deep], [58, K.rim]]) h.flat([[x * 0.4 - 2, -24], [x * 0.4 + 2, -24], [x * 1.05 + 9, -104], [x * 1.05 - 6, -104]], col, { cut: 0.4, tk: 0.3 });
      if (K.stars) printed(h, K, [[-42, -70, 6.4], [-22, -80, 6, 'moon'], [0, -66, 7], [22, -82, 5.6], [42, -70, 6.2, 'moon'], [-28, -56, 4.6], [28, -56, 5], [50, -52, 4], [-52, -50, 4], [-10, -84, 2, 'dot'], [12, -52, 2, 'dot'], [-14, -50, 2, 'dot'], [34, -78, 2, 'dot'], [-34, -84, 2, 'dot']]);
    });
    for (const d of [-1, 1]) {
      const p = (x, y, k) => (k ? [d * x, y, 1] : [d * x, y]),
        w = h.piece([p(-2, -25), p(22, -24), p(45, -15), p(56, -26), p(63, -46, 1), p(48, -40), p(24, -39), p(-2, -37)], K.ink, { v: d > 0 ? 0.3 : 0.1, lift: 2.2, edge: 0.9, tk: 0.5 });
      h.on(w, () => h.flat([p(-4, -22), p(20, -27.5), p(43, -24), p(54, -32), p(66, -50), p(70, -10), p(0, -10)], K.inside, { v: d > 0 ? 0.2 : -0.1, cut: 0.4 }));
    }
  }

  /* ---------- on somebody who is cut out of paper ---------- */
  function room(Q, layer, frame) {
    if (Q.flat) return [-72, -100, 72, -12];
    if (Q.aside) return [-22, -136, 134, 4];
    if (layer === 'front') return [-Q.tip[0] - 14, Q.tip[1] - 8, Q.tip[0] + 14, Q.chin + 26];
    const [r] = sides(Q, frame),
      w = Math.max(...r.map(p => p[0])) + 12;
    return [-w, r[0][1] - 12, w, r[3][1] + 14];
  }
  // The scissors take a few hundredths of a second, and he has another size in every frame while he grows. So it is cut in a few sizes only, and what is
  // needed is made out of the next larger one, which takes no time and is just as sharp.
  const SIZES = [160, 240, 360, 540, 800],
    sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) });
  const masters = TE.lost.keep(new Map());
  function master(id, px, layer, frame, cloth) {
    const k = kind(id),
      key = [k, layer, frame, px, cloth].join(' ');
    let s = masters.get(key);
    if (s) return s;
    if (masters.size > 11) masters.delete(masters.keys().next().value);
    const { Hand } = TE.paperNest.scissors,
      Q = of(id),
      u = px / 100,
      b = room(Q, layer, frame).map((v, i) => (i < 2 ? Math.floor(v * u) : Math.ceil(v * u))),
      cv = sheet(b[2] - b[0], b[3] - b[1]),
      c = cv.getContext('2d');
    c.translate(-b[0], -b[1]);
    const h = new Hand(c, px, 29).at(0, 0, u, 0);
    const K = clothOf(cloth);
    if (layer === 'over') (Q.flat ? flat : aside)(h, Q, K);
    else if (layer === 'back') back(h, Q, frame, K);
    else front(h, Q, K);
    masters.set(key, (s = { cv, x: b[0], y: b[1] }));
    return s;
  }
  function cut(id, px, layer, frame, cloth) {
    const key = ['cape', cloth, kind(id), layer, frame, px.toFixed(2)].join(' '),
      pile = TE.sheets.pile,
      old = pile.get(key);
    if (old) return old;
    const step = SIZES.find(v => v >= px * 0.995) || SIZES[SIZES.length - 1],
      m = master(id, step, layer, frame, cloth),
      z = px / step,
      x = Math.floor(m.x * z),
      y = Math.floor(m.y * z),
      cv = sheet(Math.ceil((m.x + m.cv.width) * z) - x, Math.ceil((m.y + m.cv.height) * z) - y),
      c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(m.cv, m.x * z - x, m.y * z - y, m.cv.width * z, m.cv.height * z);
    return pile.put(key, { key, cv, x, y, of: 'cape' });
  }
  // The first time he is pushed about it has been cut already.
  let soon = 0;
  function ready(id, px, cloth) {
    const step = SIZES.find(v => v >= px * 0.995) || SIZES[SIZES.length - 1];
    if (soon || !of(id).side || masters.has([kind(id), 'back', 'up', step, cloth].join(' '))) return;
    soon = setTimeout(() => ((soon = 0), master(id, step, 'back', 'up', cloth)), 400);
  }
  function paper(c, h, layer, frame = 'rest', wide, dy = 0, cloth = 'dark') {
    if (!TE.paperNest || !TE.paperNest.scissors || !has(h.id, layer)) return;
    let s = cut(h.id, h.px, layer, layer === 'back' ? frame : 'rest', cloth);
    if (wide) s = wide(s);
    if (layer === 'back' && frame === 'rest') ready(h.id, h.px, cloth);
    c.drawImage(h.z ? TE.light.lit(s.key, s.cv, h.z, 1, 1, { paper: 1 }) : s.cv, s.x, s.y + Math.round(dy * h.u));
  }

  /* ---------- on somebody who is painted ---------- */
  // They all have the same shoulders, more or less. One is broad, one thin, and one has nothing but shoulders.
  const BROAD = { goliath: 1.22, purple: 1.16, bullfrog: 1.12, cane: 1.06, spadefoot: 1.02, surinam: 0.96 };
  function brush(c, layer, id, x, y, size, cloth) {
    const K = clothOf(cloth),
      k = BROAD[kind(id)] || 1,
      low = kind(id) === 'surinam' ? 6 : 4,
      path = (pts, fill) => {
        c.beginPath();
        c.moveTo(...pts[0]);
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i];
          if (p.length === 4) c.quadraticCurveTo(...p);
          else c.lineTo(...p);
        }
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      };
    c.save();
    c.translate(x, y);
    c.scale((size / 100) * k, size / 100);
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = '#12151f';
    if (layer === 'back') {
      for (const d of [-1, 1]) {
        path([[d * 16, -40], [d * 48, -58, d * 66, -88], [d * 84, -66, d * 80, -34]], K.inside);
        c.stroke();
      }
      path([[-46, -58], [-80, -44, -88, low], [-76, low - 6, -64, low + 2], [-50, low - 5, -36, low + 2], [-18, low - 5, 0, low + 2], [18, low - 5, 36, low + 2], [50, low - 5, 64, low + 2], [76, low - 6, 88, low], [80, -44, 46, -58]], K.ink);
      c.stroke();
      c.strokeStyle = K.line;
      c.beginPath();
      for (const d of [-1, 1]) {
        c.moveTo(d * 60, -40);
        c.quadraticCurveTo(d * 74, -22, d * 77, -6);
      }
      c.stroke();
      if (K.stars) for (const [a, b, z] of [[66, -26, 7], [-68, -20, 7], [79, -9, 4], [-60, -40, 4], [36, -10, 6], [-30, -14, 6], [4, -9, 4]]) path(star(a, b, z, a).map(p => p.slice(0, 2)), K.stars);
    } else if (kind(id) !== 'surinam') {
      const y0 = kind(id) === 'purple' ? -42 : -30;
      c.scale(1 / k, 1);
      if (K.stars) {
        path(star(0, y0, 10).map(p => p.slice(0, 2)), K.clasp);
        c.stroke();
        path(star(0, y0, 10).map(p => p.slice(0, 2)), K.clasp);
        return void c.restore();
      }
      c.beginPath();
      c.arc(0, y0, 7, 0, 7);
      c.fillStyle = K.clasp;
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(2.4, y0 - 1.6, 4.4, 0, 7);
      c.fillStyle = K.ink;
      c.fill();
    }
    c.restore();
  }
  // How much wider somebody is with it than without: a picture of him has to have room for its corners.
  function broader(id) {
    const A = TE.toads.cutOut(id) && TE.sheetTable.casts[kind(id)],
      Q = of(id);
    return !A ? 1.14 : Q.side ? Math.max(1, (Q.side[3][0] + 5) / A.half) : 1;
  }
  TE.cape = { CUT, CLOTH, has, paper, brush, broader };
})(typeof window !== 'undefined' ? window : globalThis);
