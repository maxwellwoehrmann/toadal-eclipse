/* Toadal Eclipse: the pages of the rare ones and of the giga frogs, the row of abilities, and the signs in the pond that are words, out of paper.
   The colours and the slips are in css/paper.css. In here is what is painted: whoever paints one of these things by hand (rarepage.js, album.js,
   strip.js, giants.js, nest.js) asks here first, with one line, "if (TE.paperRares.drop(c, ..)) return;". Every answer is no as long as the page
   has not got the class paper. The drawings are on one sheet, rares (workshop/paper/things/rares.js).
     frame(name) features(name)   how much room somebody takes up, and where the face is. From the table of the sheets: nobody here reads a picture back
     drop lily moon stump shape   the small things. sign(c, id, r, mod): what an ability does, in a circle of radius r
     scene(c, w, h, tier, t, who) somebody at home. empty(c, x, y, rx, ry): where nobody is yet
     button(c, R, o)              one of the round ones. badge(c, q, r): only what it does
     tag(c, x, y, words, z, o)    a slip with something on it, over somebody in the pond
     row(place, button)           a place for somebody in charge lies on a slip of its own, with the words beside the picture */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    X = TE.data,
    on = !!(TE.paperPage && TE.paperPage.on),
    P = (TE.paperRares = { on }),
    { mix, TAU } = TE.draw,
    { piece, round } = TE.paperPage || {},
    lay = (...a) => TE.paperIcons.lay(...a),
    T = () => TE.sheetTable,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const INK = '#14313a',
    CREAM = '#efdfae',
    EDGE = '#f8f0d9',
    DARK = '#17383f',
    RIM = '#4d7d7c',
    GOLD = '#efb137',
    LIT = '#f8dcaa',
    MINT = '#c0dba2',
    // the six of them, and what is in the blood, as they are on the sheet
    TIER = ['#9cc06a', '#86b9d2', '#ae9ad4', GOLD, '#e2803a', '#efe3bd'],
    BLOOD = { storm: '#7f9cdc', frost: '#a9dbe8', ember: '#e88a4c', moon: '#d5cdf0', gold: '#efc04c', moss: '#8fb455' };

  /* ---------- how large somebody is ---------- */
  const castOf = name => {
    const L = TE.toads.LOOKS[name];
    return on && T().casts && T().casts[(L && L.base) || name];
  };
  const fit = q => Math.min(0.72, q.fit || 1); // on a page he is drawn as large as in the pond (paper-toads.js)
  P.frame = name => {
    if (TE.paperKin) return null; // he measures them himself, with their horns on
    const q = castOf(name);
    return q ? { x: 0, w: q.half * 2 * fit(q), h: (q.low - q.top[1]) * fit(q), foot: q.low * fit(q) } : null;
  };
  P.features = name => {
    const q = castOf(name);
    if (!q || TE.paperKin) return q ? TE.paperKin.face(name) : null;
    const k = fit(q),
      top = Math.min(...q.eyes.map(e => e[1] - e[3])) * k,
      chin = Math.max(...q.mouth.corners.map(p => p[1])) * k;
    return { top, chin, wide: Math.max(Math.abs(q.mouth.corners[1][0]) * k * 1.12, ...q.eyes.map(e => (Math.abs(e[0]) + e[2]) * k), (chin - top) * 0.62) };
  };
  // And if there is no paper of somebody at all, by where the old drawing has its eyes and its mouth.
  P.guess = (E, M) => {
    const top = E.y - E.r,
      chin = M ? M.y + (M.dip || 0) : E.y + E.r * 2.4;
    return { top, chin, wide: Math.max((E.x + E.r) * 1.2, (chin - top) * 0.62) };
  };

  /* ---------- small things ---------- */
  // In the old drawing the round part of a drop is at x, y, and r is how large that is.
  P.drop = (c, id, x, y, r) => on && lay(c, 'blood.' + id, { x, y: y - r * 0.34, size: r / 12.6 });
  P.moon = (c, x, y, r) => on && lay(c, 'rare.moon', { x, y, size: r / 19.4 });
  P.stump = (c, x, y, r, k) => {
    if (!on) return false;
    lay(c, 'rare.stump', { x, y, size: r / 50.6 });
    if (k < 1) P.shape(c.canvas, '#4d8183'); // there is room for one, but not yet
    return true;
  };
  // Whoever has not been here yet: only the shape, of one paper. First the shadow has to go, or it would be larger than whoever it is of.
  P.shape = (cv, col = '#8fb0a5') => {
    if (!on) return false;
    TE.paperIcons.thin(cv);
    const c = cv.getContext('2d');
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col;
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
    return true;
  };
  // Nobody has stuck anything in here yet: a small hole.
  P.blank = (c, w, h) => on && P.empty(c, w / 2, h / 2, 5, 5);
  P.empty = (c, x, y, rx, ry) => {
    if (!on) return false;
    const k = Math.min(rx, ry),
      p = round(1, 3).map(([a, b]) => [x + a * rx, y + b * ry]),
      path = (dx, dy, more) => {
        c.beginPath();
        if (more) c.rect(x - rx * 3, y - ry * 3, rx * 6, ry * 6);
        p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a + dx, b + dy));
        c.closePath();
      };
    path(-0.8, 0.9);
    c.fillStyle = 'rgba(214,236,214,.5)';
    c.fill();
    c.save();
    path(0, 0);
    c.fillStyle = 'rgba(16,43,49,.62)';
    c.fill();
    c.clip();
    path(-Math.min(3, k * 0.16), Math.min(4, k * 0.2), true);
    c.fillStyle = 'rgba(6,18,24,.4)';
    c.fill('evenodd');
    c.restore();
    return true;
  };
  // And where it would be one of them, it is the hole that somebody has been cut out of. y is where they would sit, and r how large.
  const holes = new Map();
  P.nobody = (c, x, y, r) => {
    if (!on) return false;
    const d = Math.min(3, root.devicePixelRatio || 1),
      s = Math.ceil(r * 2.6 * d);
    let cv = holes.get(s);
    if (!cv) {
      const { waits } = TE.sheets,
        m = castOf('common'),
        k = (r * 0.86) / (m.half * fit(m));
      cv = document.createElement('canvas');
      cv.width = cv.height = s;
      const b = cv.getContext('2d');
      b.scale(d, d);
      TE.toads.drawToad(b, 'common', r * 1.3, r * 2.2 - m.low * fit(m) * k, k * 100, {}, d);
      P.shape(cv, '#1d4a50');
      if (TE.sheets.waits === waits) holes.set(s, cv);
    }
    c.save();
    c.globalAlpha *= 0.5;
    c.drawImage(cv, x - r * 1.3, y - r * 2.2, s / d, s / d);
    c.restore();
    return true;
  };
  // How rare. n: how many of these there have been. c is where its middle is, r how far out it goes.
  P.lily = (c, t, n, r) => {
    if (!on) return false;
    lay(c, 'rare.lily.' + t, { size: r / 20 });
    if (!n) return P.shape(c.canvas);
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${n > 99 ? 9.5 : 13}px "Baloo 2", sans-serif`;
    c.fillText(n > 999 ? 'k' : n, 0, 1);
    return true;
  };
  // As many dots as on the Rares page: how rare the best of them was.
  P.pips = (c, x, y, t) => {
    if (!on) return false;
    for (let i = 0; i <= t; i++) {
      c.save();
      c.translate(x + (i - t / 2) * 8, y);
      piece(c, round(3.2, i), TIER[t], '', 1);
      c.restore();
    }
    return true;
  };

  /* ---------- what an ability does ---------- */
  const modOf = who => (!who ? '' : typeof who === 'string' ? who : who.mod || (who.e && who.e[1]) || (who.rare && who.rare.e[1]) || '');
  P.sign = (c, id, r, who) => {
    if (!on || !T().things['sign.' + id]) return false;
    const got = lay(c, 'sign.' + id, { size: r / 21.5 }),
      m = modOf(who);
    if (got && BLOOD[m]) P.drop(c, m, r * 0.62, r * 0.6, r * 0.3);
    return got;
  };
  // Whoever has a list of what they can do is asked for the picture as before (acts.js).
  if (on && TE.acts)
    for (const id in TE.acts.list) {
      const q = TE.acts.list[id],
        old = q.icon;
      if (old && T().things['sign.' + id]) q.icon = (c, r, who) => P.sign(c, id, r, who) || old(c, r, who);
    }

  /* ---------- somebody at home ---------- */
  // Three sheets of water in the colour of how rare it is, a hill, and reeds in front. All of it but the reeds is painted once and kept.
  const kept = new Map(),
    SNIPS = [[0.12, 0.3], [0.2, 0.12], [0.31, 0.34], [0.39, 0.1], [0.62, 0.09], [0.7, 0.3], [0.79, 0.14], [0.9, 0.34]];
  const wavy = (w, h, y, seed, amp) => {
    const n = Math.max(5, Math.round(w / 46)),
      p = Array.from({ length: n + 1 }, (_, i) => [(-0.02 + (i / n) * 1.04) * w, y + Math.sin(i * 2.4 + seed) * amp + Math.sin(i * 1.1 + seed * 3) * amp * 0.6]);
    return [...p, [w + 6, h + 8], [-6, h + 8]];
  };
  function ground(w, h, tr, tub) {
    const d = Math.min(3, root.devicePixelRatio || 1),
      key = [w, h, tr, tub, d].join();
    let cv = kept.get(key);
    if (cv) return cv;
    if (kept.size > 7) kept.clear();
    cv = document.createElement('canvas');
    cv.width = Math.ceil(w * d);
    cv.height = Math.ceil(h * d);
    const c = cv.getContext('2d'),
      night = tr === 5 && !tub,
      col = tub ? '#7fb09a' : TIER[tr],
      { waits } = TE.sheets,
      tone = (a, k) => (night ? mix('#1d4650', '#0c1c20', k) : mix(col, a, k));
    c.scale(d, d);
    c.fillStyle = night ? '#1b414b' : mix(col, '#f4eedb', 0.5);
    c.fillRect(0, 0, w, h);
    if (night) {
      SNIPS.forEach(([x, y], i) => TE.paperIcons.star(c, x * w, y * h, 3 + (i % 3), i));
      P.moon(c, w / 2, h * 0.45, h * 0.38);
    }
    const far = v => h * 0.6 - v * Math.min(h, w * 0.42),
      hill = [[-6, far(0)], [w * 0.1, far(0.1)], [w * 0.26, far(0.16)], [w * 0.4, far(0.08)], [w * 0.55, far(0.02)], [w * 0.7, far(0.13)], [w * 0.86, far(0.18)], [w + 6, far(0.08)], [w + 6, h + 8], [-6, h + 8]];
    piece(c, hill, tone('#4c7f78', 0.42), night ? '#2f646c' : mix(col, '#fbf4dc', 0.4), 0, 0.8);
    [0.66, 0.77, 0.9].forEach((y, i) => piece(c, wavy(w, h, h * y, i * 1.7 + 1, 2.2), tone('#1f4c56', 0.34 + i * 0.15), night ? '#33666c' : mix(col, '#e2eed4', 0.35 - i * 0.05), i ? 2 : 0, 0.8));
    if (TE.sheets.waits === waits) kept.set(key, cv); // the Moon may still be on her way
    return cv;
  }
  // [how far along, how high, how far it leans, how wide]
  const REEDS = [[0.02, 0.62, 6, 8], [0.07, 0.86, 9, 9], [0.125, 0.48, 14, 8], [0.88, 0.54, -13, 8], [0.935, 0.8, -8, 9], [0.985, 0.6, -5, 8]];
  P.scene = (c, w, h, tr, t, who, o = {}) => {
    if (!on) return false;
    const calm = TE.scene.calm,
      tallest = (w * 0.62) / h; // in a narrow picture they would be poles
    c.drawImage(ground(w, h, tr, !!o.bare), 0, 0, w, h);
    const reed = (x, tall, lean, wide, k) => {
      const x0 = w * x,
        to = x0 + lean + (calm ? 0 : Math.sin(t * 0.9 + x * 9) * 1.6),
        y1 = h * (1 - Math.min(tall, tall * tallest)),
        ym = (h + y1) / 2 - h * 0.01,
        a = wide / 2;
      c.fillStyle = '#10292f';
      c.beginPath();
      for (const [i, p] of [[x0 - a, h + 3], [x0 - a * 0.7 + lean * 0.3, ym], [to, y1], [x0 + a + lean * 0.42, ym + 5], [x0 + a, h + 3]].entries()) c[i ? 'lineTo' : 'moveTo'](...p);
      c.fill();
      c.fillStyle = '#2c5c62';
      c.beginPath();
      for (const [i, p] of [[x0 + 0.6, h + 3], [x0 + 0.6 + lean * 0.36, ym + 4], [to, y1], [x0 + a + lean * 0.42, ym + 5], [x0 + a, h + 3]].entries()) c[i ? 'lineTo' : 'moveTo'](...p);
      c.fill();
      if (k) {
        // a cattail
        const u = 0.72,
          tx = x0 + (to - x0) * u,
          ty = h + (y1 - h) * u;
        c.save();
        c.translate(tx, ty);
        c.rotate(Math.atan2(to - x0, h - y1) * 0.8);
        piece(c, [[-3.4, -12], [-0.4, -14], [3, -12.4], [3.6, 10], [0.4, 12.4], [-3.4, 10.6]], '#8f4a30', '#c07a4c', 1.4, 0.9);
        c.restore();
      }
    };
    if (!o.bare) {
      TE.backdrop.pad(c, w / 2, h * 0.84, Math.min(w * 0.3, h * 0.5), null, { notch: -0.5 });
    }
    if (who) who();
    REEDS.forEach((q, i) => reed(...q, i % 3 === 1));
    return true;
  };
  // The moment the two of them run together: a hoop that grows, and snips of both. k: how much of it is over. gold: they were the same.
  P.meet = (c, x, y, z, k, ids, gold) => {
    if (!on) return false;
    const out = 1 - Math.pow(1 - k, 3),
      left = Math.max(0, 1 - k * k),
      n = gold ? 14 : 9;
    for (const s of gold ? [1.5, 1.05] : [1.1]) {
      const r = z * (0.3 + s * out),
        b = z * 0.13 * (1 - k);
      if (b < 0.4) continue;
      c.save();
      c.translate(x, y);
      c.scale(1, 0.86);
      c.beginPath();
      round(r, 2).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
      c.closePath();
      round(r - b, 6).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p));
      c.closePath();
      c.fillStyle = gold ? GOLD : CREAM;
      c.fill('evenodd');
      c.restore();
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.4,
        d = z * (0.3 + (gold ? 1.5 : 1.15) * out) * (0.8 + 0.25 * ((i * 7) % 3)),
        r = z * 0.1 * left;
      if (r < 0.5) continue;
      c.save();
      c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85 + z * 0.5 * k * k);
      c.rotate(a * 3 + k * 2);
      piece(c, [[-r, -r * 0.5], [r * 0.4, -r], [r, r * 0.3], [-r * 0.3, r]], gold && i % 2 ? GOLD : BLOOD[ids[i % ids.length]], '', 1);
      c.restore();
    }
    return true;
  };

  /* ---------- the round ones ---------- */
  // A disc with a hole in it, and whoever it is looks out of that, close up: at this size a whole frog would only be a colour. Awake it has a cream rim,
  // and a golden one while it is twice as good. Asleep it is dark, with its eyes shut, and a strip of green goes round until it has slept enough. While
  // it goes on, a cream strip runs out. The faces are the ones the large frogs lie on the sheets with, so they are there already.
  const discs = new Map(),
    FACE = { up: 'up', wide: 'rest', shut: 'shut', blink: 'shut', peek: 'rest', sing: 'open' },
    AWAY = { purple: 0.2 }; // he has turned half away, so he comes in from the side
  function face(c, q, name, r, mood, pose) {
    const id = q.kind + '.head',
      t = !q.rare && name === q.kind && T().things[id]; // whoever wears somebody's colours is painted whole
    if (t) {
      const k0 = 1 / (T().sheets[t.in][0][1] * t.unit),
        [, , w, h, ax, ay] = t.at[0][0],
        k = Math.max((r * 1.66) / (w * k0), (r * 1.12) / (h * k0)),
        mid = (w / 2 - ax) * k0;
      return lay(c, id, { x: -mid * k + (AWAY[q.kind] || 0) * r, y: -r * 0.56 + ay * k0 * k, size: k, frame: FACE[mood] });
    }
    const f = P.features(name);
    if (!f) return false;
    const k = Math.max((r * 0.9) / f.wide, (r * 1.5) / -f.top);
    TE.toads.drawToad(c, name, 0, -r * 0.74 - f.top * k, k * 100, pose, Math.min(3, root.devicePixelRatio || 1));
    return true;
  }
  const hoop = (c, r, w, col, a = 1) => {
    if (a <= 0.004) return;
    c.beginPath();
    c.arc(0, 0, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, a));
    c.arc(0, 0, r - w, -TAU / 4 + TAU * Math.min(1, a), -TAU / 4, true);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  // o: { q: a line of g.rares.abilities(), name: what it looks like, pose, k: how far it has got (1 is ready), run: what is left while it goes on, now: twice as good, mood, secs }
  P.button = (c, R, o) => {
    if (!on) return false;
    const { q } = o,
      busy = o.run !== undefined,
      ready = !(o.k < 1) && !busy,
      gold = ready && o.now,
      d = Math.min(3, root.devicePixelRatio || 1),
      key = [o.name, q.verb || q.kind, q.mod || '', R, o.mood, busy, ready, gold, d].join('|'),
      S = Math.ceil((R + 1) * 2 * d);
    let cv = discs.get(key);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = cv.height = S;
      const b = cv.getContext('2d'),
        { waits } = TE.sheets,
        a = R - 1.4,
        r = a * (ready ? 0.86 : 0.8),
        water = q.verb ? mix('#2f6a6d', BLOOD[q.verb], 0.42) : '#2f6a6d',
        cut = round(r, 7);
      b.scale(d, d);
      b.translate(R + 1.4, R + 0.7);
      piece(b, round(a, 2), ready ? (gold ? GOLD : CREAM) : DARK, ready ? (gold ? LIT : EDGE) : RIM, busy ? 2.4 : 1.8, 0.8);
      b.save();
      b.beginPath();
      cut.forEach((p, i) => b[i ? 'lineTo' : 'moveTo'](...p));
      b.closePath();
      b.fillStyle = ready || busy ? water : mix(water, '#17383f', 0.55);
      b.fill();
      b.clip();
      b.fillStyle = 'rgba(6,18,24,.2)'; // there is a hill behind it
      b.beginPath();
      [[-r, r * 0.3], [-r * 0.3, -r * 0.12], [r * 0.3, r * 0.2], [r, r * 0.02], [r, r], [-r, r]].forEach((p, i) => b[i ? 'lineTo' : 'moveTo'](...p));
      b.fill();
      if (o.mood === 'shut' && !ready) b.translate(0, r * 0.14); // and it has sunk a little
      face(b, q, o.name, r, o.mood, o.pose);
      if (o.mood === 'shut' && !ready) b.translate(0, -r * 0.14);
      if (!ready && !busy) {
        b.fillStyle = 'rgba(12,34,40,.42)';
        b.fillRect(-R, -R, R * 2, R * 2);
      }
      // the shadow that the rim of the hole throws in
      b.fillStyle = 'rgba(6,18,24,.4)';
      b.beginPath();
      b.rect(-R * 2, -R * 2, R * 4, R * 4);
      cut.forEach(([x, y], i) => b[i ? 'lineTo' : 'moveTo'](x - 1.2, y + 1.4));
      b.closePath();
      b.fill('evenodd');
      b.restore();
      if (!ready) hoop(b, a - R * 0.03, R * 0.13, 'rgba(6,18,24,.45)');
      if (!o.secs) {
        const e = R * 0.42;
        b.save();
        b.translate(R - 0.6 - e, R - 0.4 - e);
        P.badge(b, q, e, !ready && !busy);
        b.restore();
      }
      if (discs.size > 160) discs.clear();
      if (TE.sheets.waits === waits) discs.set(key, cv);
    }
    c.drawImage(cv, -R - 1.4 + 0.4, -R - 0.7 - 0.3, S / d, S / d);
    const a = R - 1.4 - R * 0.03;
    if (busy) hoop(c, a, R * 0.13, CREAM, o.run);
    else if (!ready) hoop(c, a, R * 0.13, MINT, o.k);
    if (o.secs) TE.cut.text(c, 0, R * 0.36, String(o.secs), R * 0.9, 'cream', { pale: 0 });
    if (gold) {
      // and what the gold is for, in the same words as in the shop
      const h = Math.max(13, R * 0.56),
        w = h * 1.5;
      c.save();
      c.translate(-R, R - 0.6);
      piece(c, [[0.6, -h + 0.8], [w * 0.6, -h], [w, -h + 0.4], [w - 0.7, -0.6], [w * 0.4, 0], [0, -0.4]], CREAM, EDGE, 1.4);
      c.font = `${h * 0.86}px ${TE.cut.FONT}`;
      c.textAlign = 'center';
      c.fillStyle = INK;
      c.fillText('×2', w / 2, -h * 0.2);
      c.restore();
    }
    return true;
  };
  P.badge = (c, q, r, asleep) => {
    if (!on) return false;
    piece(c, round(r, 4), asleep ? '#1b4149' : q.verb ? mix('#1f4c56', BLOOD[q.verb], 0.22) : '#1f4c56', asleep ? RIM : CREAM, Math.min(2, r * 0.13), 0.8);
    const id = q.verb ? 'verb.' + q.verb : 'giga.' + q.kind;
    if (T().things['sign.' + id]) lay(c, 'sign.' + id, { size: (r * 0.84) / 20 });
    if (asleep) piece(c, round(r, 4), 'rgba(12,34,40,.4)', '', 0);
    return true;
  };
  // The row is on the water, and what is said to you is above it. How well you are doing in a streak is told above both, and above whatever somebody says just
  // there (paper-page.js knows how much room that takes: s._at). x, y is where that wants to be, r how large it is, and what comes back is how high up it goes.
  let floor = 0,
    floorOf = '',
    edge = null, // of the Croak: where it ends on the right, and where it begins
    raised = 0,
    then = 0;
  // How far down the slips under the count hang, for whoever begins at x. They are looked at twice a second, and only while somebody is speaking.
  let slips = { t: -1, y: 0, x: 0 };
  function hung(V, x) {
    if (Math.abs(V.t - slips.t) > 0.5) {
      const p = document.getElementById('pond').getBoundingClientRect(),
        l = document.getElementById('buffs'),
        q = l.lastElementChild && !(root.innerWidth < 980 && TE.acts.speaking()) ? l.lastElementChild.getBoundingClientRect() : null;
      slips = { t: V.t, y: q ? q.bottom - p.top : V.hudH, x: q ? q.right - p.left : V.hudW };
    }
    return x < slips.x ? slips.y : 0;
  }
  P.above = (x, y, r) => {
    if (!on) return y;
    const V = TE.scene,
      G = document.getElementById('game'),
      croak = document.getElementById('btnCroak'),
      tall = G.style.getPropertyValue('--strip'),
      key = [G.dataset.strip, tall, V.W, V.H, croak.classList.contains('on')].join();
    if (key !== floorOf) {
      floorOf = key;
      floor = G.dataset.strip === 'water' ? V.H - parseFloat(tall) - 30 - parseFloat(getComputedStyle(document.getElementById('voice')).fontSize) * 2.4 - 20 : 1e6;
      edge = croak.classList.contains('on') ? [croak.offsetLeft + croak.offsetWidth, croak.offsetTop - 5] : null;
    }
    y = Math.min(y, floor - r);
    if (edge && x - r < edge[0]) y = Math.min(y, edge[1] - r); // nor on the button of the Croak, on a small pond
    let to = y;
    for (const { _at: a } of V.says) if (a && Math.abs(x - a[0]) < a[2] / 2 + r && y + r > a[1] - a[3] - 4 && y - r < a[1] + 6) to = Math.min(to, a[1] - a[3] - r - 7);
    if (to < y) to = Math.min(y, Math.max(to, hung(V, x - r) + r + 3)); // nor on what is written up there about the weather and the like
    if (to < V.H * 0.3) to = y; // that is where the flies are
    raised += (y - to - raised) * (1 - Math.exp(-14 * clamp(V.t - then, 0, 0.1)));
    then = V.t;
    return y - raised;
  };
  // On a page: the picture, and what makes it a little different.
  P.act = (c, p, q, x, y, r) => {
    if (!on) return false;
    c.save();
    c.translate(x, y);
    P.badge(c, { verb: p }, r * 0.92);
    P.drop(c, q, r * 0.64, r * 0.62, r * 0.3);
    c.restore();
    return true;
  };
  // Whatever has been painted while a sheet was on its way, or in somebody's old colours, goes.
  if (on) TE.sheets.on(() => (discs.clear(), kept.clear(), holes.clear()));

  /* ---------- a slip over somebody in the pond ---------- */
  // x, y: the middle of its lower edge, and from there a corner of it goes on downwards, to whoever it is about. words: [[what it says, its colour], ..].
  // o: { gold: something large is about to happen, w, h: if they are known already }
  P.tag = (c, x, y, words, z, o = {}) => {
    if (!on) return false;
    c.save();
    c.font = `${z}px ${TE.cut.FONT}`;
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    const gap = z * 0.4,
      long = words.map(q => c.measureText(q[0]).width),
      full = long.reduce((a, b) => a + b, 0) + gap * (words.length - 1),
      w = o.w || full + z * 1.5,
      h = o.h || z * 1.75,
      l = -w / 2,
      r = w / 2,
      s = z * 0.1,
      p = [[l + s, -h + s * 0.7], [l + w * 0.36, -h], [r - s * 0.6, -h + s], [r, -h * 0.4], [r - s, -s * 0.4], [z * 0.42, 0], [-z * 0.12, z * 0.62], [-z * 0.42, -s * 0.3], [l + s * 0.4, 0], [l, -h * 0.55]],
      lift = Math.min(3.4, 1.4 + z * 0.06);
    c.translate(x, y);
    if (o.gold) {
      // it stands on an edge, as whatever can be pressed does
      piece(c, p.map(([a, b]) => [a, b + z * 0.13]), '#a8761b', '', lift);
      piece(c, p, GOLD, LIT, 0, 1);
    } else piece(c, p, CREAM, EDGE, lift, 1);
    let at = -full / 2;
    words.forEach(([t, col], i) => {
      c.fillStyle = col || INK;
      c.fillText(t, at, -h / 2 + z * 0.35);
      at += long[i] + gap;
    });
    c.restore();
    return true;
  };

  /* ---------- a place in charge ---------- */
  // On a telephone three of them side by side were three long columns of one or two words each. Here each has a slip as wide as the page: the picture,
  // and beside it what there is to say. The name moves out of the button for that, and does the same as before.
  P.row = (n, b) => {
    if (!on) return;
    const name = b.querySelector('b');
    if (!name) return;
    b.setAttribute('aria-label', name.textContent);
    name.setAttribute('aria-hidden', true);
    name.onclick = () => b.disabled || b.click();
    n.append(name);
  };
})(typeof window !== 'undefined' ? window : globalThis);
