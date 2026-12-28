/* The words lie on the water in front of him, as a mirage does: every line is a word that has been cut once into strips, the way the Moon's road is cut into slivers, and the strips
   slide against each other. All of it lies in one plane, so what is nearer is larger and wider apart. He breathes, a ring runs out from under his pad, and one word after the other
   shivers as it passes. Where the pointer is the water is calm: the strips close up, and the word is of one piece.
     words        what lies there: { text, x, y (its foot), z (how large), flat, strips, whole }.   arrange() finds the places, cut() cuts
     k            of a word: 0 it swims, 1 it is still. of the menu: 1, and down to 0 while it goes (js/title.js) */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    T = TE.title,
    FONT = '"Bagel Fat One","Baloo 2",sans-serif',
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    any = n => ((n = Math.sin(n * 127.1 + 11.7) * 43758.5453), n - Math.floor(n)); // always the same one
  const PAPERS = ['#f1e2b4', '#e6d39d', '#efdfae', '#dccb98', '#f4e7bd'], // cream, and what is left when she looks away for a moment
    STRAW = ['#d8c27c', '#c9b572', '#dcc98a', '#cfbb78', '#d8c27c'],
    SHADE = 'rgba(4,14,20,.72)';
  let box = null,
    items = [],
    words = [],
    glints = [],
    deep = null, // the sheet of deep water everything lies on
    known = '', // for which window all this has been cut
    asked = '', // and for which one it should be, since when
    since = 0,
    font = false, // whether its letters are here
    pad = { x: 0, y: 0, r: 1 },
    gone = 0; // seconds since somebody has chosen

  const tall = (W, H) => H / W > 1.25,
    make = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });

  /* ---------- where everything lies ---------- */
  // Elsewhere he lies on a stone or on ice, and that comes further down into the picture than a leaf: so he lies a little higher, and the words stay where they are.
  const raised = U => (TE.game.state.pond === 'garden' ? 0 : U * 0.034);
  function hero(W, H, U) {
    const hz = V.hz * H,
      up = raised(U);
    return tall(W, H) ? { x: W * 0.5, y: hz + (H - hz) * 0.19 - up, size: 0.86 } : { x: W * 0.5, y: hz + (H - hz) * 0.235 - up, size: 0.78 };
  }
  // how much wider things are down there than at the line `at`. She is a long way off, so it is gentle
  const wider = (y, at, H) => {
    const far = V.hz * H - H * 0.26;
    return (y - far) / (at - far);
  };
  const ruler = make(1, 1).getContext('2d');
  const LOOSE = 0.055, // letters a little apart, in parts of their size: strips that slide must not run into each other
    write = (c, z) => {
      c.font = `${z}px ${FONT}`;
      c.letterSpacing = (z * LOOSE).toFixed(2) + 'px';
    },
    long = (text, z) => (write(ruler, z), ruler.measureText(text).width - z * LOOSE);

  function arrange(W, H, U) {
    const at = hero(W, H, U),
      size = V.hero.size,
      top = at.y + raised(U) * 1.15 + size * (tall(W, H) ? 0.3 : 0.26),
      room = H * 0.985 - top,
      name = (id, text, u, cap, flat, most, dx = 0, ink = PAPERS, n = 9) => {
        // cap: how high a capital stands on the picture, as a share of the room there is
        const z = Math.min((cap * room) / (0.74 * flat), most / long(text, 1000) * 1000);
        return { id, text, x: W * 0.5 + dx, y: top + room * u, z, flat, ink, n };
      };
    pad = { x: at.x, y: at.y - size * 0.04, r: size * 1.5 };
    const play = items[0].text;
    if (tall(W, H)) {
      const w = W * 0.7;
      words = [
        name('', 'Toadal', 0.175, 0.157, 0.66, w, 0, PAPERS, 9),
        name('', 'Ecl\u0131pse', 0.42, 0.157, 0.66, w, 0, PAPERS, 9),
        name('play', play, 0.685, 0.155, 0.72, w * 0.94, 0, PAPERS, 8),
        name('settings', 'Settings', 0.915, 0.1, 0.8, W * 0.35, -W * 0.145, STRAW, 5),
        name('guide', 'Guide', 0.915, 0.1, 0.8, W * 0.235, W * 0.2, STRAW, 5)
      ];
    } else {
      words = [
        name('', 'Toadal Ecl\u0131pse', 0.34, 0.27, 0.62, W * 0.66, 0, PAPERS, 10),
        name('play', play, 0.695, 0.225, 0.68, W * 0.36, 0, PAPERS, 9),
        name('settings', 'Settings', 0.94, 0.135, 0.74, W * 0.2, -W * 0.115, STRAW, 6),
        name('guide', 'Guide', 0.94, 0.135, 0.74, W * 0.16, W * 0.13, STRAW, 6)
      ];
    }
  }

  /* ---------- the scissors ---------- */
  // what lies in the mask, of one paper
  function tint(mask, col, dx = 0, dy = 0) {
    const cv = make(mask.width, mask.height),
      c = cv.getContext('2d');
    c.drawImage(mask, dx, dy);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col;
    c.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }
  // a mask becomes paper: the shadow, the edge that has the light, the paper itself and its grain. bands: [y, height, colour]
  function paperOf(mask, d, lift, bands) {
    const cv = make(mask.width, mask.height),
      c = cv.getContext('2d'),
      face = make(mask.width, mask.height),
      q = face.getContext('2d');
    for (const [y, h, col] of bands) {
      q.fillStyle = col;
      q.fillRect(0, y, face.width, h);
    }
    if (TE.cut.paper) {
      const p = q.createPattern(TE.cut.paper, 'repeat');
      p.setTransform(new DOMMatrix([d / 2, 0, 0, d / 2, 0, 0]));
      q.globalCompositeOperation = 'overlay';
      q.globalAlpha = 0.6;
      q.fillStyle = p;
      q.fillRect(0, 0, face.width, face.height);
      q.globalAlpha = 1;
    }
    q.globalCompositeOperation = 'destination-in';
    q.drawImage(mask, 0, 0);
    c.drawImage(tint(mask, SHADE), -0.68 * lift * d, 0.73 * lift * d);
    c.drawImage(tint(mask, '#fbf5df'), 0.5 * d, -0.55 * d);
    c.drawImage(face, 0, 0);
    return cv;
  }
  function cut(w, W, H, seed) {
    const d = V.dpr,
      z = w.z * d,
      f = w.flat;
    write(ruler, z);
    const m = ruler.measureText(w.text),
      up = Math.ceil((m.actualBoundingBoxAscent + z * (w.text.includes('\u0131') ? 0.2 : 0.05)) * f),
      down = Math.ceil((m.actualBoundingBoxDescent + z * 0.02) * f),
      len = m.width - z * LOOSE,
      edge = Math.ceil(z * 0.12) + 4,
      tw = Math.ceil(len + edge * 2),
      th = up + down,
      mid = w.y - ((up - down) / 2 / d) * 0.9,
      wide = y => wider(w.y + (y - up) / d, mid, H); // y in dots, from the top of the word
    // the word, flat, in black and white
    const flat = make(tw, th),
      q = flat.getContext('2d');
    q.setTransform(1, 0, 0, f, edge, up);
    write(q, z);
    q.fillText(w.text, 0, 0);
    const dot = w.text.indexOf('\u0131');
    if (dot >= 0) {
      // the Moon is the dot on the i, and here she is again
      const x = ruler.measureText(w.text.slice(0, dot)).width + (ruler.measureText('\u0131').width - z * LOOSE) / 2,
        r = z * 0.125;
      q.beginPath();
      for (let i = 0; i < 17; i++) q.lineTo(x + Math.cos((i / 17) * TAU) * r * (1 + 0.05 * any(i + seed)), -z * 0.835 + Math.sin((i / 17) * TAU) * r * (1 + 0.05 * any(i * 3 + seed)));
      q.fill();
    }
    // Where the scissors go: along the foot of the letters and along the top of the small ones, or an o loses its bottom to a crumb; and between those evenly, but not too evenly
    const small = Math.round(up - (ruler.measureText('o').actualBoundingBoxAscent + z * 0.012) * f),
      foot = Math.min(th, Math.round(up + z * 0.022 * f)),
      lines = [0];
    for (const [a, b] of [[0, small], [small, foot], [foot, th]]) {
      const n = b - a < z * f * 0.05 ? 0 : Math.max(1, Math.round((w.n * (b - a)) / th));
      for (let i = 1; i <= n; i++) lines.push(a + ((b - a) * (i + (i < n ? (any(i * 7 + a + seed) - 0.5) * 0.22 : 0))) / n);
    }
    lines[lines.length - 1] = th;
    w.n = lines.length - 1;
    const pitch = th / w.n,
      gap = Math.max(d * 0.7, pitch * 0.12),
      out = Math.ceil(Math.max(Math.abs(w.x - pad.x) * d, 0) * 0.2 + tw * 0.14) + 4,
      cw = tw + out * 2,
      by = Math.ceil(4 * d + pitch * 0.3),
      row = (c, from, y, to) => {
        // one row of dots, as wide as it is so far down, and as far to the side
        const s = wide(y + 0.5);
        c.drawImage(from, 0, y, tw, 1, cw / 2 - (tw * s) / 2 + (w.x - pad.x) * d * (s - 1), to, tw * s, 1);
      };
    // the same word with its sides taken in, more and more: that makes the points at both ends of a strip
    const taken = new Map(),
      takeIn = e => {
        if (!e) return flat;
        if (!taken.has(e)) {
          const cv = make(tw, th),
            c = cv.getContext('2d');
          c.drawImage(flat, e, 0);
          if (e > 0) c.globalCompositeOperation = 'destination-in';
          c.drawImage(flat, -e, 0);
          taken.set(e, cv);
        }
        return taken.get(e);
      };
    const cells = [],
      n = w.n;
    let high = 0;
    for (let i = 0; i < n; i++) {
      const y0 = lines[i],
        y1 = lines[i + 1],
        h = Math.ceil(y1 - y0 + by * 2);
      cells.push({ y0, y1, at: high, h });
      high += h;
    }
    const mask = make(cw, high),
      c = mask.getContext('2d'),
      wave = (i, x) => (i === 0 || i === n ? 0 : (any(i * 31 + Math.round(x) * 5 + seed) - 0.5) * pitch * 0.3), // the scissors do not go along a ruler
      pts = Math.max(4, Math.round(cw / (z * 0.8)));
    cells.forEach((q, i) => {
      c.save();
      c.beginPath();
      const o = q.at + by - q.y0;
      for (let j = 0; j <= pts; j++) c.lineTo((cw * j) / pts, o + lines[i] + wave(i, j) + gap / 2);
      for (let j = pts; j >= 0; j--) c.lineTo((cw * j) / pts, o + lines[i + 1] + wave(i + 1, j) - gap / 2);
      c.clip();
      const tip = Math.min(q.y1 - q.y0, z * 0.1) * 0.55;
      for (let y = Math.max(0, Math.floor(q.y0 - pitch * 0.2)); y < Math.min(th, Math.ceil(q.y1 + pitch * 0.2)); y++) {
        const u = clamp(Math.abs(((y + 0.5 - q.y0) / (q.y1 - q.y0)) * 2 - 1 - (any(i + seed) - 0.5) * 0.5));
        row(c, takeIn(Math.round(tip * (u * u - 0.14))), y, o + y);
      }
      c.restore();
    });
    const lift = clamp(1 + w.z * 0.014, 1.2, 2.6);
    w.cv = paperOf(mask, d, lift, cells.map((q, i) => [q.at, q.h, w.ink[(i * 2 + seed) % 5]]));
    w.strips = cells.map(q => ({ at: q.at, h: q.h, y: w.y + ((q.y0 + q.y1) / 2 - up) / d }));
    // and the whole of it, for when the water is still
    const one = make(cw, th + by * 2),
      k = one.getContext('2d');
    for (let y = 0; y < th; y++) row(k, flat, y, y + by);
    w.whole = paperOf(one, d, lift * 1.25, [[0, one.height, w.ink === STRAW ? '#e6d59a' : '#f7ebc4']]);
    w.wy = w.y - (up + by) / d;
    w.cw = cw;
    w.box = [w.x - len / d / 2, w.y - up / d, len / d, th / d];
    w.gap = gap / (pitch - gap);
  }

  // Loose slivers of the same paper, round every word: there it comes and goes
  const SHAPES = [
    [[-0.5, 0.05], [-0.22, -0.36], [0.12, -0.5], [0.5, -0.08], [0.2, 0.36], [-0.16, 0.5]],
    [[-0.5, -0.06], [-0.1, -0.5], [0.28, -0.34], [0.5, 0.1], [0.06, 0.5], [-0.3, 0.3]],
    [[-0.5, 0.12], [-0.3, -0.24], [0.02, -0.46], [0.36, -0.4], [0.5, 0], [0.24, 0.42], [-0.08, 0.34]]
  ];
  function scatter() {
    glints = [];
    words.forEach((w, i) => {
      const [x, y, l, h] = w.box,
        t = h / w.n,
        add = (gx, gy, gl, n, p) => glints.push({ w, x: gx, y: gy, l: gl, t: t * lerp(0.42, 0.62, any(n + 3)), n: n % 3, p, a: any(n * 13) * TAU });
      for (let j = 0; j < w.n; j++) {
        // at both ends, longest in the middle of the line
        const u = (j + 0.5) / w.n,
          s = wider(y + h * u, y + h / 2, V.H),
          half = (l / 2) * s,
          off = (w.x - pad.x) * (s - 1),
          reach = w.z * lerp(0.16, 0.5, Math.sin(u * Math.PI)) * (w.id === 'play' || !w.id ? 1.25 : 0.7);
        for (const side of [-1, 1]) {
          const n = i * 100 + j * 7 + side * 3 + 5;
          if (any(n) < 0.3) continue;
          const gl = reach * lerp(0.6, 1.15, any(n + 1));
          add(w.x + off + side * (half + w.z * 0.17 + gl * 0.5 + any(n + 2) * w.z * 0.2), y + h * u, gl, Math.abs(n), any(n + 4) > 0.55 ? 1 : 0);
        }
      }
    });
  }

  // the near water, a sheet of its own, so that there is always something dark behind the words, at noon and in the Moon's road
  const mixed = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
  const light = col => [1, 3, 5].reduce((sum, i, n) => sum + (parseInt(col.slice(i, i + 2), 16) / 255) ** 2.2 * [0.21, 0.72, 0.07][n], 0);
  function sheet(W, H) {
    const l = TE.cut.ground && TE.cut.ground.light,
      now = (l && (l.sheets ? l.sheets[4] : l.water && l.water[2])) || '#1c4254';
    if (deep && deep.W === W && deep.H === H && deep.of === now && deep.paper === TE.cut.paper) return deep;
    const d = V.dpr,
      side = 14,
      top = pad.y - pad.r * 0.1,
      hang = H - top,
      cv = make((W + side * 2) * d, hang * d + 2),
      c = cv.getContext('2d'),
      grain = TE.cut.paper && c.createPattern(TE.cut.paper, 'repeat');
    c.scale(d, d);
    if (grain) grain.setTransform(new DOMMatrix([0.9, 0, 0, 0.5, 0, 0]));
    // [how deep the water is there, where it begins, and how it goes up and down on the way across]
    [
      [0.3, 0, [0.34, 0.2, 0.24, 0.1, 0.12, 0, 0.06, 0.05, 0.16, 0.13, 0.27, 0.22], pad.r * 0.55],
      [0.62, words[tall(W, H) ? 1 : 0].y - top + H * 0.012, [0.1, 0.3, 0.26, 0.5, 0.42, 0.72, 0.66, 1, 0.8, 0.86, 0.45, 0.5], H * 0.05]
    ].forEach(([k, y0, wave, high], n) => {
      while (k < 0.9 && light(mixed(now, '#0e2834', k)) > 0.04) k += 0.05; // cream has to be read on it at any hour
      const col = mixed(now, '#0e2834', k),
        edge = wave.map((v, i) => [lerp(-20, W + side * 2 + 20, i / (wave.length - 1)), 3 + y0 + v * high]),
        line = (dx, dy) => {
          c.beginPath();
          c.moveTo(-40, hang + 40);
          edge.forEach(([x, y], i) => {
            if (!i) return c.lineTo(x + dx, y + dy);
            const [px, py] = edge[i - 1];
            c.bezierCurveTo(px + (x - px) * 0.45 + dx, py + dy, px + (x - px) * 0.55 + dx, y + dy, x + dx, y + dy);
          });
          c.lineTo(W + 80, hang + 40);
        };
      c.save();
      line(0.6, -1);
      c.fillStyle = mixed(now, '#8fc0b4', n ? 0.2 : 0.42);
      c.fill();
      line(0, 0);
      c.fillStyle = col;
      c.fill();
      c.clip();
      // strokes of the roller, level, as on all the water
      for (let i = n * 200; i < n * 200 + 90; i++) {
        const y = any(i) * hang,
          l = W * lerp(0.2, 0.8, any(i + 50)),
          x = lerp(-0.2, 0.9, any(i + 90)) * W;
        c.globalAlpha = 0.05 + 0.07 * any(i + 7);
        c.fillStyle = i % 2 ? mixed(col, '#4f8f97', 0.6) : '#061822';
        c.beginPath();
        c.ellipse(x + l / 2, y, l / 2, lerp(0.8, 5, any(i + 20)), 0, 0, TAU);
        c.fill();
      }
      if (grain) {
        c.globalCompositeOperation = 'overlay';
        c.globalAlpha = 0.4;
        c.fillStyle = grain;
        c.fillRect(0, 0, W + side * 2, hang);
      }
      c.restore();
    });
    return (deep = { cv, ring: mixed(now, '#8fc0b4', 0.4), W, H, of: now, paper: TE.cut.paper, x: -side, y: top, w: W + side * 2, h: cv.height / d });
  }

  /* ---------- once for every window ---------- */
  function ready(W, H, U) {
    font = font || document.fonts.check(`40px ${FONT}`);
    const key = [W, H, V.dpr, font, !!TE.cut.paper, Math.round(V.hero.size), raised(U)].join();
    if (key === known) return;
    if (T.stage === 'waking' && known) return; // he grows while he comes nearer, and that is no reason to cut anything
    if (key !== asked) [asked, since] = [key, V.t];
    if (known && V.t - since < 0.12) return; // somebody is still pulling at the window
    known = key;
    if (!font) document.fonts.load(`40px ${FONT}`);
    const was = words;
    arrange(W, H, U);
    words.forEach((w, i) => {
      w.k = was[i] ? was[i].k : 0;
      cut(w, W, H, i + 2);
    });
    scatter();
    deep = null;
    for (const w of words)
      if (w.id) {
        const b = box.querySelector(`[data-id=${w.id}]`),
          [x, y, l, h] = w.box,
          more = Math.max(6, (46 - h) / 2);
        w.b = b;
        Object.assign(b.style, { left: x - 12 + 'px', top: y - more + 'px', width: l + 24 + 'px', height: h + more * 2 + 'px' });
      }
  }

  /* ---------- a frame ---------- */
  // How far the ring is that his breath sends out, and how much is left of it. It leaves the pad when he has breathed out.
  const EVERY = TAU / 1.15;
  function ring() {
    if (T.stage === 'waking') {
      const u = clamp(gone / (T.GO * 0.95));
      return [lerp(pad.r * 0.8, (V.H - pad.y) / 0.32 + pad.r, u), 1 - u * 0.6];
    }
    const u = (((V.t - EVERY * 0.75) / EVERY) % 1) * 1.25;
    return u > 1 || u < 0 ? [0, 0] : [lerp(pad.r * 0.95, (V.H - pad.y) / 0.32, u), 1 - u];
  }
  // paper as well: a few long slivers bent round, no two of one length, and thinner the further it has come
  const ARCS = [[7, 49], [58, 111], [118, 139], [147, 173]].map(a => a.map(v => (v / 360) * TAU));
  function ripple(c, r, life) {
    const thick = V.U * 0.0036 * (0.35 + 0.65 * life);
    c.beginPath();
    for (const [a, b] of ARCS)
      for (let i = -9; i <= 9; i++) {
        const u = (i < 0 ? i + 9 : 9 - i) / 9, // out along the outer edge, and back along the inner one
          v = a + (b - a) * u,
          q = r + (i < 0 ? 1 : -1) * thick * Math.sin(u * Math.PI) * 1.6;
        c[i === -9 ? 'moveTo' : 'lineTo'](pad.x + Math.cos(v) * q, pad.y + Math.sin(v) * q * 0.32);
      }
    c.fillStyle = deep.ring;
    c.fill();
  }
  function under(c, W, H, U, k) {
    ready(W, H, U);
    const s = sheet(W, H),
      t = V.t,
      calm = V.calm,
      left = T.stage === 'waking' ? 1 - soft(clamp((gone / T.GO - 0.4) / 0.6)) : 1,
      [r, life] = calm && T.stage !== 'waking' ? [0, 0] : ring();
    if (left > 0.01) c.drawImage(s.cv, s.x + (calm ? 0 : Math.sin(t * 0.31) * 7), s.y + (1 - left) * s.h, s.w, s.h);
    c.save();
    c.beginPath();
    c.rect(0, s.y - 30, W, H);
    c.clip();
    if (life > 0) ripple(c, r, life);
    c.restore();
    // where a word lies: how much the ring moves it now, and whether it is broken already
    const at = (y, x) => {
      const d = Math.hypot((y - pad.y) / 0.32, (x - pad.x) * 0.6);
      return T.stage === 'waking' ? [0, clamp((r - d) / (pad.r * 1.15))] : [life ? Math.max(0, 1 - Math.abs(r - d) / (pad.r * 0.55)) * life : 0, 0];
    };
    // the loose slivers: first the shadow of all of them, and then they
    const lies = [];
    for (const g of glints) {
      const [hit, broken] = at(g.y, g.w.x),
        swell = calm ? 0.8 : 0.62 + 0.42 * Math.sin(t * 0.9 + g.a) + hit * 0.3,
        len = g.l * lerp(clamp(swell), 1.5, g.w.k) * (1 - broken), // round a word that is still they stand still as well, and at their longest
        thick = g.t * lerp(clamp(swell * 1.6), 1.25, g.w.k) * (1 - broken);
      if (thick > 0.6) lies.push([g.x + (calm ? 0 : Math.sin(t * 0.7 + g.a * 2) * g.w.z * 0.05 * (1 - g.w.k)), g.y, len, thick, g.n, g.p]);
    }
    const run = (p, dx, dy) => {
      c.beginPath();
      for (const [x, y, l, h, n, q] of lies) {
        if (p >= 0 && q !== p) continue;
        SHAPES[n].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * l + dx, y + b * h + dy));
        c.closePath();
      }
    };
    run(-1, -0.9, 1);
    c.fillStyle = SHADE;
    c.fill();
    run(0, 0, 0);
    c.fillStyle = '#d9c891';
    c.fill();
    run(1, 0, 0);
    c.fillStyle = '#8fb8a6';
    c.fill();

    const d = V.dpr;
    for (const w of words) {
      const [, over] = at(w.y, w.x);
      if (w.k > 0.86 && !over) {
        const sinks = w.down ? 0.975 : 1; // pressed under a little
        c.drawImage(w.whole, w.x - (w.cw / d / 2) * sinks, w.wy + (w.down ? 1.5 : 0), (w.cw / d) * sinks, (w.whole.height / d) * sinks);
        continue;
      }
      const loose = 1 - w.k;
      w.strips.forEach((q, i) => {
        const [hit, broken] = at(q.y, w.x);
        if (broken >= 1) return;
        const swims = calm ? (any(i * 5 + w.z) - 0.5) * 0.045 : Math.sin(t * 0.8 + i * 0.95 + w.x) * 0.022 + Math.sin(t * 1.7 - i * 0.7) * 0.01 + hit * Math.sin(t * 5 + i * 1.3) * 0.065,
          x = w.x + swims * w.z * loose + broken * w.z * (i % 2 ? 1 : -1) * lerp(0.5, 1.3, any(i + 9)),
          h = (q.h / d) * (1 + w.gap * w.k) * (1 - 0.12 * hit * loose) * (1 - broken),
          some = 1 - 0.85 * broken * broken, // a broken strip is only seen in part, and the part gets shorter
          from = any(i * 3 + w.z) * (1 - some),
          l = (w.cw / d) * (1 + broken * 0.25);
        c.drawImage(w.cv, w.cw * from, q.at, w.cw * some, q.h, x - l / 2 + l * from, q.y - h / 2, l * some, h);
      });
    }
  }

  T.looks.mirage = {
    hero,
    under,
    dress(el, o) {
      box = el;
      items = o.items;
      known = '';
      gone = 0;
      const h = document.createElement('h1');
      h.textContent = 'Toadal Eclipse';
      el.append(h);
      for (const i of o.items) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.id = i.id;
        b.textContent = i.text;
        b.onclick = () => o.pick(i.id);
        el.append(b);
      }
    },
    step(dt) {
      if (T.stage === 'waking') gone += dt;
      for (const w of words) {
        const still = w.b && T.stage === 'asleep' && w.b.matches(':hover,:focus-visible,:active');
        w.down = still && w.b.matches(':active');
        w.k = w.down ? 1 : clamp(w.k + (still ? dt * 5 : -dt * 3));
      }
    },
    leave() {
      gone = 0;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
