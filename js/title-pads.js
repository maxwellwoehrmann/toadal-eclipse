/* The menu on three lily pads (js/title.js has the contract).
   Three leaves float in front of him, each with its word cut out and laid on it. Behind him, on the far side, the name of the game stands in the water: the lower word has
   a leaf under every letter, as everybody has here, and the upper one stands on the lower one's heads, as they do as well when there are too many of them.
   Nowhere but in the garden are there lily pads: in every other pond the three are whatever one sits on there (KINDS), the same as in the life he is living.
   What is painted: workshop/paper/things/title-pads.js. The letters of the name are the ones the game writes it with (TE.cut), each painted once. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    T = TE.title,
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    at = TE.toads.at;
  const FLAT = 0.4, // how high a leaf is for its width
    HIS = 0.257; // and his own, which is further away
  // The name as TE.cut lays it: [sign, air before it, how it leans, a little up or down, size]. Without the arch, and the p stands on its tail
  const NAME = [
    [['T', 0, -1.6, 0, 1.06], ['o', -7, 1.4, 0, 1], ['a', 6, -1.4, 0, 1], ['d', 5, 1.2, 0, 1], ['\ue061', 6, 1.5, 0, 1], ['l', 7, -1.5, 0, 1]],
    [['E', 0, 1.2, 0, 1.06], ['c', 6.5, -1.6, 0, 1], ['\ue06c', 5, 1.3, 0, 1], ['\u0131', 6, -0.8, 0, 1], ['p', 6, 1.4, -26, 1], ['s', 7, -1.5, 0, 1], ['e', 5, 1.4, 0, 1]]
  ];

  // In the other places: which of the things there it is (a pond cuts them by a number, V.pad), and whether its word is of dark paper
  const KINDS = {
    drain: { play: [0.9, 0], settings: [0.34, 0], guide: [-0.5, 0] },
    golf: { play: [-0.5, 0], settings: [0.34, 0], guide: [0.9, 0] },
    forest: { play: [0.3, 1], settings: [0.34, 1], guide: [0.6, 1] },
    desert: { play: [0.28, 1], settings: [-0.5, 1], guide: [0.6, 1] },
    moat: { play: [-0.5, 0], settings: [0.34, 0], guide: [0, 0] },
    frozen: { play: [-0.5, 1], settings: [0, 1], guide: [0.9, 1] },
    tarn: { play: [0.28, 0], settings: [-0.5, 0], guide: [0.34, 0] }
  };
  const kind = p => (KINDS[TE.game.state.pond] || {})[p.id];

  const PLAIN = { '\ue061': 'a', '\ue06c': 'l', '\u0131': 'i' }; // the old look has another font, and that knows nothing of these
  // The leaves are the first thing anybody sees, and so is the Moon on the i
  TE.sheets.first('title-pads');
  TE.sheets.first('letters');

  // The letters may come later than he does. Then the name is measured and cut once more
  let font = 0;
  if (root.document && root.document.fonts && root.document.fonts.addEventListener) root.document.fonts.addEventListener('loadingdone', () => font++);

  let L = null, // where everything is
    pads = [],
    signs = [],
    going = 0, // for how long they have been on their way out
    box = null,
    wave = 0,
    next = 3;

  /* ---------- where everything is ---------- */
  const wide = (W, H) => W / H > 1.02;
  // He lies further back than he sits, and smaller, so that there is water in front of him.
  function hero(W, H) {
    const q = V.hero,
      side = wide(W, H),
      hz = V.hz * H,
      y = hz + (H - hz) * (side ? 0.46 : 0.385),
      o = { x: 0, y: 0, size: q.size },
      size = Math.min(side ? 0.72 : 0.92, (W * (side ? 0.15 : 0.29)) / at(q, 'leaf', o).rx),
      // whoever is tall, or has a pile of hats on, makes himself a little smaller, or nobody could read what stands behind him
      high = -at(q, 'top', o).y + (TE.toads.tall(q.hats) * q.size) / 100;
    return { y, size: size * clamp((y - hz + (side ? 0.05 : 0.012) * H) / (high * size), 0.8, 1) };
  }
  function layout(W, H, U) {
    const to = hero(W, H),
      q = V.hero,
      home = q.home0 && q.home0.W === W && q.home0.H === H ? q.home0 : q,
      p = { x: home.x, y: to.y, size: home.size * to.size },
      lf = at(q, 'leaf', p),
      foot = lf.y + lf.rx * HIS,
      hz = V.hz * H,
      side = wide(W, H),
      room = H - foot,
      key = [W, H, V.dpr, q.id, Math.round(p.size), font].join();
    if (L && L.key === key) return;
    L = { key, W, H, U, hz, side, foot, x: p.x, y: p.y };
    if (side) {
      const s = Math.min(room * 0.44 / FLAT, W * 0.2);
      set('play', p.x - s * 0.03, foot + room * 0.53, s);
      set('settings', p.x - s * 1.72, foot + room * 0.34, s * 0.68);
      set('guide', p.x + s * 1.66, foot + room * 0.39, s * 0.62);
    } else {
      const s = Math.min(W * 0.385, room * 0.29 / FLAT);
      set('play', W * 0.5, foot + s * FLAT * 1.02, s);
      set('settings', W * 0.265, foot + s * FLAT * 2.62, Math.min(s * 0.68, W * 0.245));
      set('guide', W * 0.76, foot + s * FLAT * 2.52, Math.min(s * 0.6, W * 0.215));
    }
    name(W, H, U, hz, side);
    place();
  }
  function set(id, x, y, s) {
    const p = pads.find(q => q.id === id);
    if (p) Object.assign(p, { x, y, s });
  }
  // The buttons lie over the leaves, as far as those go.
  function place() {
    for (const p of pads) {
      const w = p.s * 2.02,
        h = Math.max(46, p.s * 2 * FLAT * 1.04);
      Object.assign(p.b.style, { left: p.x - w / 2 + 'px', top: p.y - h / 2 + 'px', width: w + 'px', height: h + 'px' });
    }
  }

  /* ---------- the name ---------- */
  function name(W, H, U, hz, side) {
    const c = V.c || V.cv.getContext('2d'),
      em = 125, // that is how large the letters are written for a figure of 100
      rows = NAME.map(word => {
        let x = 0;
        const l = word.map(([sign, gap, turn, up, k]) => {
          const ch = TE.sheets.any ? sign : PLAIN[sign] || sign;
          const w = (TE.cut.width(c, ch, 1000) / 1000) * em * k;
          x += gap;
          const s = { ch, x, w, turn, up, k };
          x += w;
          return s;
        });
        return { l, long: x };
      });
    signs = [];
    const y = hz + (H - hz) * (side ? 0.045 : 0.05),
      m = V.moon,
      r = m.r * Math.min(W, H * 1.15);
    let z = Math.min((W - 44) / rows[1].long, (side ? H * 0.166 : H * 0.13) / 100);
    // it is of the same paper as the Moon: the end of the upper word stays clear of her
    if (y - 212 * z < m.y * H + r) z = Math.max(z * 0.7, Math.min(z, (m.x * W - r - U * 0.012 - W / 2) / (rows[0].long / 2)));
    stand(rows[0], W / 2 - 4 * z, y - 104 * z, z, 1);
    stand(rows[1], W / 2, y, z, 0);
    L.z = z;
    L.line = y;
  }
  function stand(r, mid, y, z, row) {
    for (const s of r.l) signs.push({ ...s, X: mid + (s.x + s.w / 2 - r.long / 2) * z, Y: y + s.up * z, z, row, n: signs.length, cv: null });
  }
  // One letter, on a canvas of its own, with its foot in the middle of the lower edge.
  let ready = '';
  TE.lost.on(() => ((ready = ''), pads.forEach(p => (p.own = p.wet = null))));
  function cut(s) {
    const d = V.dpr,
      m = 8,
      w = Math.ceil(s.w * s.z + m * 2),
      tall = Math.ceil(s.z * 128 + m),
      cv = document.createElement('canvas'),
      c = cv.getContext('2d'),
      low = Math.ceil(s.z * 32 + m);
    cv.width = w * d;
    cv.height = (tall + low) * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    TE.cut.text(c, m, tall, s.ch === '\u0131' && !TE.sheets.has('title.dot.moon') ? 'i' : s.ch, 125 * s.z * s.k, 'cream', { align: 'left', pale: L.pale });
    if (s.ch === '\u0131') TE.sheets.draw(c, 'title.dot.moon', m + s.w * s.z * 0.5, tall - 91 * s.z, 30.4 * s.z) && V.moon.gone && TE.sheets.draw(c, 'title.dot.eaten', m + s.w * s.z * 0.5, tall - 91 * s.z, 30.4 * s.z);
    Object.assign(s, { cv, cw: w, ch0: tall, low });
  }

  /* ---------- painting ---------- */
  const light = () => (TE.paperPond.now && TE.paperPond.now.light) || '#7ba797';
  // A sliver of light lying round a leaf, from one angle to another: nothing at its ends, w in the middle.
  function sliver(c, x, y, rx, ry, a, b, w) {
    const n = 12;
    c.beginPath();
    for (let i = 0; i <= n; i++) c.lineTo(x + Math.cos(lerp(a, b, i / n)) * rx, y + Math.sin(lerp(a, b, i / n)) * ry);
    for (let i = n; i >= 0; i--) {
      const t = i / n,
        u = lerp(a, b, t),
        k = Math.sin(Math.PI * t) ** 0.7 * w;
      c.lineTo(x + Math.cos(u) * (rx + k), y + Math.sin(u) * (ry + k * 0.7));
    }
    c.fill();
  }
  const bob = (q, t) => (V.calm ? 0 : Math.sin(t * q.beat + q.off));

  function under(c, W, H, U) {
    layout(W, H, U);
    const now = [TE.sheets.has('title.dot.moon'), !!TE.cut.paper, V.moon.gone, (L.pale = TE.cut.ground && TE.cut.pale(TE.cut.ground, W * 0.25, L.hz, 100 * L.z, 'cream', W * 0.2) ? 1 : 0)].join() + L.key;
    if (now !== ready) {
      ready = now;
      signs.forEach(s => (s.cv = null));
    }
    // First what floats, then what stands on it. When he moves the wave takes the feet from under them, those next to him first, and down they go
    const all = 236 * L.z; // so far, and there is nothing left of either word
    for (const s of signs) {
      if (!s.cv) cut(s);
      const far = Math.abs(s.X - L.x) / W;
      s.down = going ? Math.pow(ramp(going, 0.03 + 0.3 * far, 0.36 + 0.3 * far), 1.5) * all : 0;
      s.dy = (V.calm ? 0 : Math.sin(V.t * 1.1 - far * 14) * 1.7 * Math.max(1, U / 900)) + s.down;
      s.lean = s.turn + (V.calm ? 0 : Math.sin(V.t * 0.8 + s.n * 1.7) * 0.8);
      const k = 1 - ramp(s.down, 0, all * 0.6);
      if (!s.row && k > 0.05) V.pad(c, s.X, L.line + s.dy - s.down, Math.max(s.w * 0.56, 17) * s.z * k, s.n * 0.37 + 0.2, 'far');
    }
    if (going) {
      c.save();
      c.beginPath();
      c.rect(0, 0, W, L.line);
      c.clip();
    }
    for (const s of signs) {
      if (s.Y + s.dy - s.ch0 > L.line + 9) continue;
      c.save();
      c.translate(s.X, s.Y + s.dy);
      c.rotate((s.lean * Math.PI) / 180);
      c.drawImage(s.cv, -s.cw / 2, -s.ch0, s.cw, s.ch0 + s.low);
      c.restore();
    }
    if (going) c.restore();
  }

  // What one sits on in this pond, with the word on it, all on one canvas: { key, cv, z }. Nothing in the garden, that has leaves of its own.
  function made(p) {
    const N = TE.paperPond.now,
      it = kind(p);
    if (!it || !N || !N.kind.pad || !TE.cut.ground) return null;
    const z = Math.ceil(p.s / 8) * 8,
      half = N.q.b && N.q.k > 0.5 ? N.q.b : N.q.a,
      key = [N.pond, half, z, V.dpr, font, p.text, !!TE.cut.paper].join();
    if (p.own && p.own.key === key) return p.own;
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d');
    cv.width = Math.ceil(z * 2.6 * V.dpr);
    cv.height = Math.ceil(z * 1.5 * V.dpr);
    c.setTransform(V.dpr, 0, 0, V.dpr, cv.width / 2, z * 0.78 * V.dpr);
    V.pad(c, 0, 0, z, it[0], 'near');
    const high = Math.min(z * 0.44, (z * 136) / TE.cut.width(c, p.text, 100));
    c.scale(1, 0.86); // it lies there
    TE.cut.text(c, 0, high * 0.36, p.text, high, 'cream', { pale: it[1] });
    return (p.own = { key, cv, z });
  }
  // The same leaf with some water over it: its own picture, dyed with what lies on top. Kept until the hour or the size is another.
  function drowned(p, id, s, own) {
    const [z, col] = [own ? own.z : Math.ceil(s / 8) * 8, TE.paperPond.now ? TE.paperPond.now.key : ''],
      key = [own ? own.key : id, z, V.dpr, Math.round(V.t / 90), col].join();
    if (p.wet && p.wet.key === key) return p.wet;
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d');
    cv.width = own ? own.cv.width : Math.ceil(z * 2.3 * V.dpr);
    cv.height = own ? own.cv.height : Math.ceil(z * 1.3 * V.dpr);
    c.setTransform(V.dpr, 0, 0, V.dpr, cv.width / 2, z * 0.78 * V.dpr);
    if (own) laid(c, own);
    else if (!TE.sheets.draw(c, id, 0, 0, z, { units: 100, z: 'hero', u: 0.5 })) return null;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = 0.74;
    c.fillStyle = TE.light.veiled('#1b4753', 'hero');
    c.fillRect(0, 0, cv.width, cv.height);
    return (p.wet = { key, cv, z });
  }

  const laid = (c, q) => c.drawImage(q.cv, -q.cv.width / 2 / V.dpr, -q.z * 0.78, q.cv.width / V.dpr, q.cv.height / V.dpr);

  // The leaves, in front of everything, the reeds as well.
  function leaves(c, W, H, U) {
    if (!L || !T.on || T.stage === '' || !pads.length) return;
    for (const p of pads) {
      if (p.gone) continue;
      const id = 'title.pads.' + p.art,
        own = made(p),
        b = bob(p, V.t),
        s = p.s * (1 + 0.035 * p.tip - 0.06 * clamp(p.dip)),
        x = p.x + p.dx + (V.calm ? 0 : Math.sin(V.t * p.beat * 0.43 + p.off * 2) * p.s * 0.012),
        y = p.y + p.dy + b * p.s * 0.012 + p.dip * p.s * 0.03,
        rx = s * 1.02,
        ry = s * FLAT * 1.02,
        deep = soft(ramp(p.dip, 0.28, 1.35)),
        o = { units: 100, z: 'hero', u: x / W },
        w = p.s * 0.018 + 1;
      if (!own && !TE.sheets.has(id)) {
        // it is on its way, or it never comes: then one like all the others, with the word on it
        const it = kind(p);
        if (!it && TE.sheets.coming(id)) continue;
        V.pad(c, x, y, rx, it ? it[0] : 0.3 * p.beat, 'near');
        TE.cut.text(c, x, y + p.s * 0.1, p.text, p.s * 0.36, 'cream', { pale: it ? it[1] : 0 });
        continue;
      }
      // where it touches the water
      c.fillStyle = light();
      for (const [m, l] of p.rim) sliver(c, x, y + p.s * 0.02, rx * (1.07 + 0.02 * b), ry * (1.12 + 0.02 * b), m - l, m + l, w);
      // and somebody is about to choose it: there is the light of the Moon all round it
      if (p.lit > 0.02) {
        c.fillStyle = '#efdfae';
        for (const [m, l, far] of [[1.75, 1.02, 0], [0.12, 0.44, 0.03], [3.5, 0.46, 0.02], [4.75, 0.5, 0.02]]) sliver(c, x, y + p.s * 0.015, rx * (1.06 + 0.07 * p.lit + far), ry * (1.1 + 0.13 * p.lit + far), m - l * p.lit, m + l * p.lit, w * 1.15);
      }
      if (!own) TE.sheets.draw(c, id + '.shadow', x - p.s * 0.02 * (1 - deep), y + p.s * 0.034 * (1 - deep), s, { ...o, alpha: 0.5 * (1 - deep) });
      c.save();
      c.translate(x, y);
      c.rotate(p.tilt + (V.calm ? 0 : Math.sin(V.t * p.beat * 0.8 + p.off + 1) * 0.011));
      const tall = 1 + 0.02 * b + 0.1 * p.tip;
      if (deep > 0.01) {
        // somebody is standing on it: the water comes over it from the front, and as far as it has come one sees the leaf through it
        const q = drowned(p, id, s, own),
          k = s / (q ? q.z : 1),
          line = ry * (1.25 - 2.5 * deep);
        if (q) {
          c.save();
          c.scale(k, k * tall);
          laid(c, q);
          c.restore();
        }
        const side = Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(0, line / ry), 2))) * rx,
          low = ry * 0.22;
        c.fillStyle = light();
        if (side > 0 && line < ry) {
          c.beginPath();
          c.ellipse(0, line - low, rx * 1.1, low * 1.35 + w, 0, 0, Math.PI);
          c.ellipse(0, line - low, rx * 1.1, low * 1.35, 0, Math.PI, 0, true);
          c.save();
          c.clip();
          c.beginPath();
          c.ellipse(0, 0, rx, ry * tall, 0, 0, TAU);
          c.fill();
          c.restore();
        }
        c.beginPath();
        c.rect(-s * 1.2, -s * 1.5, s * 2.4, s * 1.5 + line - low);
        c.ellipse(0, line - low - 0.5, rx * 1.1, low * 1.35, 0, 0, Math.PI);
        c.clip();
      }
      c.scale(1, tall);
      if (deep < 1 && own) {
        c.scale(s / own.z, s / own.z);
        laid(c, own);
      } else if (deep < 1) TE.sheets.draw(c, id, 0, 0, s, o);
      c.restore();
    }
  }
  V.join('top', (c, W, H, U) => T.on && T.looks[T.look] === look && leaves(c, W, H, U));

  /* ---------- what moves ---------- */
  const ring = (p, k = 1) => V.rings.push({ x: p.x + p.dx, y: p.y + p.dy, t: 0, r: p.s * k });
  function step(dt) {
    if (!L) return;
    dt = Math.min(dt, 0.05);
    for (const p of pads) {
      const want = p.down ? 0.74 : p.over ? 0.12 : 0,
        tip = p.over || p.down ? 1 : 0;
      if (V.calm && !going) {
        p.dip = want;
        p.lit = p.tip = tip;
        continue;
      }
      // a leaf with some water under it: it comes back up, and a little too far
      p.v += ((want - p.dip) * 150 - p.v * 11) * dt;
      p.dip += p.v * dt;
      p.lit += (tip - p.lit) * Math.min(1, dt * 11);
      p.tip += (tip - p.tip) * Math.min(1, dt * 9);
    }
    if (going) {
      going += dt;
      for (const p of pads) {
        const t = ramp(going, p.wait, 0.56),
          k = t * t * (2 - t) * 0.6 + t * 0.4;
        p.dx = p.to[0] * k;
        p.dy = p.to[1] * k + Math.sin(t * 9) * p.s * 0.05 * (1 - t);
        p.tilt = p.roll * Math.sin(t * 5) * (1 - t * 0.4);
        if (going > 0.56) p.gone = true;
      }
      return;
    }
    // now and then one of them bobs by itself
    if (V.calm) return;
    next -= dt;
    if (next < 0) {
      next = 2.6 + ((wave * 7) % 5) * 0.5;
      const p = pads[wave++ % 3];
      p.v += 1.5;
      ring(p, 0.86);
    }
  }
  function leave() {
    going = 0.001;
    const { W, H } = L;
    for (const p of pads) {
      p.over = p.down = false;
      p.b.blur();
      if (p.id === 'play') Object.assign(p, { to: [-p.s * 0.1, H - p.y + p.s * 0.9], wait: 0.1, roll: -0.09, v: 9 });
      else Object.assign(p, { to: [p.x < L.x ? -p.x - p.s * 1.3 : W - p.x + p.s * 1.3, (H - p.y) * 0.4], wait: 0.03, roll: p.x < L.x ? -0.16 : 0.16 });
    }
    // he has moved, and all the water with him
    for (const [t, r] of [[0.1, 0.2], [0, 0.32], [-0.1, 0.46]]) V.rings.push({ x: L.x, y: L.y, t, r: L.U * r });
  }

  /* ---------- the buttons ---------- */
  function dress(to, o) {
    box = to;
    L = null;
    going = 0;
    ready = '';
    pads = o.items.map((it, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'onpad';
      b.dataset.id = it.id;
      b.setAttribute('aria-label', it.text);
      const p = { id: it.id, text: it.text, art: it.id === 'play' && o.fresh ? 'new' : it.id, b, x: 0, y: 0, s: 1, dx: 0, dy: 0, dip: 0, v: 0, lit: 0, tip: 0, tilt: 0, beat: [0.92, 1.13, 1.27][i], off: [0, 2.1, 4.4][i], rim: [[[2.2, 0.42], [0.72, 0.26]], [[1.35, 0.5], [2.9, 0.2]], [[2.45, 0.24], [1.2, 0.44]]][i] };
      const over = v => () => {
        const on = v && (v === 1 || b.matches(':focus-visible'));
        if (on && !p.over) {
          p.v += 1.2;
          if (!V.calm) ring(p, 0.9);
        }
        p.over = on || (v !== 1 && b.matches(':hover') && !touched);
      };
      let touched = false;
      b.addEventListener('pointerenter', e => {
        touched = e.pointerType === 'touch';
        over(1)();
      });
      b.addEventListener('pointerleave', () => {
        p.down = false;
        p.over = b.matches(':focus-visible');
      });
      b.addEventListener('focus', over(2));
      b.addEventListener('blur', () => ((p.over = b.matches(':hover') && !touched), (p.down = false)));
      b.addEventListener('pointerdown', () => (p.down = true));
      for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => (p.down = false));
      b.onclick = () => {
        if (!V.calm) {
          p.v += 13; // somebody has stepped on it
          ring(p, 1.05);
        }
        o.pick(it.id);
      };
      to.append(b);
      return p;
    });
  }
  const look = (T.looks.pads = { dress, hero, under, step, leave });
})(typeof window !== 'undefined' ? window : globalThis);
