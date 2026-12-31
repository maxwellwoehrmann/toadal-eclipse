/* Toadal Eclipse: between two lives, out of paper. lives.js asks here first, and as long as there is no sheet for it everything is painted there.
   Everything clear is tracing paper. The light goes because sheets of black paper are laid over the pond, each with a hole in it that closes round
   you, and when it comes back the holes open again, round the egg. What shines is one to four flat sheets, never a glow.

   Whoever is in the egg turns over all the time, and so does the tadpole when it swims round the leaf, but the lamp stays where it is. So their
   pieces lie bare on the sheet, grey, without an edge and without a shadow: here each is dipped in the colour of the body you are going to have, and
   edge and shadow are laid under it as it lies just then. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    S = TE.sheets,
    P = (TE.paperLives = {}),
    TAU = Math.PI * 2,
    { mix } = TE.draw,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => soft(clamp((t - a) / (b - a))),
    spring = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
    light = () => TE.sheetTable.data.light,
    canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) }),
    // the same number for the same place, always
    chance = i => {
      const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
      return v - Math.floor(v);
    };
  // Out of paper, as soon as the sheet is there.
  Object.defineProperty(P, 'on', { get: () => !!S && S.any && S.has('egg.front') });
  const NEED = ['lives', 'light-morning'],
    fetch = () => NEED.forEach(n => S.want(n));
  if (S) S.first(save => (save && save.flags && save.flags.egg ? NEED : []));
  if (S) S.slow(...NEED);
  // Somebody is thinking about it: it is going to be dark in a moment (main.js).
  P.soon = () => S && S.any && NEED.forEach(S.wake);

  /* ---------- cutting ---------- */
  // Where the light does not fall, and where it does: a dark copy goes to the lower left, a pale one to the upper right. In pixels.
  const thick = () => Math.max(0.6, V.U / 840);
  function trace(c, pts, dx = 0, dy = 0) {
    c.moveTo(pts[0][0] + dx, pts[0][1] + dy);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] + dx, pts[i][1] + dy);
    c.closePath();
  }
  // One piece of paper by its outline, where it lies on the screen. lift: how high up. sheer: one can see through it
  function piece(c, pts, col, lift = 1.6, sheer = 1, shade = 0.36) {
    const k = thick(),
      a = c.globalAlpha,
      put = (d, colour, how) => {
        c.globalAlpha = a * how;
        c.fillStyle = colour;
        c.beginPath();
        trace(c, pts, d * 0.68 * k, -d * 0.73 * k);
        c.fill();
      };
    if (lift) put(-lift, '#061a20', shade);
    if (sheer === 1) put(0.75, mix(col, '#fff6dc', 0.42), 1);
    put(0, col, sheer);
    c.globalAlpha = a;
  }
  // More points on a line of few, so that it bends instead of breaking: [x, y, half as wide]
  function bend(line, n = 3) {
    const out = [],
      at = i => line[clamp(i, 0, line.length - 1)];
    for (let i = 0; i < line.length - 1; i++)
      for (let j = 0; j < n; j++) {
        const t = j / n,
          [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        out.push([0, 1, 2].map(v => b[v] + 0.5 * t * (d[v] - a[v] + t * (2 * a[v] - 5 * b[v] + 4 * d[v] - e[v] + t * (3 * (b[v] - d[v]) + e[v] - a[v])))));
      }
    return out.concat([line[line.length - 1]]);
  }
  // A strip along a line: pts [x, y, half as wide as it is there]. Its two ends are cut straight, or run out to nothing.
  function strip(pts) {
    const l = [],
      r = [];
    pts.forEach(([x, y, w], i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = ((b[1] - a[1]) / d) * w,
        ny = (-(b[0] - a[0]) / d) * w;
      l.push([x + nx, y + ny]);
      r.push([x - nx, y - ny]);
    });
    return l.concat(r.reverse());
  }
  // An outline cut round a middle in n bites. Another seed, another pair of scissors.
  function round(n, seed, much = 0.05) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + (chance(seed * 31 + i) - 0.5) * 0.5) / n) * TAU,
        k = 1 + (chance(seed * 17 + i * 3) - 0.5) * 2 * much;
      list.push([Math.cos(a) * k, Math.sin(a) * k]);
    }
    return list;
  }
  const bites = new Map(),
    about = (n, seed, much) => {
      const key = n + ',' + seed + ',' + much;
      if (!bites.has(key)) bites.set(key, round(n, seed, much));
      return bites.get(key);
    };

  /* ---------- the colours of a body ---------- */
  // skin, what is darker on it, what is paler, and what is round the black of its eyes; nothing, if they are black altogether
  const PAPERS = {
    you: ['#86a03d', '#5c7830', '#c3c673', '#efb137'],
    peeper: ['#bb8c5d', '#7f5839', '#dfc197', '#d9a94a'],
    redeye: ['#4b9a45', '#2f6e38', '#a3c56c', '#b8352a'],
    bullfrog: ['#6b8b39', '#47622b', '#adbc66', '#d9a93e'],
    dart: ['#3f78b5', '#274f86', '#8cb7d8', ''],
    surinam: ['#8a705a', '#5f4b3d', '#b39b86', ''],
    wood: ['#ad8257', '#765336', '#d6b287', '#d3a244'],
    cane: ['#96835c', '#675739', '#c4b185', '#d0a03f'],
    spadefoot: ['#a59e52', '#6d6836', '#d0ca8a', '#e2bf45'],
    glass: ['#a5c96d', '#74a04d', '#dbe9ae', '#e9cf62'],
    flying: ['#3f9a55', '#2a6c43', '#8ac27a', '#e5d26c'],
    purple: ['#6f5c78', '#493c52', '#9a87a2', ''],
    goliath: ['#777a42', '#4d532d', '#a5a667', '#cfa03f'],
    clawed: ['#9ca38b', '#6b735e', '#cbcfb6', '#dcbd5c']
  };
  const paperOf = (id, name) => TE.paperKin.cloth(name, PAPERS[id] || PAPERS.you); // name: if it is one of the rare ones
  // The bare paper is a sixth darker than white. px: dots for 100 units
  const lifted = new Map();
  function dip(id, px, frame, col) {
    const s = S.cut(id, px, frame, 100);
    if (!s) return null;
    const key = s.key + col,
      old = S.pile.get(key);
    if (old) return old;
    let up = lifted.get(col);
    if (!up) lifted.set(col, (up = '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(col.slice(i, i + 2), 16) * 1.19)).toString(16).padStart(2, '0')).join('')));
    return S.pile.put(key, { key, cv: S.tint(s.cv, up), x: s.x, y: s.y, of: s.of });
  }
  function shape(id, px, frame, col) {
    const s = S.cut(id, px, frame, 100);
    if (!s) return null;
    const key = s.key + 'flat' + col,
      old = S.pile.get(key);
    return old || S.pile.put(key, { key, cv: S.shape(s.cv, col), x: s.x, y: s.y, of: s.of });
  }
  /* Somebody made of such pieces, who has turned: { c, x, y, a: how far round, k: how large, px: dots for 100 units } */
  function lay(o, id, frame, col, { lift = 1.4, x = 0, y = 0, turn = 0, k = 1, edge = 0.75 } = {}) {
    const { c } = o,
      z = (o.k * k) / V.dpr,
      cos = Math.cos(o.a),
      sin = Math.sin(o.a),
      u = (o.px / 100) * (o.k / V.dpr),
      X = o.x + (x * cos - y * sin) * u,
      Y = o.y + (x * sin + y * cos) * u,
      e = thick(),
      put = (s, d) => {
        if (!s) return;
        c.save();
        c.translate(X + d * 0.68 * e, Y - d * 0.73 * e);
        c.rotate(o.a + turn);
        c.scale(z, z);
        c.imageSmoothingQuality = 'low'; // it is as good as its own size, and this is several times as quick
        c.drawImage(s.cv, s.x, s.y);
        c.restore();
      },
      a = c.globalAlpha;
    if (lift) {
      c.globalAlpha = a * 0.34;
      put(shape(id, o.px, frame, '#061a20'), -lift);
      c.globalAlpha = a;
    }
    if (edge) put(shape(id, o.px, frame, mix(col, '#fff6dc', 0.42)), edge);
    put(col ? dip(id, o.px, frame, col) : S.cut(id, o.px, frame, 100), 0);
  }
  // a point of his on the screen
  const place = (o, x, y) => {
    const u = (o.px / 100) * (o.k / V.dpr),
      cos = Math.cos(o.a) * u,
      sin = Math.sin(o.a) * u;
    return [o.x + x * cos - y * sin, o.y + x * sin + y * cos, u];
  };
  // His tail: a soft fin one can see through, and the strip down the middle of it that does the work. bone: [x, y, half as wide] in his units
  function tail(o, bone, paper, fin, lift = 1.2) {
    const at = (list, k) =>
        list.map(([x, y, w]) => {
          const p = place(o, x, y);
          return [p[0], p[1], Math.max(0.2, w * p[2] * k)];
        }),
      core = bone.slice(0, Math.ceil(bone.length * 0.86));
    piece(o.c, strip(at(bone, fin)), paper[2], lift, 0.72, 0.26);
    piece(o.c, strip(at(core.map(([x, y, w], i) => [x, y, w * (1 - Math.pow(i / (core.length - 1), 2.2))]), 0.54)), paper[1], 0.7);
  }

  /* ---------- the evening ---------- */
  // Two ribbons, with two rows of black beads in each. a, b: from which bead to which (lives.js, lay). The end of it is cut round.
  P.string = (c, list, a, b) => {
    if (!P.on) return false;
    const half = i => list[i][2] * (0.48 + 0.07 * (chance(i * 1.7) - 0.5)),
      ribbon = (from, k, dx, dy, col) => {
        const pts = [];
        for (let i = Math.max(0, from); i < b; i++) pts.push([list[i][0] + dx * list[i][2], list[i][1] + dy * list[i][2], half(i) * k]);
        if (pts.length < 2) return;
        c.fillStyle = col;
        c.beginPath();
        trace(c, strip(pts));
        c.fill();
        const [x, y, w] = pts[pts.length - 1];
        c.beginPath();
        c.arc(x, y, w, 0, TAU);
        c.fill();
      };
    ribbon(a - 1, 1, -0.13, 0.15, 'rgba(6,26,32,.42)');
    ribbon(a - 5, 1, 0, 0, '#eef4dd');
    ribbon(a - 7, 0.84, -0.045, 0.05, '#a7cdbd');
    // a paler lane down the middle: the ribbon is two sheets, and they do not quite meet there
    ribbon(a - 9, 0.12, 0, 0, '#c9e0cd');
    c.fillStyle = '#16262a';
    c.beginPath();
    for (let i = Math.max(0, a - 7); i < b - 1; i++) {
      const [x, y, w, nx, ny] = list[i],
        side = (i % 2 ? 0.23 : -0.23) * w,
        r = w * (0.15 + 0.045 * chance(i * 3.1)),
        n = w < 9 ? 5 : 8,
        t = chance(i) * TAU;
      for (let j = 0; j < n; j++) c[j ? 'lineTo' : 'moveTo'](x + nx * side + Math.cos(t + (j / n) * TAU) * r, y + ny * side + Math.sin(t + (j / n) * TAU) * r);
      c.closePath();
    }
    c.fill();
    return true;
  };
  // It floats, all of it at once: paper does not run like water does. By whole dots, so that nothing is blurred.
  P.strings = (c, Z, W, H, a) => {
    if (!P.on) return false;
    const far = V.calm ? 0 : Math.round(Math.sin(V.t * 0.8) * 1.6 * Z.dpr) / Z.dpr,
      k = H / Z.h;
    c.globalAlpha = a;
    c.drawImage(Z.cv, far, Z.top * k, W, (Z.cv.height / Z.dpr) * k);
    c.globalAlpha = 1;
    return true;
  };
  // Sheets of black paper with a hole in each. R: how large the holes are; 0 is none, and beyond the corners the sheet is gone.
  function black(c, W, H, x, y, R, much) {
    const { rim } = light().wake,
      e = 1.3 * thick(),
      far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    R.forEach((r, i) => {
      if (r * 0.9 > far) return;
      const hole = about(19, i * 3 + 2, 0.045).map(([u, v]) => [x + u * r, y + v * r]);
      c.globalAlpha = much;
      c.fillStyle = '#04141a';
      c.beginPath();
      c.rect(-20, -20, W + 40, H + 40);
      if (r > 1) trace(c, hole);
      c.fill('evenodd');
      if (r < 3) return;
      // the cut edge, where the hole looks at the lamp
      c.globalAlpha = 0.5;
      c.fillStyle = rim;
      c.beginPath();
      trace(c, hole);
      trace(c, hole, 0.68 * e, -0.73 * e);
      c.save();
      c.clip('evenodd');
      c.beginPath();
      c.rect(-20, -20, W + 40, H + 40);
      trace(c, hole);
      c.fill('evenodd');
      c.restore();
    });
    c.globalAlpha = 1;
  }
  // The light goes. k: how much of it has gone. The last of it is on you.
  P.dark = (c, W, H, k) => {
    if (!P.on) return false;
    const q = V.hero,
      { y } = TE.toads.at(q, 'mid'),
      far = Math.hypot(Math.max(q.x, W - q.x), Math.max(y, H - y)) * 1.12;
    if (k < 1) black(c, W, H, q.x, y, [0, 1, 2, 3].map(i => far * (1 - soft(clamp(k * 1.42 - i * 0.14)))), 0.56);
    c.globalAlpha = ramp(k, 0.78, 1);
    c.fillStyle = '#04141a';
    c.fillRect(-20, -20, W + 40, H + 40);
    c.globalAlpha = 1;
    return true;
  };
  // Nothing of anybody but their eyes. The lid comes down over them as a straight cut, and when it is down one can see that it is: a thin line, as long as
  // it is dark. lid: 0 open, 1 shut. one: only the right eye.
  P.eyes = (c, q, look, lid, k, one) => {
    if (!P.on) return false;
    if (!TE.toads.cutOut(q)) return lid > 0.99;
    const A = TE.sheetTable.casts[q.id],
      name = TE.variants.of(q),
      { iris, pupil } = TE.toads.LOOKS[name].eye,
      at = { ...V.where(q), size: q.size },
      col = pupil === 'none' ? '#9fd0c1' : (paperOf(q.id, name)[3] || iris),
      gone = 1 - ramp(bed(q), 0.5, 1.4);
    c.save();
    TE.toads.at(q, 'eyes', at).forEach((e, i) => {
      if (one && !i && lid < 0.99) lid = 1;
      const [rx, ry, tilt = 0] = A.eyes[i].slice(2),
        w = Math.max(e.rx, q.size * 0.045), // the smallest ones would not be seen
        h = (w * ry) / rx,
        s = i ? 1 : -1;
      c.save();
      c.translate(e.x, e.y);
      c.rotate((tilt * Math.PI) / 180);
      if (one && !i) lid = 1;
      if (lid > 0.93) {
        c.globalAlpha = k * gone;
        c.strokeStyle = '#2a4a4c';
        c.lineWidth = Math.max(0.9, w * 0.13);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-w * 0.95, h * 0.2);
        c.quadraticCurveTo(0, h * 0.86, w * 0.95, h * 0.2 - s * h * 0.08);
        c.stroke();
      } else {
        const top = lerp(-h * 1.02, h * 0.8, lid);
        c.globalAlpha = k;
        if (lid > 0.02) {
          // his lid slopes towards the nose, as it does by day
          c.beginPath();
          c.moveTo(-w * 2, top + s * h * 0.1);
          c.lineTo(w * 2, top - s * h * 0.1);
          c.lineTo(w * 2, h * 2);
          c.lineTo(-w * 2, h * 2);
          c.clip();
        }
        const ball = (kx, ky, dx, dy, colour) => {
          c.beginPath();
          trace(c, about(13, i + 3, 0.035).map(([u, v]) => [u * w * kx + dx, v * h * ky + dy]));
          c.fillStyle = colour;
          c.fill();
        };
        ball(1, 1, 0, 0, mix(col, '#fff6dc', 0.34));
        ball(0.97, 0.97, -w * 0.05, h * 0.05, col);
        c.translate(((look && look.x) || 0) * 0.3 * w, ((look && look.y) || 0) * 0.22 * h);
        c.beginPath();
        trace(c, (A.pupil || [[0.5, 0], [0, 0.5], [-0.5, 0], [0, -0.5]]).map(p => [p[0] * w, p[1] * h]));
        c.fillStyle = '#0c181b';
        c.fill();
      }
      c.restore();
    });
    c.restore();
    return true;
  };
  // For how long his eyes have been shut.
  const shutAt = new WeakMap();
  function bed(q) {
    if (!shutAt.has(q) || V.t < shutAt.get(q)) shutAt.set(q, V.t);
    return V.t - shutAt.get(q);
  }

  /* ---------- the egg ---------- */
  // Its light: on the leaf, and close round it. The morning takes it away. much: how strong it is just now
  const shining = e => clamp(e.glow * ramp(e.t, 0, 0.7) * (0.35 + 0.65 * TE.light.night));
  P.shine = (c, U, e, out) => {
    if (!P.on || !S.has('egg.lamp')) return false;
    const q = V.hero,
      r = U * 0.125,
      leaf = V.leafOf(q),
      o = !out || out.t < 0.1 ? 1 : out.t < 0.17 ? 0.4 : 0, // it goes with the skin
      a = shining(e) * o,
      // two in a hundred wider and back, in four steps
      k = 1 + 0.02 * (V.calm ? 0 : Math.round(Math.sin((V.t * TAU) / 3.4) * 2) / 2);
    c.globalCompositeOperation = 'source-over'; // light is paper as well, and adds up to nothing
    c.globalAlpha = a;
    S.draw(c, 'egg.pad', leaf.x, leaf.y, leaf.rx, { units: 100, keep: 1 });
    c.globalAlpha = 1;
    if (!out || out.t < 0.1) {
      // what it throws on the leaf
      const w = r * Math.min(1, e.t / 0.3);
      c.globalAlpha = 0.2;
      c.fillStyle = '#061a20';
      c.beginPath();
      trace(c, about(15, 8, 0.04).map(([u, v]) => [q.x - r * 0.12 + u * w * 0.86, q.y + r * 0.1 + v * w * 0.2]));
      c.fill();
    }
    c.globalAlpha = a;
    S.draw(c, 'egg.lamp', q.x, q.y - r * 0.86, r * k, { units: 100, keep: 1, frame: e.n > 1 || out ? 1 : 0 });
    c.globalAlpha = 1;
    return true;
  };
  // And on the water round the leaf: three sheets, four after the second knock. When it has burst they go one after the other, from the inside.
  P.pool = (c, U, e, out) => {
    if (!P.on) return false;
    c.globalCompositeOperation = 'source-over';
    const q = V.hero,
      s = pool(U, e.n > 1 || out ? 4 : 3, out ? Math.floor(clamp((out.t - 0.2) / 0.12, 0, 4)) : 0),
      a = shining(e);
    if (!s || a < 0.01) return true;
    c.globalAlpha = a;
    c.drawImage(s.cv, Math.round((q.x + s.x) * V.dpr) / V.dpr, Math.round((q.y + s.y) * V.dpr) / V.dpr, s.cv.width / V.dpr, s.cv.height / V.dpr);
    c.globalAlpha = 1;
    return true;
  };
  function pool(U, steps, from) {
    const key = ['egg pool', U, V.dpr, steps, from].join(),
      old = S.pile.get(key);
    if (old || from >= steps) return old || null;
    const { paints, lie, cuts } = light(),
      R = U * 0.35,
      w = Math.ceil(R * 2.2),
      h = Math.ceil(R * 0.95),
      s = { key, cv: canvas(w * V.dpr, h * V.dpr), x: -w / 2, y: -h * 0.42 },
      c = s.cv.getContext('2d');
    c.scale(V.dpr, V.dpr);
    for (let i = steps - 1; i >= from; i--) {
      const [r, dx, dy] = lie.round[i],
        n = [14, 18, 22, 26].filter(m => cuts[m])[Math.min(i, 3)] || Object.keys(cuts)[0],
        list = cuts[n][i % cuts[n].length],
        pts = [];
      for (let j = 0; j < list.length; j += 2) pts.push([(list[j] / 1000) * r * R + dx * R - s.x, (list[j + 1] / 1000) * r * R * 0.34 + dy * R * 0.34 - s.y]);
      sheer(c, pts, paints.cream[i][0], paints.cream[i][1], w, h);
    }
    return S.pile.put(key, s);
  }
  // Tracing paper: its edge and its shadow lie only outside it, because one looks through it. The corners are not quite sharp.
  function sheer(c, pts, col, a, w, h) {
    const q = canvas(w * V.dpr, h * V.dpr),
      g = q.getContext('2d'),
      e = thick(),
      way = (dx, dy) => {
        g.beginPath();
        pts.forEach((p, i) => {
          const b = pts[(i + pts.length - 1) % pts.length],
            n = pts[(i + 1) % pts.length];
          g[i ? 'lineTo' : 'moveTo'](lerp(p[0], b[0], 0.3) + dx, lerp(p[1], b[1], 0.3) + dy);
          g.quadraticCurveTo(p[0] + dx, p[1] + dy, lerp(p[0], n[0], 0.3) + dx, lerp(p[1], n[1], 0.3) + dy);
        });
        g.closePath();
        g.fill();
      };
    g.scale(V.dpr, V.dpr);
    g.fillStyle = 'rgba(6,26,32,.3)';
    way(-1 * e, 1.1 * e);
    g.fillStyle = mix(col, '#fff6d8', 0.5);
    g.globalAlpha = Math.min(0.9, a * 1.5);
    way(0.6 * e, -0.66 * e);
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = 1;
    way(0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = a;
    g.fillStyle = col;
    way(0, 0);
    c.drawImage(q, 0, 0, w, h);
  }

  // He is asleep, and turns over every few seconds; when somebody knocks he turns over at once.
  const EVERY = 3.6,
    sleeper = { nudge: 0, at: 0 };
  function turned(e) {
    const u = V.t / EVERY,
      n = Math.floor(u),
      dt = clamp(V.t - sleeper.at, 0, 0.1);
    sleeper.at = V.t;
    sleeper.nudge += (e.n * 1.2 - sleeper.nudge) * (1 - Math.exp(-dt * 6));
    if (e.age < 0.1) sleeper.nudge = 0;
    return (n + ramp(u - n, 0.1, 0.62)) * 1.9 + sleeper.nudge + Math.sin(V.t * 0.9) * 0.05;
  }
  // The line of his tail, [x, y, half as wide], in shares of the egg.
  const TAIL = [
      [[12, 6, 14], [30, 19, 13], [44, 11, 10], [48, -7, 6.5], [40, -21, 1.5]],
      [[14, 6, 16], [35, 23, 15.5], [53, 14, 12.5], [59, -9, 8.5], [50, -29, 1.5]],
      [[16, 6, 17], [39, 27, 17], [60, 18, 14], [68, -8, 10], [57, -35, 1.5]]
    ],
    HIND = [[14, 12, 0]];
  function inside(c, e, r) {
    const n = Math.min(2, e.n),
      paper = paperOf(V.eggKind, TE.variants.me()),
      o = { c, x: 0, y: 0, a: turned(e), k: 1, px: r * V.dpr },
      busy = 0.35 + 0.65 * Math.abs(Math.sin((V.t * Math.PI) / EVERY)),
      bone = TAIL[n].map(([x, y, w], i) => {
        const a = Math.sin(V.t * 5 - i * 0.8) * 0.045 * i * (V.calm ? 0.4 : busy),
          [px, py] = [x - 8, y];
        return [8 + px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a), w];
      }),
      eyes = n === 2 && V.t % 3.1 > 2.95 ? 0 : n; // and now and then he blinks
    tail(o, bend(bone), paper, 1.25);
    if (n > 1) for (const [x, y, t] of HIND) lay(o, 'sleeper.legs', 0, paper[0], { x, y, turn: t + Math.sin(V.t * 2.3) * 0.1, lift: 1 });
    lay(o, 'sleeper.body', n, paper[0], { lift: 2 });
    lay(o, 'sleeper.mark', n, paper[2], { lift: 0, edge: 0 });
    if (eyes) lay(o, 'sleeper.iris', eyes, paper[3] || paper[2], { lift: 0, edge: 0 });
    lay(o, 'sleeper.eyes', eyes, '', { lift: 0, edge: 0 });
  }
  // Clear: three sheets and a ring, and he is between the second and the third. c stands on the leaf, and has done the popping up and the going flat.
  P.jelly = (c, e, r) => {
    if (!P.on) return false;
    const w = Math.sin(V.t * 34) * e.wob * (V.calm ? 0.03 : 0.12),
      k = 1 + Math.sin(V.t * 1.7) * 0.015 + e.wob * (V.calm ? 0.01 : 0.06),
      put = (id, frame = 0) => {
        const s = S.cut(id, r * V.dpr, frame, 100);
        c.drawImage(s.cv, s.x / V.dpr, s.y / V.dpr, s.cv.width / V.dpr, s.cv.height / V.dpr);
      };
    c.translate(0, -r * 0.86);
    c.rotate(w);
    c.scale(k, 2 - k);
    put('egg.back');
    inside(c, e, r);
    put('egg.front');
    if (e.n) put('egg.cracks', Math.min(3, e.n) - 1);
    return true;
  };
  // It lights up, and the dark goes back from it. t: since when
  P.wake = (c, W, H, x, y, t) => {
    if (!P.on) return false;
    const D = light().wake,
      far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.06;
    black(c, W, H, x, y, [2, 1, 0].map(i => lerp(D.first * W, far * 1.5, Math.pow(clamp((t - D.late * i) / D.secs), D.power))), lerp(0.9, D.paint[1], ramp(t, 0, 0.35)));
    return true;
  };

  /* ---------- the morning ---------- */
  // Four strips of torn paper behind the hills, one after each knock and the last two with the third. They lie where the pond's own morning is going to
  // be, so that nothing jumps when it comes. (light-morning, out of things/light.js)
  // They move twelve times a second, as somebody would push them who has other things to do.
  const up = [0, 0, 0, 0];
  let strips = null,
    was = 0;
  TE.lost.on(() => (strips = null));
  P.morning = (c, W, H, e, after, sun) => {
    if (!P.on || !TE.paperPond.now) return false;
    const { place, kind, g: A, key: cut } = TE.paperPond.now;
    if (!sun || !S.has('egg.morning.1') || !kind.far || !place) return true;
    const key = [W, H, V.dpr, cut].join(), // on a telephone it is another pond half-way through
      since = V.t - was,
      to = i => (e ? (e.n > [0, 1, 2, 2][i] ? 1 : 0) : up[i] > 0 && after * 2 - 0.5 + i * 0.1 > 0.5 ? 1 : 0);
    let moved = !strips || strips.key !== key;
    if (moved || since < 0 || since > 0.08) {
      was = V.t;
      up.forEach((v, i) => {
        if (v === to(i)) return;
        up[i] = Math.abs(to(i) - v) < 0.012 ? to(i) : v + (to(i) - v) * (1 - Math.exp(-clamp(since, 0, 0.2) * (e ? 5 : 9)));
        moved = true;
      });
    }
    if (!up.some(v => v > 0)) return true;
    if (!strips) strips = { cv: canvas(1, 1), hills: canvas(1, 1), key: '' };
    const h = Math.ceil(place.foot + 4),
      size = cv => {
        cv.width = Math.ceil(W * V.dpr);
        cv.height = Math.ceil(h * V.dpr);
        const g = cv.getContext('2d');
        g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
        return g;
      };
    if (strips.key !== key) {
      // the trees and the hills lie in front of it
      const g = size(strips.hills);
      for (const p of kind.far(place, A)) g.fill(p);
      size(strips.cv);
      strips.key = key;
    }
    if (moved) {
      const g = strips.cv.getContext('2d'),
        u = place.u * Math.max(1, W / place.u / 880);
      g.clearRect(0, 0, W, h);
      up.forEach((v, i) => v > 0 && S.draw(g, 'egg.morning.' + (i + 1), W / 2, place.foot + (1 - v) * 78 * place.u, u, { units: 1, keep: 1 }));
      g.globalCompositeOperation = 'destination-out';
      g.drawImage(strips.hills, 0, 0, W, strips.hills.height / V.dpr);
      g.globalCompositeOperation = 'source-over';
    }
    c.drawImage(strips.cv, 0, 0, W, strips.cv.height / V.dpr);
    return true;
  };

  /* ---------- the hatching ---------- */
  // The ring, in rags: it goes outwards in three goes, and sinks. t: since it burst
  P.skin = (c, x, y, U, t) => {
    if (!P.on) return false;
    if (t > 0.5) return true;
    const n = t < 0.06 ? 0 : t < 0.15 ? 1 : 2;
    c.globalAlpha = 1 - ramp(t, 0.24, 0.5);
    S.draw(c, 'hatch.skin', x, y - U * [0.07, 0.045, 0.02][n], U * 0.125 * (n < 2 ? 1 : 1 + ramp(t, 0.15, 0.5) * 0.12), { units: 100, frame: n });
    c.globalAlpha = 1;
    return true;
  };
  // Once round the leaf, from above. k: how far round, a: which way, deep: how near he is. The nearer he gets to where he started, the more legs he has.
  const stage = canvas(1, 1);
  P.swim = (cloth, id, x, y, U, a, k, deep) => {
    if (!P.on) return false;
    // He is put together on a cloth of his own, and the hour of the day is laid over all of him at once: it changes while he swims.
    const R = Math.ceil(U * 0.23),
      ox = Math.round((x - R) * V.dpr) / V.dpr,
      oy = Math.round((y - R) * V.dpr) / V.dpr,
      veil = TE.light.veil('hero', 1),
      size = Math.ceil(2 * R * V.dpr),
      c = stage.getContext('2d');
    if (stage.width !== size) stage.width = stage.height = size;
    c.setTransform(V.dpr, 0, 0, V.dpr, -ox * V.dpr, -oy * V.dpr);
    c.clearRect(ox, oy, 2 * R + 1, 2 * R + 1);
    const paper = paperOf(id, TE.variants.me()),
      r = U * (0.04 + 0.014 * k) * (1 + 0.12 * deep) * 1.02,
      full = U * 0.061,
      o = { c, x, y, a, k: r / full, px: full * V.dpr },
      left = 1 - k * 0.42,
      t = V.t,
      grow = v => (v <= 0 ? 0 : spring(clamp(v))),
      legs = clamp((k - 0.28) * 7) + clamp((k - 0.55) * 7),
      bone = [];
    for (let i = 0; i < 9; i++) {
      const s = i / 8;
      bone.push([-70 - 268 * left * s, 100 * Math.sin(t * 25 - s * 4) * 0.72 * Math.pow(s, 1.3) * (0.35 + 0.65 * left), i === 8 ? 1.5 : 100 * (0.06 + 0.52 * Math.sin(Math.PI * (0.16 + 0.8 * s))) * (0.55 + 0.45 * left)]);
    }
    const line = bend(bone);
    // on the water under him, a little way off
    const low = { ...o, x: x - U * 0.009, y: y + U * 0.02 },
      flat = shape('swimmer.body', o.px, 0, '#061a20');
    c.globalAlpha = 0.28;
    c.fillStyle = '#061a20';
    c.beginPath();
    trace(
      c,
      strip(
        line.map(([u, v, w]) => {
          const p = place(low, u, v);
          return [p[0], p[1], w * p[2]];
        })
      )
    );
    c.fill();
    c.save();
    c.translate(low.x, low.y);
    c.rotate(a);
    c.scale(o.k / V.dpr, o.k / V.dpr);
    c.drawImage(flat.cv, flat.x, flat.y);
    c.restore();
    c.globalAlpha = 1;
    tail(o, line, paper, 1, 0.8);
    const kick = Math.sin(t * 12.5) * 0.3;
    [0, 1].forEach(i => {
      const z = grow(legs),
        f = grow(legs - 1);
      if (z) lay(o, 'swimmer.hind', i, paper[0], { x: -52, y: i ? 52 : -52, k: z, turn: (i ? -1 : 1) * (0.1 + kick * (i ? 1 : -1)), lift: 1 });
      if (f) lay(o, 'swimmer.fore', i, paper[0], { x: 34, y: i ? 60 : -60, k: f, turn: (i ? 1 : -1) * 0.12 * Math.sin(t * 9), lift: 1 });
    });
    lay(o, 'swimmer.body', 0, paper[0], { lift: 1.8 });
    lay(o, 'swimmer.mark', 0, paper[2], { lift: 0, edge: 0 });
    if (paper[3]) lay(o, 'swimmer.iris', 0, paper[3], { lift: 0.6, edge: 0 });
    lay(o, 'swimmer.eyes', 0, '', { lift: 0, edge: 0 });
    if (veil && veil[3] > 0.004) {
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = `rgba(${veil})`;
      c.fillRect(ox, oy, 2 * R, 2 * R);
      c.globalCompositeOperation = 'source-over';
    }
    cloth.drawImage(stage, ox, oy, stage.width / V.dpr, stage.height / V.dpr);
    return true;
  };
  // The last of it, while you jump. left: how much of it there is. z: how large you are already
  P.tail = (c, q, y, z, left) => {
    if (!P.on) return false;
    const paper = paperOf(q.id, TE.variants.me()).map(v => v && TE.light.col(v, 'hero')),
      pts = [];
    for (let i = 0; i < 6; i++) {
      const s = i / 5;
      pts.push([q.x + z * 0.8 * left * s, y - z * 0.14 + z * 0.24 * Math.sin(s * 2.1) - Math.sin(V.t * 30 - s * 2) * 0.1 * z * s * s, z * (i === 5 ? 0.01 : 0.115 * (1 - 0.75 * s)) * (0.4 + 0.6 * left)]);
    }
    piece(c, strip(pts), paper[1], 1.4);
    return true;
  };

  /* ---------- and the first thing you see ---------- */
  // You have been here for half a second. You look to one side, and to the other, and up, and there is a fly.
  let first = -1,
    hush = 0,
    egg = false;
  const GLANCE = [
    [0.5, -0.62, -0.3],
    [1.12, 0.6, -0.34],
    [1.74, 0.02, -1]
  ];
  V.join('step', dt => {
    if (!S || !S.any) return;
    const now = !!V.egg;
    if (egg && !now && !TE.lives.fast) first = 0;
    if (now && !egg) hush = 2;
    // there is nobody in the pond any more, so whatever they are cut from goes before the night comes: at once, and what was still in use then a little later
    if (hush > 0 && (hush -= dt, hush <= 0 || (hush < 1.9 && hush + dt >= 1.9))) S.hush();
    egg = now;
    if (TE.game && TE.game.derived && (TE.game.derived.canMeta || now) && !P.asked) {
      P.asked = true;
      fetch();
    }
    if (now || V.leaving || first >= 0) P.soon();
    if (first < 0) return;
    const t0 = first,
      q = V.hero;
    first += dt;
    for (const [at, x, y] of GLANCE)
      if (t0 < at && first >= at) {
        q.aimAt = { x: q.x + x * V.U, y: q.y + (y - 0.1) * V.U * 0.6, t: V.t + 0.58 };
        q.thinkIn = 0;
        if (at === GLANCE[2][0]) q.blinkT = 0.16;
      }
    if (first > 2.4 || V.only) first = -1;
  });
  // His eyes are larger than they are going to be for the rest of this life.
  V.join('pose', (q, pose) => {
    if (!q.hero || first < 0.42) return;
    pose.wide = Math.max(+pose.wide || 0, 0.62 * (1 - ramp(first, 1.9, 2.4)));
  });
})(typeof window !== 'undefined' ? window : globalThis);
