/* Susan's threads: a paper theatre (js/title.js, workshop/title/threads/thing.js).
   While you slept Susan has hung everything up: the name of the game, letter by letter, and three things that belong in a pond, with the words on them. She has not quite finished
   with the last one, and holds one end of it herself. When somebody chooses she lets go, and all of it goes up and out of the picture like the scenery that it is.
   Whatever hangs is one picture, laid down turned; nothing is painted twice. A thing hangs on threads from the top of the picture or from another thing, and goes where that goes.
   Lengths in PLACES are px of a screen of 1280 by 800, or of a telephone 390 wide. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    S = TE.sheets,
    T = TE.title,
    SHEET = 'title-threads',
    PRE = 'title.threads.',
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    DEG = Math.PI / 180;
  S.first(() => [SHEET, 'susan']); // there from the first picture on

  // The letters: [its picture, where its hole is on the line (100 = the height of a capital), and how high over the line, how much lower it hangs, how crooked]. Crooked as they are there is the same air between any two
  const NAME = [
      ['T', 33, -98, -7, -4],
      ['o', 90, -65, 6, 3],
      ['a', 151, -66, -3, -3],
      ['d', 240, -94, 5, 2],
      ['a2', 293, -66, -5, 4],
      ['l', 338, -94, 7, -2],
      ['E', 426, -100, -4, 3],
      ['c', 483, -65, 7, -3],
      ['l2', 533, -94, -3, 2],
      ['i', 566, -110, 5, -2],
      ['p', 624, -66, -7, 3],
      ['s', 685, -66, 4, -4],
      ['e', 754, -67, -4, 4]
    ],
    LONG = [782, 356, 386]; // the whole name, and its two words
  // The three: where the middle of its word is, how large, how crooked; what its threads are tied to: whichever letter hangs over it, or another of the three (and where on it). hit: where one can press it, in its own units
  const THREE = {
    play: { pic: 'fish', hit: [-216, -84, 212, 78] },
    settings: { pic: 'leaf', hit: [-126, -44, 144, 40] },
    guide: { pic: 'duck', hit: [-124, -92, 122, 44] }
  };
  const PLACES = {
    wide: {
      play: [374, 294, 1, -2.5, [['a'], ['b']]],
      settings: [724, 236, 0.86, 4, [['a']]],
      guide: [718, 352, 0.86, -5, [['a', 'settings', 0, 30]]],
      her: [874, 314, 1]
    },
    tall: {
      play: [190, 378, 0.74, -2.5, [['a'], ['b']]],
      settings: [112, 473, 0.74, -5, [['a', 'play', -100, 40]]],
      guide: [230, 554, 0.74, -5, [['a', 'play', 60, 50]]],
      her: [354, 520, 0.64]
    }
  };

  let box = null,
    o = null,
    buttons = {},
    all = [], // whatever hangs, those in front last
    by = {}, // the same by name
    her = null,
    key = '',
    size = 1, // px for one of the lengths above
    dark = false, // the sky is pale, so the letters are not
    t = 0, // since it has been there
    gone = -1, // and since somebody has chosen
    frames = 0;
  const over = {}, // the pointer is on it, or it has been chosen with the keys: { hot, ring, down }
    look = [0, 0];

  /* ---------- where everything hangs ---------- */
  // How much of it there is: { x, y: where it is held, rot, k: px for one of its units, u: where it is held, in its own units, ties }
  function thing(id, pic, x, y, k, rot, pins, more) {
    const u = pins.length ? [0, 1].map(i => pins.reduce((a, p) => a + p.u[i], 0) / pins.length) : [0, 0],
      n = all.length,
      a = rot * DEG,
      q = { id, pic: PRE + pic, k, rot: a, u, pins, x: x + (u[0] * Math.cos(a) - u[1] * Math.sin(a)) * k, y: y + (u[0] * Math.sin(a) + u[1] * Math.cos(a)) * k, n };
    // each at its own pace, and no two together
    Object.assign(q, { w: 0.62 + ((n * 0.37) % 0.5), f: n * 2.4, v: 0.45 + ((n * 0.23) % 0.4), g: n * 1.7 }, { dip: 0, dv: 0, tip: 0, tv: 0, ...more });
    all.push((by[id] = q));
    return q;
  }
  const pin = (pic, name) => {
    const p = TE.sheetTable.things[PRE + pic];
    return p.points[name].map(v => v / p.unit);
  };
  const ARCH = [14, 11, 5, -3, -8, 12]; // on a telephone the first word hangs over the Moon and round her
  function line(from, to, x, base, k, lows) {
    const x0 = from ? 396 : 0;
    for (let i = from; i < to; i++) {
      const [pic, a, b, low, rot] = NAME[i];
      thing(i, pic, x + (a - x0) * k, base + (b + (lows ? lows[i] : low)) * k, k, rot, [{ u: [0, 0], to: null }], { letter: true, half: /^[Tli]/.test(pic) ? 8 : 18, low: -b - 12 });
    }
  }
  function lay() {
    const { W, H, U, hero } = V,
      moon = [V.moon.x * W, V.moon.y * H, V.moon.r * U],
      tall = W < H * 0.8,
      P = PLACES[tall ? 'tall' : 'wide'],
      top = hero.y - 0.33 * U; // his hat
    all = [];
    by = {};
    let x0 = 0,
      y0 = 0;
    if (tall) {
      // the second word begins under the Moon, and if she hangs low everything below it moves down
      const roof = moon[1] - moon[2],
        floor = moon[1] + moon[2];
      size = Math.min(W / 390, top / 602, (top - floor) / 419);
      x0 = (W - 390 * size) / 2;
      y0 = Math.max(0, floor - 183 * size);
      const a = Math.min(0.85 * size, (roof - 5 * size) / 110),
        b = 0.88 * size;
      line(0, 6, (W - LONG[1] * a) / 2 - 6 * size, roof - 4 * size, a, ARCH);
      line(6, 13, (W - LONG[2] * b) / 2 + 3 * size, y0 + 283 * size, b);
    } else {
      const left = W * 0.035,
        right = moon[0] - moon[2] * 1.42;
      size = Math.min((right - left) / 834, top / 398);
      x0 = left + (right - left - 834 * size) * 0.6;
      const k = Math.min((right - left) / LONG[0], 1.13 * size);
      line(0, 13, x0 + (834 * size - LONG[0] * k) / 2, 42 * size + 106 * k, k);
    }
    const letters = all.slice();
    for (const id of ['play', 'settings', 'guide']) {
      const [x, y, k, rot, ties] = P[id],
        q = THREE[id];
      thing(id, q.pic, x0 + x * size, y0 + y * size, k * size, rot, ties.map(([name, to, u, v]) => {
        const p = pin(q.pic, name);
        if (to) return { u: p, to: by[to], at: [u, v] };
        // the letter over it: the thread goes straight up and behind it
        const px = x0 + (x + p[0] * k) * size,
          row = tall ? letters.slice(6) : letters,
          l = row.reduce((a, b) => (Math.abs(b.x - px) < Math.abs(a.x - px) ? b : a));
        return { u: p, to: l, at: [clamp((px - l.x) / l.k, -l.half, l.half), l.low] };
      }), { hit: q.hit });
    }
    const [hx, hy, hk] = P.her;
    her = { x: x0 + hx * size, y: y0 + hy * size, k: hk * size, tug: 0, wait: 3 };
    if (tall) her.x = Math.min(her.x, W - 17 * size);
    // What hangs lowest lies furthest back, so every thread goes behind whatever is above it.
    all = [by.guide, by.settings, by.play, ...letters.slice(6), ...letters.slice(0, 6)];
    for (const id in buttons) {
      const q = by[id],
        [l, a, r, b] = q.hit.map(v => v * q.k),
        s = buttons[id].style,
        h = Math.max(44, b - a),
        cx = Math.cos(q.rot),
        sx = Math.sin(q.rot),
        ox = q.x - (q.u[0] * cx - q.u[1] * sx) * q.k,
        oy = q.y - (q.u[0] * sx + q.u[1] * cx) * q.k;
      Object.assign(s, { left: ox + l + 'px', top: oy + a - (h - (b - a)) / 2 + 'px', width: r - l + 'px', height: h + 'px', transform: `rotate(${q.rot}rad)`, transformOrigin: `${-l}px ${-a + (h - (b - a)) / 2}px`, fontSize: 40 * q.k + 'px' });
    }
  }

  /* ---------- hanging ---------- */
  // Where it is just now: the place it is held at, and how it is turned.
  function hang(q) {
    let dx = 0,
      dy = 0;
    const own = V.calm ? 0 : 1,
      ties = q.pins.filter(p => p.to);
    for (const p of ties) {
      const r = p.to;
      if (r.now === undefined || r.seen !== t) hang(r);
      dx += (r.now[0] - r.x) / ties.length;
      dy += (r.now[1] - r.y) / ties.length;
    }
    const wide = (q.letter ? 2.1 : 1.6) * size,
      a = Math.sin(t * q.w + q.f) * wide * own;
    q.now = [q.x + dx + a, q.y + dy + q.dip + (q.pull || 0), q.rot + q.tip + own * (Math.sin(t * q.v + q.g) * (q.letter ? 0.022 : 0.011) - a / Math.max(60, q.y + 40)) + (q.id === 'guide' ? -her.tug * 0.05 : 0)];
    q.seen = t;
    q.now[1] += away(q);
  }
  // At the beginning they are let down, one after another, and when somebody has chosen they go up again. How far, in px.
  function away(q) {
    if (V.calm) return 0;
    const late = q.letter ? q.n * 0.028 : q.id === 'play' ? 0.2 : q.id === 'settings' ? 0.32 : 0.4,
      far = V.hz * V.H * 1.35;
    if (gone >= 0) {
      const g = gone - (q.letter ? 0.05 + q.n * 0.011 : q.id === 'play' ? 0.08 : q.id === 'settings' ? 0.12 : 0.14);
      return g < 0 ? 0 : g < 0.06 ? Math.sin((g / 0.06) * Math.PI) * 5 * size : -far * ((g - 0.06) / 0.32) ** 2;
    }
    const k = clamp((t - late) / 0.62);
    if (k >= 1 || (!q.letter && q.pins.some(p => p.to))) return 0; // it is let down with whatever it hangs on
    const s = 1.4;
    return -far * 0.62 * (1 - (1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2));
  }
  const at = (q, [u, v]) => {
    const [x, y, a] = q.now,
      dx = (u - q.u[0]) * q.k,
      dy = (v - q.u[1]) * q.k,
      cx = Math.cos(a),
      sx = Math.sin(a);
    return [x + dx * cx - dy * sx, y + dx * sx + dy * cx];
  };

  /* ---------- thread ---------- */
  const SHADE = 'rgba(6,20,26,.36)';
  function strings(c, list) {
    const p = new Path2D(),
      w = Math.max(1.15, V.U * 0.0017);
    for (const l of list) l.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y));
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = w;
    c.strokeStyle = SHADE;
    c.save();
    c.translate(-w, w);
    c.stroke(p);
    c.restore();
    c.strokeStyle = dark ? '#24505b' : TE.light.col('#efe8d4', 'hero');
    c.stroke(p);
  }
  const up = (q, p) => {
    const a = at(q, p.u);
    return p.to ? [at(p.to, p.at), a] : [[q.x + (a[0] - q.x) * 0.15, -4], a];
  };

  /* ---------- Susan ---------- */
  // The same pieces of paper as in her web (js/paper-susan.js). Here she hangs on a thread: one foot holds it, one has the end of the last thing, and the others have nothing to do.
  const BONE = 28,
    HIPS = [[8, -7], [10, -3], [10, 3], [7, 7]],
    HANG = [[2.5, -42], [38, -20], [42, 12], [25, 38]],
    EYES = [[-6.6, -9.9], [6.2, -9.3]];
  function leg(c, u, hx, hy, fx, fy, side, i, z) {
    let dx = fx - hx,
      dy = fy - hy,
      d = Math.hypot(dx, dy) || 0.01;
    const far = Math.min(d, BONE * 1.96);
    dx /= d;
    dy /= d;
    const out = Math.sqrt(BONE * BONE - (far / 2) ** 2),
      s = -dy * side * 0.6 - dx * 0.8 > 0 ? 1 : -1,
      kx = hx + (dx * far) / 2 - dy * out * s,
      ky = hy + (dy * far) / 2 + dx * out * s,
      f = { ...z, frame: (i + (side > 0 ? 1 : 0)) % 3 };
    S.draw(c, 'susan.thigh', hx * u, hy * u, 100 * u, { ...f, turn: Math.atan2(ky - hy, kx - hx) });
    S.draw(c, 'susan.shin', kx * u, ky * u, 100 * u, { ...f, turn: Math.atan2(hy + dy * far - ky, hx + dx * far - kx) });
  }
  function behind(c, moon) {
    if (!moon) return;
    c.beginPath();
    c.rect(0, 0, V.W, V.H);
    c.arc(moon[0], moon[1], moon[2], 0, 7);
    c.clip('evenodd');
  }
  function susan(c, moon) {
    if (!S.has('susan.head')) return S.want('susan');
    const own = V.calm ? 0 : 1,
      u = her.k,
      q = by.guide,
      lift = V.calm && gone >= 0 ? 0 : gone >= 0 ? -V.H * 1.1 * clamp((gone - 0.16) / 0.36) ** 2 : -V.H * 0.55 * (1 - soft(clamp((t - 0.5) / 0.7))) * own,
      x = her.x + Math.sin(t * 0.5) * 2 * size * own,
      y = her.y + Math.sin(t * 0.83) * 1.5 * size * own + lift - her.tug * 5 * size,
      lean = -0.1 - her.tug * 0.1,
      z = { units: 100, keep: 1, z: 'hero', u: x / V.W },
      small = u < 0.55 ? 3 : 0,
      [ex, ey] = at(q, pin('duck', 'b')),
      cos = Math.cos(-lean),
      sin = Math.sin(-lean),
      grip = [-33, -26 - her.tug * 9 + Math.sin(t * 1.3) * own], // the foot that has the end of it
      hold = gone < 0,
      foot = [x + (grip[0] * Math.cos(lean) - grip[1] * Math.sin(lean)) * u, y + (grip[0] * Math.sin(lean) + grip[1] * Math.cos(lean)) * u],
      end = [[ex, ey], foot, [foot[0] + 5 * u, foot[1] + 9 * u], [foot[0] + 3 * u, foot[1] + 20 * u]];
    c.save();
    behind(c, moon);
    strings(c, [[[her.x, -4], [x, y - 16 * u]]]);
    c.restore();
    if (hold) strings(c, [end]);
    c.save();
    c.translate(x, y);
    c.rotate(lean);
    for (let i = 3; i >= 0; i--)
      for (const side of [0, 1]) {
        const s = side ? 1 : -1;
        let [fx, fy] = HANG[i];
        fx *= s;
        if (i) fy += Math.sin(t * 1.9 + i * 1.7 + side) * 2 * own;
        else if (side === 0 && hold) [fx, fy] = grip;
        leg(c, u, s * HIPS[i][0], HIPS[i][1], fx, fy, s, i, z);
      }
    const [lx, ly] = look,
      n = small ? 1 : 0,
      shut = !V.calm && (t % 5.3 < 0.13 || (t + 1.9) % 7.1 < 0.12),
      lids = shut ? 2 : Math.abs(lx) + Math.abs(ly) < 0.75 ? 1 : 0;
    S.draw(c, 'susan.back', -lx * 0.8 * u, 0, 100 * u, { ...z, turn: 0.04 * Math.sin(t * 1.1) * own + 1e-4 });
    c.translate(lx * 2.2 * u, ly * 1.6 * u);
    c.rotate(lx * 0.07);
    S.draw(c, 'susan.head', 0, 0, 100 * u, { ...z, turn: 1e-4, frame: n });
    if (!shut) for (const [a, b] of EYES) S.draw(c, 'susan.pupil', (a * (small ? 1.06 : 1) + lx * 2.3) * u, (b + 1.9 + ly * 1.7) * u, 100 * u, { ...z, turn: 1e-4, frame: n });
    S.draw(c, 'susan.lids', 0, 0, 100 * u, { ...z, turn: 1e-4, frame: lids + small });
    c.restore();
  }

  /* ---------- painting ---------- */
  // Whoever goes from one to the next with the keys sees a second, pale sheet of paper behind the one that is meant. It is cut once.
  const rings = {};
  function ring(c, q, frame) {
    const m = c.getTransform(),
      px = 100 * q.k * m.a,
      name = q.pic + frame + px.toFixed(1);
    let s = rings[name];
    if (!s) {
      const p = S.cut(q.pic, px, frame, 100),
        r = Math.ceil(4.5 * m.a),
        cv = document.createElement('canvas'),
        g = cv.getContext('2d'),
        pale = S.shape(p.cv, '#f4eedb');
      cv.width = p.cv.width + r * 2;
      cv.height = p.cv.height + r * 2;
      for (let i = 0; i < 20; i++) g.drawImage(pale, r + Math.cos((i / 20) * 2 * Math.PI) * r, r + Math.sin((i / 20) * 2 * Math.PI) * r);
      s = rings[name] = { cv, x: p.x - r, y: p.y - r };
    }
    const [x, y] = at(q, [0, 0]);
    c.save();
    c.translate(x, y);
    c.rotate(q.now[2]);
    c.scale(1 / m.a, 1 / m.a);
    c.drawImage(s.cv, s.x, s.y);
    c.restore();
  }
  function paint(c, W, H, U, k) {
    const there = S.has(PRE + 'fish');
    box.classList.toggle('bare', !there);
    if (!there) return void S.want(SHEET);
    if (gone > 0.6 || (gone >= 0 && k <= 0)) return;
    const now = [W, H, U, V.hero.home0 ? 1 : 0].join();
    if (key !== now) {
      key = now;
      lay();
    }
    // by day the sky is pale, and pale letters could not be read. Asking takes a while, so it is not asked every time
    if (TE.cut.ground && frames++ % 30 === 0) dark = !!TE.cut.pale(TE.cut.ground, W * 0.3, V.hz * H * 0.25, 90 * size, 'cream', W * 0.4);
    for (const q of all) hang(q);
    c.save();
    if (V.calm && gone >= 0) c.globalAlpha = k;
    const z = { units: 100, z: 'hero' };
    // The Moon has not been asked, so whatever would go across her face goes behind her
    const moon = V.moon.gone ? null : [V.moon.x * W, V.moon.y * H, V.moon.r * U * 1.01];
    all.forEach((q, i) => {
      const frame = q.letter ? (dark ? 1 : 0) : q.id === 'play' && !o.fresh ? 1 : 0,
        [x, y] = at(q, [0, 0]);
      if (over[q.id] && over[q.id].ring) ring(c, q, frame);
      S.draw(c, q.pic, x, y, 100 * q.k, { ...z, frame, u: x / W, turn: q.now[2] || 1e-4 });
      if (q.letter ? i !== 9 && i !== all.length - 1 : false) return;
      // its threads, and of the letters a whole row at once
      const row = q.letter ? all.slice(i === 9 ? 3 : 10, i + 1) : [q];
      c.save();
      if (i === 9) behind(c, moon);
      strings(c, row.flatMap(r => r.pins.map(p => up(r, p))));
      c.restore();
      if (q === by.guide) susan(c, moon);
    });
    c.restore();
  }

  /* ---------- whatever moves ---------- */
  function step(dt) {
    t += dt;
    if (gone >= 0) gone += dt;
    if (!her) return;
    dt = Math.min(dt, 0.04);
    for (const id in THREE) {
      const q = by[id],
        h = over[id] || {},
        to = (h.down ? 13 : h.hot || h.ring ? 6 : 0) * size;
      if (V.calm) {
        q.dip = to;
        continue;
      }
      q.dv += ((to - q.dip) * 210 - q.dv * 7.5) * dt;
      q.dip += q.dv * dt;
      q.tv += (-q.tip * 90 - q.tv * 3.2) * dt;
      q.tip += q.tv * dt;
    }
    // a letter that something hangs on goes down with it, a little
    for (const q of all) if (q.letter) q.pull = 0;
    for (const p of by.play.pins) p.to.pull = by.play.dip * 0.3;
    for (const id of ['settings', 'guide']) for (const p of by[id].pins) if (p.to.letter) p.to.pull = by[id].dip * 0.3;
    // every now and then she pulls at the end she is holding, looks at it, and is not satisfied
    her.wait -= dt;
    if (her.wait < 0) her.wait = 6.5;
    const pull = her.wait > 5.6 ? 1 : her.wait > 5.2 ? 0.2 : her.wait > 4.4 ? 1 : 0;
    her.tug = lerp(her.tug, V.calm ? 0 : pull, 1 - Math.exp(-dt * 9));
    // and she looks at whatever is being touched
    const id = Object.keys(over).find(n => over[n].hot || over[n].down) || Object.keys(over).find(n => over[n].ring),
      [x, y] = gone >= 0 ? [V.hero.x, V.hero.y - V.hero.size * 0.6] : id ? [by[id].x, by[id].y] : [by.guide.x + 60 * size, by.guide.y - 10 * size],
      d = Math.hypot(x - her.x, y - her.y) || 1,
      much = id || gone >= 0 ? 1 : 0.62;
    [x - her.x, y - her.y].forEach((v, i) => (look[i] = lerp(look[i], (v / d) * much, 1 - Math.exp(-dt * 11))));
  }

  /* ---------- the buttons ---------- */
  function kick(id, x) {
    const q = by[id];
    if (!q || V.calm) return;
    q.dv += 95 * size;
    if (x !== undefined) q.tv += clamp((x - q.x) / (150 * q.k), -1, 1) * 0.42;
  }
  T.looks.threads = {
    dress(b, opts) {
      box = b;
      o = opts;
      t = 0;
      gone = -1;
      key = '';
      frames = 0;
      buttons = {};
      box.classList.add('threads');
      for (const i of opts.items) {
        const el = document.createElement('button'),
          h = (over[i.id] = { hot: false, ring: false, down: false });
        el.type = 'button';
        el.dataset.id = i.id;
        el.textContent = i.text;
        el.onclick = () => opts.pick(i.id);
        el.onpointerenter = e => {
          if (e.pointerType === 'touch') return;
          h.hot = true;
          kick(i.id, e.clientX - V.cv.getBoundingClientRect().left);
        };
        el.onpointerleave = el.onpointercancel = () => (h.hot = h.down = false);
        el.onpointerdown = () => (h.down = true);
        el.onpointerup = () => (h.down = false);
        el.onfocus = () => {
          h.ring = el.matches(':focus-visible');
          if (h.ring) kick(i.id);
        };
        el.onblur = () => (h.ring = h.down = false);
        buttons[i.id] = el;
        box.append(el);
      }
      S.want(SHEET);
      S.want('susan');
    },
    over: paint,
    step,
    leave() {
      gone = 0;
      for (const id in over) over[id] = {};
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
