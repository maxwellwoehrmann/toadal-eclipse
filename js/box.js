/* Toadal Eclipse: the box.
   Somebody has lost one. It floats by, or it gets stuck in the reeds, and until it is opened it waits on your lily pad. You pour flies in,
   and the more there are, the rarer whoever is in there. The odds, and who it is, are up to the rules (rares.js): all of this only shows it.
     open(from)   the page on which it is opened. from: { x, y, z }, where the box is on the screen just now, if it is anywhere
     key()        B on the keyboard
   First the crate itself, then the pond, then the opening of it, and the sounds at the end. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { oval, mix, alpha, seeded, TAU } = TE.draw,
    { drawFly } = TE.flies;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // a little too far, and back
  const G = () => TE.game,
    S = () => TE.game.state,
    R = () => TE.game.rares;
  const paper = (w, h = w) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };

  /* ---------- the crate ---------- */
  // It is measured like a real one: 100 wide, 74 deep, 58 high, and a lid. We look at it a little from above and a little from the left.
  // (0, 0) is the middle of the ground it stands on, and a unit is a hundredth of its width.
  const HW = 50,
    HD = 37,
    TALL = 58,
    THICK = 10,
    LIP = 5,
    FAR = 520,
    [sy, cy, st, ct] = [Math.sin(0.47), Math.cos(0.47), Math.sin(0.36), Math.cos(0.36)];
  let px = 0,
    py = 0; // where the last point has ended up
  // x: to the right, y: up, z: towards us.
  function at(x, y, z) {
    const b = z * cy - x * sy,
      k = FAR / (FAR - b * ct - y * st);
    px = (x * cy + z * sy) * k;
    py = (b * st - y * ct) * k;
  }
  // A point on one of its four sides: u along it, v up it, w out of it. a: how far that side has fallen over.
  const FRONT = 0,
    LEFT = 1,
    RIGHT = 2,
    BACK = 3;
  function on(side, u, v, w, a) {
    const s = Math.sin(a),
      k = Math.cos(a),
      out = v * s + w * k,
      y = v * k - w * s;
    if (side === FRONT) at(u, y, HD + out);
    else if (side === LEFT) at(-HW - out, y, u);
    else if (side === RIGHT) at(HW + out, y, u);
    else at(u, y, -HD - out);
  }
  // And one on the lid: r out from the hinge, h up from its underside. a: how far it is open.
  function onLid(x, r, h, a) {
    const s = Math.sin(a),
      k = Math.cos(a);
    at(x, TALL + r * s + h * k, -HD + r * k - h * s);
  }
  const INK = '#3b2614',
    WOOD = {
      out: ['#c0925b', '#cb9d65', '#d3a76f'],
      shade: ['#7d5936', '#87613b', '#906a42'],
      in: ['#5d4128', '#69492c', '#745232'],
      lid: ['#dcb47e', '#e2bc88', '#e8c594'],
      under: ['#6b4a2b', '#745132', '#7d5936']
    },
    NONE = [0, 0, 0, 0],
    REACH = HD * 2 + LIP + 4; // from the hinge to the front edge of the lid
  // o.lid: how far it is open. o.lidless: the lid is somewhere else. o.fall: how far each side has fallen over. o.wet: it is afloat.
  // o.glow: how much light there is in it, 0 to 1, and o.col which. o.big: how far it has swollen. o.dusk: how dark it is out here, 0 to 1.
  // o.eyes(c, x, y, i): whoever is behind the holes.
  function crate(c, o = {}) {
    const fall = o.fall || NONE,
      up = fall[FRONT] < 0.01;
    dusk = o.dusk || 0;
    c.lineJoin = c.lineCap = 'round';
    if (o.lid > 0.01 || !up || o.lidless) {
      wall(c, BACK, o);
      wall(c, RIGHT, o);
      if (up) bright(() => opening(c, o));
    }
    wall(c, LEFT, o);
    wall(c, FRONT, o);
    if (up && !o.wet) moss(c, FOOT, (u, v) => on(FRONT, u, v, 4, 0));
    if (!o.lidless) lidOf(c, o);
    dusk = 0;
  }
  // What the light does to a gap: dark if there is none, then like embers, then its own colour, and nearly white if there is a great deal.
  const GOLD = '#ffe27a',
    shine = o => {
      const g = clamp(o.glow || 0, 0, 1),
        col = o.col || GOLD;
      return g < 0.45 ? mix('#2a1808', deep(col), g / 0.45) : mix(deep(col), col, (g - 0.45) / 0.55);
    },
    core = o => mix(shine(o), '#ffffff', clamp(((o.glow || 0) - 0.4) * 1.1, 0, 0.62));
  const swell = (o, u, U, v) => (o.big ? o.big * (1 - (u / U) * (u / U)) * Math.sin((clamp(v, 0, TALL) / TALL) * Math.PI) : 0);
  // Part of a side, as a shape: from u0 to u1 and from v0 to v1.
  function board(c, side, o, a, U, u0, u1, v0, v1, w = 0) {
    const n = o.big && a < 0.01 ? 7 : 1;
    c.beginPath();
    for (const [p, q, v] of [[u0, u1, v0], [u1, u0, v1]])
      for (let i = 0; i <= n; i++) {
        const u = lerp(p, q, i / n);
        on(side, u, v, w + swell(o, u, U, v), a);
        c.lineTo(px, py);
      }
    c.closePath();
  }
  function along(c, side, o, a, U, u0, u1, n, v) {
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = lerp(u0, u1, i / n),
        h = typeof v === 'number' ? v : v(i);
      on(side, u, h, 0.2 + swell(o, u, U, h), a);
      c.lineTo(px, py);
    }
  }
  // Everything on it is in the same evening: dusk is how dark that is. Light is light, and has none of it.
  let dusk = 0;
  const NIGHT = '#0a2230',
    shaded = s => (dusk && s[0] === '#' ? mix(s, NIGHT, dusk) : s),
    fill = (c, s) => {
      c.fillStyle = typeof s === 'string' ? shaded(s) : s;
      c.fill();
    },
    draw = (c, w, s) => {
      c.lineWidth = w;
      c.strokeStyle = shaded(s);
      c.stroke();
    },
    bright = fn => {
      const d = dusk;
      dusk = 0;
      fn();
      dusk = d;
    };
  function nail(c, r = 1.9) {
    const x = px,
      y = py;
    oval(c, x, y, r, r * 0.92);
    fill(c, INK);
    oval(c, x + r * 0.32, y - r * 0.32, r * 0.38, r * 0.32);
    fill(c, 'rgba(255,246,220,.75)');
  }
  function wall(c, side, o) {
    if (TE.paperNest.wall(c, side, o, dusk)) return;
    const a = (o.fall || NONE)[side],
      U = side === FRONT || side === BACK ? HW : HD;
    // is it the outside of it that we see?
    on(side, -U, 0, 0, a);
    const ax = px,
      ay = py;
    on(side, U, 0, 0, a);
    const bx = px - ax,
      by = py - ay;
    on(side, U, TALL, 0, a);
    const turn = bx * (py - ay) - by * (px - ax),
      out = side === FRONT || side === LEFT ? turn < 0 : turn > 0,
      wood = !out ? WOOD.in : side === LEFT ? WOOD.shade : WOOD.out,
      r = seeded(side * 7 + 3);
    for (let i = 0; i < 3; i++) {
      const v0 = (TALL * i) / 3,
        v1 = (TALL * (i + 1)) / 3;
      board(c, side, o, a, U, -U, U, v0, v1);
      fill(c, wood[i]);
      // the light catches the top of each plank, and the foot of it is in the shade
      board(c, side, o, a, U, -U, U, v1 - 4.6, v1 - 1.2);
      fill(c, `rgba(255,240,200,${out ? (side === LEFT ? 0.13 : 0.26) : 0.07})`);
      board(c, side, o, a, U, -U, U, v0 + 0.6, v0 + 4);
      fill(c, 'rgba(70,38,12,.2)');
      for (let j = 0; j < 3; j++) {
        const v = lerp(v0 + 5, v1 - 6, r()),
          u = lerp(-U, U * 0.4, r());
        along(c, side, o, a, U, u + 1, Math.min(U - 1, u + U * (0.5 + r() * 0.8)), 5, q => v + Math.sin(q * 1.7 + j) * 0.7);
        draw(c, 0.9, 'rgba(80,46,18,.34)');
      }
    }
    bright(() => gaps(c, side, o, a, U, U));
    if (out && (side === FRONT || side === LEFT)) {
      // it has been standing in the water for some time
      for (const [h, col] of [[17, 'rgba(58,52,24,.3)'], [15.4, 'rgba(40,34,18,.26)']]) {
        along(c, side, o, a, U, -U, U, 12, q => h + Math.sin(q * 1.9 + side * 2) * 1.6);
        on(side, U, 0, 0.2, a);
        c.lineTo(px, py);
        on(side, -U, 0, 0.2, a);
        c.lineTo(px, py);
        c.closePath();
        fill(c, col);
      }
      side === FRONT ? face(c, o, a) : rope(c, a);
    }
    board(c, side, o, a, U, -U, U, 0, TALL);
    draw(c, 3.2, INK);
    if (!out || side !== FRONT) return;
    // two boards hold the front together
    for (const u of [U - 12, -U]) {
      c.beginPath();
      for (const [v, w] of [[0, 0], [TALL, 0], [TALL, 4], [0, 4]]) {
        on(side, u, v, w, a);
        c.lineTo(px, py);
      }
      c.closePath();
      fill(c, WOOD.shade[0]);
      draw(c, 2.2, INK);
      board(c, side, o, a, U, u, u + 12, 0, TALL, 4);
      fill(c, '#dcb27b');
      draw(c, 2.4, INK);
      board(c, side, o, a, U, u + 7.6, u + 10.6, 1.5, TALL - 1.5, 4.1);
      fill(c, 'rgba(255,240,204,.34)');
      for (let i = 0; i < 3; i++) {
        on(side, u + 6, (TALL * (i + 0.5)) / 3, 4.2, a);
        nail(c);
      }
    }
  }
  // The gaps between the planks, which is where the light comes out.
  function gaps(c, side, o, a, U, to) {
    const g = o.glow || 0,
      col = o.col || GOLD;
    c.lineCap = 'butt';
    for (const [w, s] of g > 0.05 ? [[7, alpha(col, 0.22 * g)], [4.2, alpha(col, 0.45 * g)], [2, shine(o)], [0.9, core(o)]] : [[2, shine(o)]])
      for (let i = 1; i < 3; i++) {
        along(c, side, o, a, U, -to, to, 6, (TALL * i) / 3);
        draw(c, w, s);
      }
    c.lineCap = 'round';
  }
  const HOLES = [-24, -8, 8, 24];
  function holes(c, o, a) {
    HOLES.forEach((u, i) => {
      const v = TALL * 0.84;
      on(FRONT, u, v, 0.3 + swell(o, u, HW, v), a);
      const x = px,
        y = py;
      if (o.glow > 0.05) {
        oval(c, x, y, 7.4, 7.6);
        fill(c, alpha(o.col || GOLD, 0.3 * o.glow));
      }
      oval(c, x, y, 4.3, 4.6);
      fill(c, INK);
      oval(c, x + 0.4, y + 0.3, 3.2, 3.5);
      fill(c, core(o));
      if (o.eyes) o.eyes(c, x + 0.4, y + 0.3, i);
    });
  }
  // All the light there is on the outside of it, once more. For when the wood itself is in the dark.
  function leaks(c, o) {
    if (TE.paperNest.leaks(c, o)) return;
    gaps(c, LEFT, o, 0, HD, HD);
    gaps(c, FRONT, o, 0, HW, HW - 13);
    holes(c, o, 0);
  }
  // Holes, so that whoever is in there can breathe, and one word, so that you know that there is somebody.
  function face(c, o, a) {
    bright(() => holes(c, o, a));
    const v = TALL * 0.5,
      w = 0.3 + swell(o, 0, HW, v);
    on(FRONT, 0, v, w, a);
    const x = px,
      y = py;
    on(FRONT, 10, v, w, a);
    const ax = (px - x) / 10,
      ay = (py - y) / 10;
    on(FRONT, 0, v + 10, w, a);
    c.save();
    c.transform(ax, ay, (x - px) / 10, (y - py) / 10, x, y);
    c.font = '800 15.5px "Baloo 2",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(66,36,14,.86)';
    c.fillText('SOMEBODY', -1.6, 1.4, 66);
    c.restore();
  }
  function rope(c, a) {
    for (const u of [-19, 19]) {
      on(LEFT, u, 45, 0.3, a);
      oval(c, px, py, 2.6, 3.4);
      fill(c, INK);
    }
    for (const [w, col] of [[6.4, INK], [3.4, '#d9bd84']]) {
      c.beginPath();
      for (let i = 0; i <= 10; i++) {
        const k = i / 5 - 1;
        on(LEFT, k * 19, 45 - 17 * (1 - k * k * k * k), 1 + 4 * (1 - k * k), a);
        c.lineTo(px, py);
      }
      draw(c, w, col);
    }
  }
  // Looking in from above: the inside of the back, and the light coming up.
  function opening(c, o) {
    if (TE.paperNest.opening(c, o)) return;
    const g = o.glow || 0;
    c.beginPath();
    for (const [x, z] of [[-HW + 2, -HD + 2], [HW - 2, -HD + 2], [HW - 2, HD - 2], [-HW + 2, HD - 2]]) {
      at(x, TALL, z);
      c.lineTo(px, py);
    }
    c.closePath();
    at(0, TALL, -HD);
    const y = py;
    at(0, TALL, HD);
    const s = c.createLinearGradient(0, y, 0, py);
    s.addColorStop(0, mix('#3a2512', deep(o.col || GOLD), g * 0.75));
    s.addColorStop(1, core(o));
    fill(c, s);
  }
  // Everything that grows here is a clump of rounds with a lighter shoulder. list: [a, b, r], put(a, b): where that is.
  const FOOT = [[49, 13, 3.4], [47, 7, 4.8], [42, 3.4, 4.4], [36.5, 1.4, 3.2]],
    EDGE = [[-55, 66, 3.4], [-52, 73, 4.8], [-46, 78, 5.6], [-39, 80, 5.2], [-32, 81, 4], [-26.5, 81, 2.8], [-43, 87, 3.4]];
  function moss(c, list, put) {
    if (TE.paperNest.moss(c, list, (a, b) => (put(a, b), [px, py]), dusk)) return;
    const all = (k, dx, dy, more, s) => {
      c.beginPath();
      for (const [a, b, r] of list) {
        put(a, b);
        c.moveTo(px + dx * r + r * k + more, py + dy * r);
        c.arc(px + dx * r, py + dy * r, r * k + more, 0, TAU);
      }
      fill(c, s);
    };
    all(1, 0, 0, 1.4, '#2f4a1f');
    all(1, 0, 0, 0, '#5f8a38');
    all(0.62, 0.22, -0.26, 0, '#8cb552');
  }
  function lidOf(c, o) {
    if (TE.paperNest.lid(c, o, dusk)) return;
    const a = o.lid || 0,
      E = HW + LIP,
      shape = (list, col, w = 3) => {
        c.beginPath();
        for (const p of list) {
          onLid(p[0], p[1], p[2], a);
          c.lineTo(px, py);
        }
        c.closePath();
        if (col) fill(c, col);
        if (w) draw(c, w, INK);
      },
      stroke = (list, w, col) => {
        c.beginPath();
        for (const p of list) {
          onLid(p[0], p[1], p[2], a);
          c.lineTo(px, py);
        }
        draw(c, w, col);
      };
    // do we see the top of it, or already what is underneath?
    onLid(-E, -2, THICK, a);
    const ax = px,
      ay = py;
    onLid(E, -2, THICK, a);
    const bx = px - ax,
      by = py - ay;
    onLid(E, REACH, THICK, a);
    const top = bx * (py - ay) - by * (px - ax) > 0,
      h = top ? THICK : 0,
      R = i => lerp(-2, REACH, i / 3);
    for (let i = 0; i < 3; i++) {
      const wood = top ? WOOD.lid[i] : mix(WOOD.under[i], o.col || GOLD, 0.42 * (o.glow || 0));
      shape([[-E, R(i), h], [E, R(i), h], [E, R(i + 1), h], [-E, R(i + 1), h]], wood, 0);
      if (!top) continue;
      stroke([[-E * 0.6, R(i + 0.4), h], [-E * 0.1, R(i + 0.5), h], [E * 0.35, R(i + 0.42), h]], 0.9, 'rgba(110,68,30,.36)');
      stroke([[E * 0.05, R(i + 0.74), h], [E * 0.75, R(i + 0.7), h]], 0.9, 'rgba(110,68,30,.36)');
    }
    for (const i of [1, 2]) stroke([[-E, R(i), h], [E, R(i), h]], 1.7, 'rgba(59,38,20,.85)');
    shape([[-E, -2, h], [E, -2, h], [E, REACH, h], [-E, REACH, h]], '', 3.2);
    shape([[-E, -2, 0], [-E, -2, THICK], [-E, REACH, THICK], [-E, REACH, 0]], '#8d6740');
    shape([[-E, REACH, 0], [-E, REACH, THICK], [E, REACH, THICK], [E, REACH, 0]], '#d2a66e', 3.2);
    stroke([[3 - E, REACH, THICK - 2.6], [E - 3, REACH, THICK - 2.6]], 2.3, 'rgba(255,240,204,.4)');
    for (const x of [8 - E, E - 8]) {
      onLid(x, REACH + 0.2, THICK * 0.46, a);
      nail(c);
    }
    moss(c, EDGE, (x, r) => (r > REACH + 1 ? onLid(x, REACH + 1, THICK - (r - REACH), a) : onLid(x, r, THICK, a)));
    if (o.snail !== 0) snail(c, a, o.snail === undefined ? 1 : o.snail, o.gone || 0);
  }
  // Somebody else has been living on it. k: how far out it is, and far: how far it has got. When the lid goes up it holds on at the edge.
  function snail(c, a, k, far) {
    onLid(30 - far, lerp(56, REACH - 3, clamp(a / 0.5, 0, 1)), THICK, a);
    c.save();
    c.translate(px, py);
    if (k > 0.05) {
      c.beginPath();
      c.moveTo(9, 1);
      c.quadraticCurveTo(0, 2.6, -8, 1.4);
      c.quadraticCurveTo(-13 * k - 3, 0.6, -13.5 * k, -5 * k);
      c.quadraticCurveTo(-12 * k, -9 * k, -8 * k, -5.4);
      c.quadraticCurveTo(-4, -2, 6, -2.4);
      c.closePath();
      fill(c, '#e8cd96');
      draw(c, 2, INK);
      for (const d of [-1, 1]) {
        c.beginPath();
        c.moveTo(-11.6 * k + d, -6 * k);
        c.lineTo(-13 * k + d * 2.6, -12 * k);
        draw(c, 1.5, INK);
        oval(c, -13 * k + d * 2.6, -12.4 * k, 1.5, 1.5);
        fill(c, INK);
      }
    }
    oval(c, 1.5, -6.6, 7.6, 7.2);
    fill(c, '#b8643c');
    draw(c, 2.2, INK);
    oval(c, 2.9, -8.3, 4.6, 4.1);
    fill(c, '#dc8f5c');
    c.beginPath();
    c.arc(1.5, -6.4, 3.6, 0.6, 4.6);
    c.arc(0.9, -6.9, 1.5, 4.4, 8);
    draw(c, 1.2, 'rgba(59,38,20,.8)');
    c.restore();
  }

  /* ---------- in the pond ---------- */
  // Each part of it is painted once, given the light of the hour, and stamped: the crate, its lid, and the light that comes out of it.
  const ROOM = [-78, -106, 156, 134], // left, top, width and height of the picture, in the crate's own units
    kept = TE.lost.keep(new Map());
  let made = '';
  // How far up it the water comes, from its right end to the corner that is nearest to us, and from there to the far end of its left side.
  const LINE = [[HW, 13, HD], [-HW, 13, HD], [-HW, 13, -HD]].map(p => (at(...p), [px, py]));
  // It is the colour of half of the toads, so it has a thin golden edge, like everything here that there are not many of.
  function edge(c, u, fn) {
    if (TE.paperNest.edge(c, u, fn)) return;
    const a = paper(c.canvas.width, c.canvas.height),
      g = a.getContext('2d');
    g.setTransform(c.getTransform());
    fn(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = GOLD;
    g.fillRect(0, 0, a.width, a.height);
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 16; i++) c.drawImage(a, Math.cos((i * TAU) / 16) * u, Math.sin((i * TAU) / 16) * u);
  }
  const PARTS = {
    dry: c => crate(c, { lidless: 1 }),
    dryedge: (c, u) => edge(c, u * 3.4, PARTS.dry),
    afloatedge: (c, u) => edge(c, u * 3.4, PARTS.afloat),
    lidedge: (c, u) => edge(c, u * 3.4, PARTS.lid),
    afloat(c) {
      crate(c, { lidless: 1, wet: 1 });
      // whatever is under water is not to be seen
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      LINE.forEach(([x, y], i) => {
        if (i) for (let q = 1; q < 6; q++) c.lineTo(lerp(LINE[i - 1][0], x, q / 6), lerp(LINE[i - 1][1], y, q / 6) + Math.sin(q * 2.2 + i) * 0.9);
        c.lineTo(x, y);
      });
      c.lineTo(-90, 60);
      c.lineTo(90, 60);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = 'source-over';
    },
    lid: c => lidOf(c, {}),
    light(c) {
      opening(c, { glow: 1 });
      leaks(c, { glow: 1 });
    },
    // What gets out when the lid goes up, fanning out as it goes.
    beam(c) {
      if (TE.paperNest.beam(c)) return;
      const g = c.createRadialGradient(4, -52, 8, 4, -52, 54);
      g.addColorStop(0, 'rgba(255,240,176,.85)');
      g.addColorStop(1, 'rgba(255,214,110,0)');
      c.fillStyle = g;
      for (const [a, w] of [[-2.62, 0.2], [-2.16, 0.26], [-1.62, 0.3], [-1.06, 0.26], [-0.6, 0.19]]) {
        c.beginPath();
        c.moveTo(4 + Math.cos(a) * 22, -52);
        c.lineTo(4 + Math.cos(a - w) * 80, -52 + Math.sin(a - w) * 62);
        c.lineTo(4 + Math.cos(a + w) * 80, -52 + Math.sin(a + w) * 62);
        c.closePath();
        c.fill();
      }
    }
  };
  // how much of its picture each of them takes up
  const FILLS = { dry: [0.04, 0.2, 1, 1], afloat: [0.04, 0.2, 1, 1], lid: [0, 0.13, 1, 0.6] };
  function part(c, id, z, zone, side) {
    const k = V.dpr + '|' + V.U + TE.paperNest.on;
    if (k !== made) {
      made = k;
      kept.clear();
    }
    const Z = Math.max(24, Math.ceil(z / 6) * 6),
      key = 'box' + id + Z;
    let s = kept.get(key);
    if (!s) {
      const u = (Z * V.dpr) / 100;
      s = paper(ROOM[2] * u, ROOM[3] * u);
      const g = s.getContext('2d');
      g.scale(u, u);
      g.translate(-ROOM[0], -ROOM[1]);
      PARTS[id](g, u);
      kept.set(key, s);
    }
    const box = FILLS[id] || [0, 0, 1, 1];
    TE.draw.part(c, zone ? TE.light.lit(key, s, zone, side, (V.dpr * Z) / 100, TE.paperNest.on ? { paper: 0 } : { tall: true, own: 0.4, plain: 0.25, box }) : s, box, ...ROOM);
  }
  // The lid is a flat picture, and this is how it is laid to look as if it were open: its hinge stays where it is, and its front goes up.
  const HINGE = [[-HW, 0], [HW, 0], [-HW, REACH]].map(p => (onLid(p[0], p[1], 0, 0), [px, py])),
    [E1, E2] = [1, 2].map(i => [HINGE[i][0] - HINGE[0][0], HINGE[i][1] - HINGE[0][1]]),
    AREA = E1[0] * E2[1] - E1[1] * E2[0];
  function lift(c, a) {
    onLid(-HW, REACH, 0, a);
    const [x, y] = HINGE[0],
      fx = px - x - E2[0],
      fy = py - y - E2[1], // how far its front corner has moved
      m = -E1[1] / AREA,
      n = E1[0] / AREA;
    c.transform(1 + fx * m, fy * m, fx * n, 1 + fy * n, -(fx * (m * x + n * y)), -(fy * (m * x + n * y)));
  }
  // Two eyes in the dark under the lid. They look at whatever there is to look at.
  function eyes(c, b) {
    c.save();
    c.beginPath();
    at(-HW, TALL, HD);
    c.moveTo(px, py);
    at(HW, TALL, HD);
    c.lineTo(px, py);
    c.lineTo(px, py - 60);
    c.lineTo(-HW, py - 60);
    c.closePath();
    c.clip();
    for (const d of [-1, 1]) {
      at(2 + d * 9, TALL + 1.5, HD - 5);
      const x = px,
        y = py;
      oval(c, x, y, 6.4, 6.4);
      fill(c, '#2a1808');
      if (b.shut > 0.8) continue;
      oval(c, x, y, 5, 5 * (1 - b.shut));
      fill(c, '#ffcf4a');
      oval(c, x + b.look * 1.7, y - 0.3, 2.9, 1.8 * (1 - b.shut));
      fill(c, '#1d1410');
      oval(c, x + b.look * 1.7 + 1.3, y - 1.8, 0.9, 0.8);
      fill(c, '#fff');
    }
    c.restore();
  }
  function show(c, b) {
    if (TE.paperNest.box(c, b, GEO)) return;
    const z = b.z,
      k = z / 100,
      zone = b.kind === 'pile' ? 'hero' : 'near',
      side = V.sideOf(b),
      dark = 0.45 + 0.55 * TE.light.night,
      g = b.glow;
    c.globalAlpha = 1;
    oval(c, b.x, b.y + z * (b.wet ? 0.07 : 0.05), z * (b.wet ? 0.74 : 0.68), z * 0.17);
    fill(c, b.wet ? 'rgba(3,40,42,.4)' : 'rgba(8,44,34,.32)');
    c.globalAlpha = Math.min(1, g * 0.75 * dark);
    c.drawImage(TE.light.glow(), b.x - z * 1.35, b.y - z * 1.75, z * 2.7, z * 2.4);
    c.globalAlpha = 1;
    c.save();
    c.translate(b.x, b.y + b.dy);
    c.rotate(b.roll);
    c.scale(k * (1 + b.sq * 0.14), k * (1 - b.sq * 0.16));
    const id = b.wet ? 'afloat' : 'dry';
    c.globalAlpha = 0.62 + 0.3 * Math.sin(V.t * 2.6 + b.i);
    part(c, id + 'edge', z);
    c.save();
    lift(c, b.lid);
    part(c, 'lidedge', z);
    c.restore();
    c.globalAlpha = 1;
    part(c, id, z, zone, side);
    c.globalAlpha = Math.min(1, 0.25 + g);
    part(c, 'light', z);
    c.globalAlpha = 1;
    if (b.lid > 0.035) eyes(c, b);
    c.save();
    lift(c, b.lid);
    part(c, 'lid', z, zone, side);
    c.restore();
    if (b.lid > 0.03) {
      c.globalAlpha = Math.min(1, b.lid * 7) * 0.8;
      part(c, 'beam', z);
      c.globalAlpha = 1;
    }
    // it is worth having, and it says so in the only way a box can
    if (!V.calm && TE.views)
      for (let j = b.kind === 'float' ? 1 : 0; j >= 0; j--) {
        const n = V.t / 1.9 + j * 0.47 + b.i * 0.31,
          p = n % 1;
        if (p > 0.32) continue;
        const [x, y] = STARS[(Math.floor(n) * 5 + j * 3 + b.i) % STARS.length],
          r = 13 * Math.sin((p / 0.32) * Math.PI);
        TE.views.glint(c, x, y, r, '#ffcf4a');
        TE.views.glint(c, x, y, r * 0.62, '#fffbe6');
      }
    if (b.wet) {
      // the water, licking at it
      c.lineCap = c.lineJoin = 'round';
      for (const [dy, w, col] of [[2.4, 2.6, 'rgba(236,255,240,.3)'], [0, 1.9, 'rgba(236,255,240,.75)']]) {
        c.beginPath();
        LINE.forEach(([x, y], i) => c.lineTo(x * (1.02 + dy * 0.012), y + dy * 1.6 + Math.sin(V.t * 2.3 + i * 2) * 0.8));
        draw(c, w, col);
      }
      for (const [x, y, r] of WEED) {
        oval(c, x, y + Math.sin(V.t * 1.6 + x) * 0.8, r, r * 0.5);
        fill(c, TE.light.col('#8cc466', 'near'));
      }
    }
    c.restore();
  }
  const STARS = [[-62, -58], [56, -64], [60, -28], [-34, -80], [14, -74], [-64, -20], [36, -78]],
    WEED = [[-33, 21, 3.4], [-26, 23, 2.6], [-39, 17.5, 2.4], [38, 10.5, 3.2], [45, 9, 2.3]];

  // Where they are. The one that is on its way takes a minute and a third to cross the pond, and most of that where it can be seen: it is quick
  // behind the others, and behind you. If nobody wants it, it ends up in the reeds on the left, and stays there.
  const AFLOAT = 80,
    STEPS = 40, // the way across, in so many parts
    LANE = 0.34, // how near us it comes by: in front of the small ones, and behind you
    LIES = [[0, 0], [0.7, -0.24], [0.05, -0.66], [0.8, -0.86], [0.2, -1.2]], // in the reeds, in crates
    PILE = [[-0.76, 0.18], [-1, 0.05], [-0.87, -0.14], [-0.66, -0.18], [-1.03, -0.26], [-0.8, -0.44]]; // on the pad, in toads: right and down
  // They stand in front of whoever sleeps in the mud next to you, wherever that is: made of paper they do not sit where they did. Those at the very
  // front of the pond are nearer than your pad.
  const BYMUD = Math.max(...['purple', 'spadefoot'].flatMap(id => V.SEATS[id].map(p => p[1])).filter(v => v < 0.9)) + 1e-3;
  const wetAt = (x, y) => TE.backdrop.wetAt(S().pond, x / V.W, (y / V.H - V.hz) / (1 - V.hz)); // some ponds are not all water
  const size = v => Math.max(38, V.U * (0.1 + 0.035 * v)),
    onPad = () => Math.max(32, V.hero.size * 0.41),
    spot = i => ({ x: V.hero.x + PILE[i][0] * V.hero.size, y: V.hero.y + PILE[i][1] * V.hero.size - higher });
  // On a phone the row of abilities lies across that side of the pad. Then they stand behind it, where they can be seen, and pressed.
  let higher = 0,
    ask = 0,
    want = 0;
  function makeRoom(dt) {
    if ((ask -= dt) < 0) {
      ask = 0.4;
      const row = document.getElementById('strip'),
        r = row && row.getBoundingClientRect(),
        p = V.cv.getBoundingClientRect(),
        h = V.hero,
        low = p.top + h.y + 0.18 * h.size + onPad() * 0.15,
        mid = p.left + h.x - 0.85 * h.size;
      want = r && r.width && r.top < low && r.left < mid + h.size * 0.35 && r.right > mid - h.size * 0.35 ? low - r.top + 1 : 0;
    }
    higher += (want - higher) * (V.calm ? 1 : Math.min(1, dt * 7));
  }
  // It is in front of whoever has crowded into that corner, and just above the button that is there.
  function reeds() {
    const y = Math.min(V.waterY(0.72), V.H - 100),
      v = V.depthOf(y);
    return { x: Math.max(V.W * 0.07, size(v) * 0.62), y, v: Math.max(v, 0.74), z: size(v) };
  }
  // Where it is when it has come so much of the way. It goes round the back of your head, where it is not hidden by it, and it stays out there,
  // because the near water on the left is full of toads. Only at the end does it turn towards the reeds.
  function route(f) {
    const end = reeds(),
      e = Math.pow(f, 10),
      z = lerp(size(LANE), end.z, e),
      x = lerp(V.W + z * 0.7, end.x, f),
      side = (x - V.hero.x) / V.W,
      far = 0.24 * Math.exp(-Math.pow(side / (side > 0 ? 0.12 : 0.6), 2)) * (1 - e);
    return { x, y: lerp(V.waterY(LANE), end.y, e) - (V.waterY(far) - V.waterY(0)), z, v: lerp(LANE, end.v, e) - far };
  }
  // How much of it there would be to see there, 0 to 1: a few points on it, and whoever sits in front of them. A toad is as good as round, and at
  // the very edge there is the strip that says how far you reach.
  function clear(p) {
    const front = [...V.toads, V.hero].filter(q => q.v > p.v && Math.abs(q.x - p.x) < (q.size + p.z) * 0.6);
    let n = 0;
    for (const dx of [-0.42, -0.21, 0, 0.21, 0.42])
      for (const dy of [0.1, 0.35, 0.6]) {
        const x = p.x + dx * p.z,
          y = p.y - dy * p.z,
          on = q => Math.hypot((x - q.x) / 0.6, q.hero ? (y - q.y) / 0.6 + q.size : (y - q.y + q.size * 0.36) / 0.42) < q.size;
        if (x < V.W - 30 && !front.some(on)) n++;
      }
    return n / 15;
  }
  // When it is through with each part of the way. That depends on who is in the pond, so it is worked out when it sets off.
  let pace = null;
  function plan() {
    const see = Array.from({ length: STEPS }, (_, i) => clear(route((i + 0.5) / STEPS))),
      most = Math.max(...see),
      range = Math.max(0.5, most - Math.min(...see));
    let w = see.map(q => 0.12 + (1 - (most - q) / range) ** 2),
      t = 0;
    for (let i = 0; i < 2; i++) w = w.map((q, j) => (2 * q + (w[j - 1] || q) + (w[j + 1] || q)) / 4); // it does not bolt
    const all = w.reduce((a, b) => a + b, 0);
    pace = [0, ...w.map(q => (t += q / all))];
    pace[STEPS] = 1;
  }
  function come(k) {
    if (!pace) plan();
    const i = Math.max(1, pace.findIndex(t => t >= k));
    return (i - 1 + ramp(k, pace[i - 1], pace[i])) / STEPS;
  }
  function place(b, dt) {
    if (b.kind === 'pile') {
      b.z = onPad();
      Object.assign(b, spot(b.i));
      b.v = BYMUD + b.i * 1e-4;
      b.wet = false;
      b.dy = 0;
      b.lean = [0, 0.02, -0.05, 0.03, -0.04, 0.06][b.i];
      return;
    }
    const end = reeds();
    if (b.kind === 'reeds') {
      const p = LIES[b.i % LIES.length];
      b.v = end.v + p[1] * 0.01;
      b.z = end.z * (1 + p[1] * 0.12);
      b.x = end.x + p[0] * b.z;
      b.y = end.y + p[1] * b.z * 0.5;
      b.lean = -0.09 + b.i * 0.07;
    } else {
      const k = clamp(1 - S().box.afloat / AFLOAT, 0, 1);
      Object.assign(b, route(come(k)));
      b.lean = -0.09 * ramp(k, 0.93, 1);
    }
    b.wet = wetAt(b.x, b.y);
    const calm = V.calm ? 0.35 : 1;
    if (b.wet) {
      b.dy = (Math.sin(V.t * 1.7 + b.i * 2) * 0.026 + Math.sin(V.t * 0.93 + b.i) * 0.018) * b.z * calm;
      b.lean += (Math.sin(V.t * 1.13 + b.i * 1.7) * 0.05 + Math.sin(V.t * 0.61) * 0.03) * calm;
      if (b.kind === 'float' && (b.wake -= dt) < 0) {
        b.wake = rnd(0.9, 1.6);
        V.ripple(b.x + b.z * 0.1, b.y + b.z * 0.08, b.z * 0.75);
      }
    } else if (S().pond === 'frozen' || b.kind === 'reeds' || V.calm) b.dy = 0; // on the ice it slides
    else {
      // There is no water here, so whoever is in it does the walking.
      const p = (V.t * 1.15) % 1;
      b.dy = -Math.sin(clamp(p / 0.55, 0, 1) * Math.PI) * b.z * 0.16;
      b.lean += Math.sin(clamp(p / 0.55, 0, 1) * Math.PI) * -0.09;
      if (p < 0.55) b.air = true;
      else if (b.air) {
        b.air = false;
        b.sqv = 5;
      }
    }
  }
  // Now and then the lid goes up a little, and somebody has a look.
  function peek(b, dt) {
    const P = V.ptr,
      near = P.in && P.mouse && Math.hypot(P.x - b.x, P.y - b.y + b.z * 0.4) < b.z * 0.95 && b.kind !== 'tow';
    b.next -= dt;
    if (!b.up && (b.next < 0 || near)) {
      b.up = rnd(1.3, 2.2);
      b.t = 0;
      if (b.kind === 'float' || near) A.sfx('boxlid', { pan: panOf(b) }); // the ones that wait are quiet about it
    }
    let to = 0;
    if (b.up) {
      b.t += dt;
      if (near) b.up = Math.max(b.up, b.t + 0.3);
      to = 0.13 + (V.calm ? 0 : Math.sin(b.t * 23) * 0.006);
      if (b.t > b.up) {
        b.up = 0;
        b.next = b.kind === 'float' ? rnd(1.8, 3.6) : rnd(4, 9);
      }
      const dx = near ? P.x - b.x : V.hero.x - b.x,
        s = near ? 0 : Math.sin(b.t * 3.4);
      b.look += (clamp(near ? dx / b.z : Math.abs(s) > 0.5 ? Math.sign(s) : Math.sign(dx) * 0.6, -1, 1) - b.look) * Math.min(1, dt * 14);
      const w = (b.t + b.i) % 1.15;
      b.shut = w < 0.13 ? Math.sin((w / 0.13) * Math.PI) : 0;
    }
    b.lid += (to - b.lid) * Math.min(1, dt * (V.calm ? 5 : to ? 15 : 24));
    b.glow = (b.kind === 'float' ? 0.42 : 0.24) + 0.05 * Math.sin(V.t * 2.1 + b.i) + b.lid * 4.2;
  }
  const panOf = b => (b.x / V.W) * 1.4 - 0.7;
  const boxes = new Map(); // all there are to be seen, by where they are and which
  let shown = [];
  function box(kind, i) {
    const key = kind + i;
    let b = boxes.get(key);
    if (!b) {
      b = { kind, i, x: 0, y: 0, z: 40, v: 0, dy: 0, lean: 0, roll: 0, sq: 0, sqv: 0, wake: 0, wet: false };
      Object.assign(b, { lid: 0, glow: 0, look: 0, shut: 0, next: rnd(0.6, 2.5), up: 0, t: 0, draw: c => show(c, b) }); // next: when it has a look
      boxes.set(key, b);
    }
    return b;
  }
  const hidden = () => V.egg || V.only || V.leaving;
  function count() {
    const B = S().box,
      away = (tow ? 1 : 0) + (Q && !Q.r ? 1 : 0), // on its way here, or open in front of you
      stuck = Math.min(B.reeds || 0, B.have),
      pile = Math.max(0, B.have - stuck - away);
    return [pile, Math.max(0, Math.min(stuck, B.have - away))];
  }
  function stepBoxes(dt) {
    shown.length = 0;
    if (hidden()) return;
    makeRoom(dt);
    const [pile, stuck] = count();
    for (let i = 0; i < stuck; i++) shown.push(box('reeds', i));
    if (S().box.afloat > 0) shown.push(box('float', 0));
    for (let i = 0; i < Math.min(pile, PILE.length); i++) shown.push(box('pile', i));
    for (const b of shown) {
      place(b, dt);
      peek(b, dt);
      spring(b, dt);
    }
  }
  function spring(b, dt) {
    for (let i = Math.ceil(dt / 0.016), h = dt / i; i > 0; i--) {
      b.sqv += (-b.sq * 420 - b.sqv * 17) * h;
      b.sq = clamp(b.sq + b.sqv * h, -0.8, 0.8);
    }
    b.roll = b.lean + b.sq * 0.04;
  }
  // Everybody at the front has the reeds in front of them, and behind those nobody would ever find it. So it lies in among them, over most of them
  // and under a few, until your tongue has hold of it.
  const inReeds = b => b.kind === 'reeds' || (b.kind === 'tow' && tow.reeds && tow.stage === 'out'),
    all = () => (tow ? [...shown, tow.b] : shown);
  V.join('among', () => all().filter(b => !inReeds(b)));
  V.join('top', (c, w, h, u) => {
    const list = all().filter(inReeds);
    if (!list.length) return;
    for (const b of list.sort((a, b) => a.v - b.v)) show(c, b);
    if (TE.backdrop.ART[S().pond].front) return; // something else grows there
    const L = V.bg.light(),
      { x, y, z } = list[list.length - 1],
      foot = h + 6;
    for (const [at, up, lean, dark] of [[-0.29, 1.35, -0.12, 0], [0.2, 1.1, 0.16, 1], [0.26, 0.72, 0.3, 0]])
      TE.backdrop.blade(
        c,
        x + at * z,
        foot,
        foot - y + up * z,
        lean * z,
        Math.sin(V.t * 0.8 + at * 9) * u * 0.006,
        u * 0.018,
        dark ? L.frame : mix(L.frame, L.near, 0.5)
      );
  });

  /* ---------- fetching it ---------- */
  // Your tongue goes out and sticks to it. It is heavier than a fly, so first there is a tug, and then it comes over the water and up on to your pad.
  let tow = null,
    Q = null; // the box that is open in front of you
  const TUG = 0.24,
    PULL = 0.46;
  function bring(b) {
    const g = G(),
      q = V.hero;
    if (b.kind === 'float' && S().box.have >= g.derived.boxRoom) return open(); // there is no room for another until one of them is open
    if (b.kind === 'float' ? !g.rares.keepBox('tap') : !g.rares.fetchBox()) return;
    boxes.delete(b.kind + b.i);
    tow = { b, from: { x: b.x, y: b.y, z: b.z, v: b.v }, reeds: b.kind === 'reeds', t: 0, stage: 'out', tapT: V.tapT, wake: 0 };
    Object.assign(b, { kind: 'tow', up: 0 });
    // no tongue, or it is out on business of its own: then it comes by itself
    if (!g.canLick() || V.tied || V.lent || V.noHero || q.away) return stuck();
    tow.g = V.shoot(q, { ...tip(b), dead: true }, { w: 1.8, hold: 99, onHit: () => tow && stuck() });
  }
  // The reeds on the left, when something comes in or goes out. way: which way they lean, and how far.
  function rustle(way) {
    A.sfx('reeds', { v: 0.8, long: 0.4, pan: -0.8 });
    if (TE.water && !V.calm) TE.water.gust(q => (q.x < V.W * 0.3 ? way : 0));
  }
  // Where your tongue has hold of it.
  const tip = b => ({ x: b.x - b.z * 0.08, y: b.y - b.z * 0.42 });
  function stuck() {
    const b = tow.b;
    tow.stage = 'tug';
    tow.t = 0;
    if (tow.g) {
      V.smack(tip(b).x, tip(b).y, b.z * 0.36);
      A.sfx('slap');
      if (!V.calm) V.stop = 0.05;
    }
    A.sfx('boxtug', { pan: panOf(b) });
    if (tow.reeds) rustle(0.6); // they do not like to let go of it
    if (b.wet && TE.water) TE.water.crown(b.x, b.y + b.z * 0.08, 0.8);
    b.sqv = -7;
  }
  function stepTow(dt) {
    if (!tow) return;
    if (hidden()) {
      if (tow.g && !tow.g.over) tow.g.hold = 0;
      return (tow = null);
    }
    const b = tow.b,
      T = tow,
      h = V.hero,
      to = { ...spot(Math.min(count()[0], PILE.length - 1)), z: onPad() };
    T.t += dt;
    if (T.g && T.g.over && T.stage === 'out') return stuck(); // you had something better to do. It is on its way all the same
    if (T.stage === 'tug') {
      const k = ramp(T.t, 0, TUG);
      b.lean = V.calm ? 0 : Math.sin(T.t * 58) * 0.06 * (1 - k);
      b.x = T.from.x + (to.x - T.from.x) * 0.03 * k;
      if (k >= 1) {
        T.stage = 'pull';
        T.t = 0;
        T.at = b.x;
        A.sfx('boxpull', { pan: panOf(b) });
      }
    } else if (T.stage === 'pull') {
      const k = ramp(T.t, 0, PULL),
        e = Math.pow(k, 1.6),
        up = Math.sin(ramp(k, 0.5, 1) * Math.PI) * V.U * 0.055;
      b.x = lerp(T.at, to.x, e);
      b.y = lerp(T.from.y, to.y, e) - up;
      b.z = lerp(T.from.z, to.z, e);
      b.v = e > 0.5 ? h.v + 0.0005 : lerp(T.from.v, h.v, e);
      b.wet = k < 0.5 && wetAt(b.x, b.y);
      b.lean = V.calm ? 0 : 0.16 * Math.sin(k * Math.PI) * Math.sign(b.x - to.x || 1);
      if (k < 0.55 && (T.wake -= dt) < 0) {
        T.wake = 0.06;
        V.ripple(b.x, b.y + b.z * 0.08, b.z * 0.6);
        if (TE.water && !V.calm)
          for (const d of [-1, 1]) TE.water.drop(b.x, b.y, d * V.U * rnd(0.05, 0.13), V.U * 0.02, V.U * rnd(0.16, 0.34), V.U * rnd(0.004, 0.006));
      }
      if (k >= 1) return land();
    }
    b.dy = 0;
    b.lid += ((T.stage === 'out' ? 0.05 : 0) - b.lid) * Math.min(1, dt * 20);
    b.glow = 0.5;
    b.next = 9;
    spring(b, dt);
    if (!T.g || T.g.over) return;
    // the end of your tongue is on it, wherever it goes
    Object.assign(T.g.target, tip(b));
    if (T.stage !== 'out') {
      T.g.tx = T.g.target.x;
      T.g.ty = T.g.target.y;
      if (!V.calm) h.leanTo = clamp((b.x - h.x) / V.U, -1, 1) * 0.12 - Math.sign(b.x - h.x) * 0.16 * Math.min(1, T.t * 5);
    }
    V.tied = true; // so nobody else sends it after a fly meanwhile, except you
  }
  // A wet thud.
  function land() {
    const T = tow,
      h = V.hero,
      { x, y, z } = T.b;
    if (T.g && !T.g.over) T.g.hold = Math.max(0, T.g.t - T.g.out);
    tow = null;
    const n = Math.min(count()[0], PILE.length);
    if (!n) return;
    const b = box('pile', n - 1);
    Object.assign(b, { x, y, z, lid: 0, sq: 0, sqv: 11, next: 0.5, up: 0 });
    A.sfx('boxthud', { pan: (x / V.W) * 1.4 - 0.7 });
    V.burst(x, y, 10, ['#e8fbf2', '#bfe9dc', '#8fd0c0'], 0.7, 1.1);
    V.ripple(h.x, h.y, h.size * 1.15);
    if (V.stir) V.stir(0.5, y);
    if (!V.calm) {
      h.sqv += 7;
      if (TE.arrivals) TE.arrivals.push(h, 0.2, -0.5);
      V.shake = Math.max(V.shake, 0.22);
    }
    const tapT = T.tapT;
    // If you have gone back to your flies meanwhile, it waits.
    V.after(0.42, () => V.tapT === tapT && !V.whip && !V.taken('box') && open(rect(b)));
  }
  const rect = b => {
    const r = V.cv.getBoundingClientRect();
    return { x: r.left + b.x, y: r.top + b.y, z: b.z };
  };

  // Which one is under the finger. They are small on a phone, and a finger is not.
  function under(x, y) {
    let best = null,
      bd = 1e9;
    for (const b of shown) {
      const dx = Math.abs(x - b.x),
        dy = y - (b.y - b.z * 0.38),
        d = Math.hypot(dx, dy);
      if (dx < Math.max(25, b.z * 0.68) && Math.abs(dy) < Math.max(25, b.z * 0.62) && d < bd) {
        bd = d;
        best = b;
      }
    }
    return best && [best, bd];
  }
  V.join('touch', (x, y, r, how) => {
    if (how !== 'tap' || V.tapT !== V.t || hidden() || tow || Q) return false; // a hand that is only passing does not want a box
    const [b, d] = under(x, y) || [];
    if (!b) return false;
    // a fly under the finger always wins, and so does somebody who is sitting in front of it
    const [f] = V.near(x, y, r),
      q = b.kind === 'pile' ? null : V.toadAt(x, y);
    if (f && G().canLick() && Math.hypot(f.x - x, f.y - y) < Math.max(d, f.size * 0.6)) return false;
    if (q && q.v > b.v && Math.hypot(q.x - x, q.y - q.size * 0.45 - y) / q.size < d / b.z) return false;
    S().quiet = 0;
    if (b.kind !== 'pile') bring(b);
    else {
      b.sqv = -6;
      A.sfx('boxlid', {});
      open(rect(b));
    }
    return true;
  }, true);
  V.join('step', dt => {
    if (known !== G()) wire(G());
    stepBoxes(dt);
    stepTow(dt);
  });
  let known = null;
  function wire(g) {
    known = g;
    const B = g.state.box;
    // The page was shut in the middle of pouring. Nobody has lost anything.
    if (B.in && !Q) {
      g.state.flies += B.in;
      B.in = 0;
    }
    g.on('box', () => {
      boxes.delete('float0');
      pace = null;
      A.sfx('boxcome', { pan: 0.7 });
      // when it has come round the corner, everybody has a look
      V.after(4.5, () => {
        const b = shown.find(b => b.kind === 'float');
        if (b && TE.arrivals) TE.arrivals.stare(b.x, b.y - b.z * 0.4, 1.4, 0.7);
      });
    }).on('boxKept', p => {
      if (p.how !== 'stuck' || hidden()) return;
      const { x, y } = reeds();
      rustle(-0.5);
      if (!V.calm) {
        if (TE.water && wetAt(x, y)) TE.water.crown(x, y, 1);
        Object.assign(box('reeds', 0), { sq: -0.6, sqv: 9 }); // it bobs up in the middle of them
      }
      V.ripple(x, y, V.U * 0.09);
    });
  }
  V.stage.box = () => !!(tow || Q);

  /* ---------- opening it ---------- */
  // A page of its own, as large as the screen. The pond goes out of focus, and the box is in the middle of it on a lily pad. What you pour in has
  // really left your count (g.state.box.in), and until the lid goes up you can have it back.
  const CLIMB = { shut: 0.34, step: 0.5, wait: 0.56 }, // the lid comes down, then so long for each colour, and a moment more before it goes up again
    lidAt = t => CLIMB.shut + CLIMB.step * t + CLIMB.wait, // three seconds for the rarest
    SEEN = 0.5, // and half a second later you can see who it is
    CARD = 1.5; // and a second after that you are told
  const fmt = n => TE.fmt(n),
    esc = t => TE.ui.esc(t),
    low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
    cap = t => t[0].toUpperCase() + t.slice(1),
    flies = n => fmt(n) + (n === 1 ? ' fly' : ' flies');
  // 62.4%, 4.1%, 0.62%, 0.05%.
  const pct = v => ((v *= 100) === 0 ? '0' : v >= 0.995 ? v.toFixed(1) : v >= 0.0995 ? v.toFixed(2) : v.toPrecision(v < 0.00995 ? 1 : 2)) + '%';
  const HTML = () => `<canvas aria-hidden="true"></canvas>
    <p class="purse" aria-hidden="true"><b></b> <span></span></p>
    <div class="stage"></div>
    <div class="side">
      <div class="odds"><h2 tabindex="-1">What might be in it</h2>
        <ul>${X.TIERS.slice(0, 5).map(t => `<li style="--c:${t.col}"><span>${t.name}</span><i><u></u></i><b></b></li>`).join('')}</ul>
        <p class="note"></p></div>
      <div class="pour">
        <p class="amount"><b></b> <small></small></p>
        <button class="hold"><i></i><span>Hold to pour in flies</span></button>
        <input type="range" min="0" max="1000" value="0" aria-label="How many flies">
        <p class="ask"><button class="quiet" data-back>Take it back</button><button class="gold" data-open>Open it</button></p>
        <p class="tell"><span role="status"></span> <span aria-hidden="true"></span></p></div>
      <div class="newcomer" hidden></div>
    </div>
    <button class="x" aria-label="Not now">×</button>`;

  function open(from) {
    const s = S();
    if (Q || !G() || !s.box.have || s.flags.egg || V.egg || V.only || (TE.finale && TE.finale.on)) return false;
    const d = TE.ui.el('dialog', 'boxing dark', HTML()),
      $ = q => d.querySelector(q);
    // a: how much of the page there is. t: how old it is. cam: where the box is on it, and how large; to: where that is going
    Q = { d, $, cv: $('canvas'), stage: $('.stage'), from, a: 0, t: 0, cam: null, to: null, purse: '' };
    Object.assign(Q, { flies: [], bits: [], rings: [], sq: 0, sqv: 0, shake: 0, held: 0, owe: 0 });
    fresh();
    Q.c = Q.cv.getContext('2d');
    Q.cv.anew = () => {
      Q.leaf = Q.kept = Q.shape = Q.ghosts = null;
      Q.cut = false;
      behind();
    };
    d.setAttribute('aria-label', 'A box');
    d.tabIndex = -1;
    document.body.append(d);
    if (V.letGo) V.letGo();
    V.keyHeld = false;
    wireUp(d, $);
    d.showModal();
    stepBoxes(0);
    V.draw(); // the pond, without the box that has just been picked up
    layout();
    Q.cam = from ? { ...from } : { ...Q.to, y: Q.to.y + 30 };
    Q.was = V.covered;
    V.covered = () => (Q ? Q.a >= 1 : false);
    refresh();
    seat($('.hold') || $('[data-rares]'));
    A.sfx('boxopen');
    Q.last = performance.now();
    Q.raf = requestAnimationFrame(frame);
    return true;
  }

  // A box that nobody has touched. phase: 'pour', then 'climb' (the light), 'burst' (the lid is off) and 'who' (the card), and at: since when.
  // k: how much light there is in it, col: which, and goal: how much there ought to be.
  const fresh = () => Object.assign(Q, { phase: 'pour', at: 0, r: null, k: 0, goal: 0, lid: 0, col: GOLD, snail: 1, crawl: 0, eyes: [] });

  /* what can be pressed */
  function wireUp(d, $) {
    const hold = $('.hold'),
      bar = $('input');
    const start = e => {
      if (Q.phase !== 'pour' || Q.pouring) return;
      if (e && e.button > 0) return;
      A.start();
      if (S().flies + inside() < R().least()) return refuse();
      Q.pouring = true;
      Q.held = 0;
      Q.before = inside();
      Q.owe = Math.min(9, Q.owe + 3);
      put((Q.want = Math.max(R().least(), Q.before * 1.03))); // even a tap is enough for the smallest there is
      hold.classList.add('on');
    };
    const stop = () => {
      if (!Q || !Q.pouring) return;
      Q.pouring = false;
      if (Q.held < 0.2) put(Math.max(inside(), Q.before * 1.25)); // only a tap: a quarter more
      hold.classList.remove('on');
      A.sfx('boxclap', { k: Q.k });
      refresh();
    };
    hold.addEventListener('pointerdown', e => {
      try {
        hold.setPointerCapture(e.pointerId);
      } catch (_) {}
      start(e);
    });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) hold.addEventListener(k, stop);
    hold.addEventListener('contextmenu', e => e.preventDefault());
    hold.addEventListener('keydown', e => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (!e.repeat) start();
    });
    hold.addEventListener('keyup', e => (e.key === ' ' || e.key === 'Enter') && stop());
    // Somebody whose device presses buttons for them has not held anything: they get one step at a time.
    hold.addEventListener('click', e => {
      if (e.detail || Q.pouring || Q.phase !== 'pour') return;
      put(Math.max(R().least(), inside() * 1.5));
      refresh();
    });
    bar.addEventListener('input', () => {
      const least = R().least(),
        all = total(),
        v = +bar.value;
      A.start();
      if (all < least) return refuse();
      const was = inside();
      put(v ? least * Math.pow(all / least, (v - 1) / 999) : 0);
      Q.owe = Math.max(-14, Math.min(14, Q.owe + (inside() > was ? 2 : -1)));
      refresh(bar);
    });
    $('[data-back]').onclick = () => {
      const n = inside();
      if (!n) return;
      put(0);
      spill(n);
      refresh();
      seat(hold);
    };
    $('[data-open]').onclick = unseal;
    $('.x').onclick = () => leave();
    d.addEventListener('cancel', e => {
      e.preventDefault();
      Q.phase === 'climb' || Q.phase === 'burst' ? skip() : leave();
    });
    d.addEventListener('pointerdown', e => {
      if (e.target.closest('button,input,.side')) return;
      if (Q.phase === 'climb' || Q.phase === 'burst') skip();
      else if (Q.phase === 'who') poke(e.clientX, e.clientY);
      else if (Q.phase === 'pour') knock(e.clientX, e.clientY);
    });
    d.addEventListener('keydown', e => {
      if ((Q.phase === 'climb' || Q.phase === 'burst') && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        skip();
      }
    });
    d.addEventListener('close', gone);
    Q.size = () => layout();
    addEventListener('resize', Q.size);
    // and the words may need more room than they did
    Q.seen = new ResizeObserver(() => Q && Q.cam && aim());
    Q.seen.observe(Q.stage);
  }

  /* what is in it */
  const inside = () => S().box.in || 0,
    total = () => Math.floor(S().flies + inside());
  // So many, and no more than there are. They leave your count, or come back to it.
  function put(n) {
    const s = S(),
      had = inside();
    n = clamp(Math.floor(n) || 0, 0, total());
    s.flies += had - n;
    if (s.flies < 0) s.flies = 0;
    s.box.in = n;
  }
  // Uh-uh.
  function refuse() {
    A.sfx('no');
    const t = Q.$('.tell');
    if (!V.calm && t.animate) t.animate({ translate: ['0', '-5px', '4px', '-2px', '0'] }, { duration: 230 });
  }
  // Everything that is written there. bar: the one that is being moved just now, which is not to be moved back.
  function refresh(bar) {
    if (Q.phase !== 'pour') return;
    const g = G(),
      r = g.rares,
      n = inside(),
      least = r.least(),
      all = total(),
      o = r.odds(Math.max(n, least)),
      { $ } = Q,
      set = TE.ui.set;
    // more light, the rarer it could get
    Q.goal = n ? 1 - Math.exp(-r.luck(n) / 3.4) : 0;
    Q.rows = Q.rows || [...Q.d.querySelectorAll('.odds li')].map(li => [li.querySelector('u'), li.querySelector('b')]);
    Q.rows.forEach(([u, b], i) => {
      set(b, pct(o[i]));
      u.style.width = o[i] ? `max(3px, ${(o[i] * 100).toFixed(2)}%)` : 0;
    });
    const B = g.state.box;
    set(
      $('.note'),
      !g.state.life.boxes
        ? 'The first one is never less than rare.'
        : B.dry > 2
          ? `The last ${B.dry} had nobody legendary in them, so this one is luckier.`
          : B.kind
            ? 'You have let somebody go, so this one is luckier.'
            : ''
    );
    if (r.full()) return noRoom();
    const poor = all < least,
      most = !poor && n >= all,
      hold = $('.hold'),
      i = $('input'),
      inc = g.derived.income,
      wait = inc > 0 ? (least - all) / inc : 0,
      saving = g.goalCost && g.state.save && g.goalCost(); // somebody has set their heart on something else (ui.js)
    set($('.amount b'), n ? flies(n) : 'Nothing in it yet');
    set($('.amount small'), n ? `${TE.span((n / r.minute()) * 60)} of flies` : `the least is ${flies(least)}`);
    hold.setAttribute('aria-disabled', poor || most);
    hold.style.setProperty('--f', all ? clamp(n / all, 0, 1).toFixed(3) : 0);
    set(hold.lastChild, most ? 'That is all of them' : 'Hold to pour in flies');
    i.disabled = poor;
    if (i !== bar) i.value = n < least || poor ? 0 : all <= least ? 1000 : Math.round(1 + (999 * Math.log(n / least)) / Math.log(all / least));
    i.setAttribute('aria-valuetext', n ? `${flies(n)}. ${X.TIERS.slice(0, 5).map((t, j) => `${t.name} ${pct(o[j])}`).join(', ')}` : 'nothing');
    $('[data-back]').disabled = !n;
    $('[data-open]').disabled = !(n >= least);
    const [say, soon] = $('.tell').children;
    set(
      say,
      poor
        ? `It takes at least ${flies(least)}, and you have ${fmt(all)}.`
        : n && n < least
          ? `The pond catches more than it did, and that is not enough any longer. The least is ${flies(least)}.`
          : saving
            ? `You are saving up for something that costs ${fmt(saving)}.`
            : ''
    );
    set(soon, poor && wait > 0 && wait < 86400 ? `There will be enough in ${TE.span(Math.max(1, wait))}.` : '');
  }
  function noRoom() {
    if (Q.d.classList.contains('noroom')) return;
    Q.d.classList.add('noroom');
    Q.$('.pour').innerHTML = `<p class="room">There is no room for anybody else.
      You have ${R().room} rares already, and one of them would have to go first.</p>
      <p class="ask"><button class="gold" data-rares>To the Rares</button></p>`;
    Q.$('[data-rares]').onclick = () => leave(() => TE.ui.show('rares'));
  }
  // Whoever came with the keyboard finds it on what there is to press next. For a finger there is no need to draw a ring round that.
  let byKey = false;
  root.addEventListener('keydown', () => (byKey = true), true);
  root.addEventListener('pointerdown', () => (byKey = false), true);
  function seat(n) {
    ((byKey && n) || Q.d).focus({ preventScroll: true });
  }

  /* where everything is */
  const MOST = 460; // on a very large screen there is room round it
  function layout() {
    if (!Q) return;
    const W = (Q.W = innerWidth),
      H = (Q.H = innerHeight),
      // paper has grain and edges, and a telephone has three dots where others have two. It is small enough for that
      d = (Q.dpr = Math.min(TE.sheets.any && W * H < 5e5 ? 2.5 : 2, root.devicePixelRatio || 1) * (V.slow ? 0.8 : 1));
    Q.cv.width = Math.round(W * d);
    Q.cv.height = Math.round(H * d);
    behind();
    aim();
    picture();
  }
  function aim() {
    const r = Q.stage.getBoundingClientRect(),
      all = Q.phase === 'climb' || Q.phase === 'burst', // then there is nothing else on the page
      top = Q.phase === 'who' ? 6 : Math.min(46, r.height * 0.13), // the count is up there
      [x, y, w, h] = all ? [0, 0, Q.W, Q.H] : [r.left, r.top + top, r.width, r.height - top];
    if (all) {
      const z = Math.min(w / 1.75, h / 2.1, MOST);
      Q.to = { x: w / 2, y: h * 0.5 + z * 0.4, z };
    } else if (Q.phase === 'who') {
      const z = Math.min(w / 1.6, h / 1.38, MOST);
      Q.to = { x: x + w / 2, y: y + h * 0.5 + z * 0.42, z };
      Q.right = x + w;
    } else {
      const z = Math.min(w / 1.9, h / 1.7, MOST);
      Q.to = { x: x + w / 2, y: y + h * 0.5 + z * 0.46, z };
    }
  }
  // The pond, seen by somebody who is looking at something else: a very small picture of it, made large again.
  function behind() {
    if ((Q.bg = TE.paperNest.den(Q))) return;
    const cv = V.cv,
      a = paper(36, (36 * cv.height) / cv.width),
      b = paper(150, (150 * cv.height) / cv.width),
      W = Q.W / 3,
      H = Q.H / 3,
      p = (Q.bg = paper(W, H)),
      c = p.getContext('2d');
    a.getContext('2d').drawImage(cv, 0, 0, a.width, a.height);
    let g = b.getContext('2d');
    g.imageSmoothingQuality = 'high';
    for (let i = 0; i < 9; i++) {
      // nine times over, each a little to one side, so that no squares are left in it
      g.globalAlpha = 1 / (i + 1);
      g.drawImage(a, ((i % 3) - 1) * 3, (Math.floor(i / 3) - 1) * 3, b.width, b.height);
    }
    const k = Math.max(W / b.width, H / b.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(b, (W - b.width * k) / 2, (H - b.height * k) / 2, b.width * k, b.height * k);
    c.fillStyle = 'rgba(5,34,36,.52)';
    c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.2, W / 2, H * 0.42, Math.hypot(W, H) * 0.58);
    g.addColorStop(0, 'rgba(4,22,26,0)');
    g.addColorStop(1, 'rgba(4,22,26,.82)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  /* the clock */
  function frame(now) {
    if (!Q) return;
    Q.raf = requestAnimationFrame(frame);
    const real = clamp((now - Q.last) / 1000, 0, 0.5);
    Q.last = now;
    try {
      step(Math.min(real, 0.1), real);
      if (Q) picture();
    } catch (e) {
      V.oops(e);
    }
  }
  const crossed = at => Q.was2 < at && Q.at >= at;
  // dt: for whatever moves. real: how long it has really been, because on a slow machine nobody is to be kept waiting any longer.
  function step(dt, real) {
    if (S().flags.egg || V.only) return Q.d.close(); // it is another life
    Q.t += dt;
    Q.was2 = Q.at;
    Q.at += real; // since this part of it began
    const calm = V.calm;
    if (Q.off !== undefined) {
      // on the way out
      Q.off += dt;
      Q.a = 1 - ramp(Q.off, 0, 0.28);
      if (!Q.r && Q.from && !calm) for (const k in Q.cam) Q.cam[k] = lerp(Q.cam[k], Q.from[k], Math.min(1, dt * 13));
      if (Q.off >= 0.3) return Q.d.close();
    } else {
      Q.a = ramp(Q.t, 0, 0.26);
      if (Q.t > 0.2 && !Q.lit) {
        Q.lit = true;
        Q.d.classList.remove('dark');
      }
      const f = 1 - Math.exp(-dt * (calm ? 20 : Q.t < 0.6 ? 11 : 7));
      for (const k in Q.cam) Q.cam[k] += (Q.to[k] - Q.cam[k]) * f;
    }
    if ((Q.hush = (Q.hush || 0) - dt) < 0) {
      Q.hush = 0.3;
      A.hold(0.55); // everybody else holds their breath
    }
    if (Q.phase === 'pour') stepPour(dt);
    else stepOpen(dt);
    // springs
    for (let i = 0; i < 3; i++) {
      Q.sqv += (-Q.sq * 520 - Q.sqv * 19) * (dt / 3);
      Q.sq = clamp(Q.sq + Q.sqv * (dt / 3), -0.7, 0.7);
    }
    for (const b of Q.bits) {
      b.t += dt;
      b.vy += (b.g || 0) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += (b.spin || 0) * dt;
    }
    Q.bits = Q.bits.filter(b => b.t < b.life);
    for (const q of Q.rings) q.t += dt;
    Q.rings = Q.rings.filter(q => q.t < 1.2);
    stepFlies(dt);
    purse();
  }
  function stepPour(dt) {
    const calm = V.calm;
    if (Q.pouring) {
      // slowly at first, and then faster and faster: it doubles, and doubles again
      Q.held += dt;
      Q.want = Math.min(Q.want * Math.exp(dt * (0.55 + 1.3 * Math.min(1, Q.held / 1.5))), total() * 1.0001);
      put(Q.want);
      if (inside() < total()) Q.owe = Math.min(9, Q.owe + dt * (12 + 46 * Math.min(1, Q.held / 2.4)));
      if (Q.snail > 0.05) Q.snail = Math.max(0.05, Q.snail - dt * 4); // it does not like the draught
    } else {
      Q.snail = Math.min(1, Q.snail + dt * 0.7);
      if (Q.snail > 0.9 && Q.crawl < 44 && !calm) Q.crawl += dt * (0.55 + 0.45 * Math.sin(Q.t * 2.1)); // it has somewhere to be
    }
    Q.k += ((Q.goal || 0) - Q.k) * Math.min(1, dt * (calm ? 3 : 7));
    // the lid is up for whoever is on their way in or out, and otherwise it rattles
    const busy = Q.pouring || Q.flies.some(f => f.in || f.t < 0.3),
      up = busy ? 0.42 + 0.2 * Q.k : 0.03 + 0.07 * Q.k + (calm ? 0 : Math.max(0, Math.sin(Q.t * 2.3)) ** 9 * 0.09);
    Q.lid += (up - Q.lid) * Math.min(1, dt * (up > Q.lid ? 13 : 20));
    Q.shake = calm ? 0 : (Q.pouring ? 0.5 : 0.15) * Q.k + (Q.k > 0.7 ? (Q.k - 0.7) * 2 : 0);
    if ((Q.tick = (Q.tick || 0) - dt) < 0) {
      Q.tick = 0.08;
      refresh();
    }
    if ((Q.humAt = (Q.humAt || 0) - dt) < 0 && Q.k > 0.04) {
      Q.humAt = 0.26;
      A.sfx('boxhum', { k: Q.k, on: Q.pouring ? 1 : 0.55 });
    }
  }

  /* flies, on their way in */
  const FLIES = 64,
    // bx, by: which way round it goes. z: how large it is
    send = o => Q.flies.push({ id: 'fly', seed: rnd(0, 9), z: rnd(0.8, 1.2), ...o });
  function mouthAt() {
    at(2, TALL, 4);
    const k = Q.cam.z / 100;
    return [Q.cam.x + px * k, Q.cam.y + py * k];
  }
  function stepFlies(dt) {
    const p = Q.purseAt || [60, 40];
    while (Q.owe >= 1 && Q.phase === 'pour') {
      Q.owe--;
      if (Q.flies.length >= FLIES) continue;
      const tier = Math.max(0, G().derived.flyTier - (Math.random() < 0.3 ? 1 : 0)),
        life = rnd(0.52, 0.74) - 0.2 * Math.min(1, Q.held / 3);
      send({ in: true, x: p[0] + rnd(-0.5, 0.5) * p[2], y: p[1] + rnd(-6, 8), t: rnd(-0.05, 0), life, bx: rnd(-0.16, 0.3), by: rnd(0.05, 0.34) });
      if (tier) Q.flies[Q.flies.length - 1].id += tier;
    }
    stepBite(dt);
    let home = 0;
    for (const f of Q.flies) if ((f.t += dt) >= f.life) home += f.in ? 1 : 0;
    if (home) {
      Q.sqv += V.calm ? 0 : Math.min(3.2, 1 + home * 0.5) * (1 - 0.5 * Q.k);
      A.sfx('boxin', { k: Q.k });
      if (Q.rings.length < 5 && Math.random() < 0.2) Q.rings.push({ t: 0, k: 0.8 + 0.5 * Q.k });
    }
    Q.flies = Q.flies.filter(f => f.t < f.life);
  }
  // Whoever is in there has not eaten for some time. Now and then one of the flies does not get as far as the lid.
  const BITE = [0.075, 0.14]; // out, and home
  function holeAt() {
    on(FRONT, HOLES[2], TALL * 0.84, 1 + swell({ big: 9 * Q.k }, HOLES[2], HW, TALL * 0.84), 0);
    const k = (Q.cam.z / 100) * (1 + 0.11 * Q.k);
    return [Q.cam.x + px * k, Q.cam.y + py * k];
  }
  function stepBite(dt) {
    const L = Q.bite;
    if (!L) {
      if (!Q.pouring || V.calm || (Q.biteIn = (Q.biteIn === undefined ? 0.7 : Q.biteIn) - dt) > 0) return;
      const f = Q.flies.find(f => f.in && f.x1 && f.t / f.life > 0.5 && f.t / f.life < 0.72);
      if (!f) return;
      Q.biteIn = rnd(1.1, 2.4);
      Q.bite = { t: 0, x: f.x1, y: f.y1, f: null, fly: f };
      A.sfx('flick', { out: BITE[0], v: 0.5 });
      return;
    }
    const was = L.t;
    L.t += dt;
    if (was < BITE[0] && L.t >= BITE[0]) {
      if (Q.flies.includes(L.fly)) {
        L.x = L.fly.x1;
        L.y = L.fly.y1;
        Q.flies = Q.flies.filter(f => f !== L.fly);
      }
      L.f = L.fly;
      A.sfx('lap', {});
    }
    if (L.t >= BITE[0] + BITE[1]) {
      Q.bite = null;
      Q.sqv += 2.5;
    }
  }
  function drawBite(c) {
    const L = Q.bite;
    if (!L || Q.phase !== 'pour') return;
    const [x, y] = holeAt(),
      e = L.t < BITE[0] ? eOut(L.t / BITE[0]) : 1 - Math.pow(ramp(L.t, BITE[0], BITE[0] + BITE[1]), 2),
      X1 = lerp(x, L.x, e),
      Y1 = lerp(y, L.y, e);
    const line = [[x, y], [(x + X1) / 2 + (Y1 - y) * 0.14, (y + Y1) / 2, X1, Y1]];
    if (TE.paperNest.on) TE.tongue.strip(c, line, Q.cam.z * 0.03, { ...V.PINK, k: 1 });
    else V.tonguePath(c, Q.cam.z * 0.021, line);
    if (L.f) drawFly(c, L.f.id, X1, Y1, clamp(Q.cam.z * 0.12, 18, 34) * (0.4 + 0.6 * e), Q.t, 0.4);
  }
  // And out again, all of them, a little ruffled.
  function spill(n) {
    const [x, y] = mouthAt(),
      many = clamp(Math.round(5 + 2.4 * Math.log2(1 + (60 * n) / R().minute())), 5, 26);
    for (let i = 0; i < many; i++) send({ in: false, x, y, t: -i * 0.018, life: rnd(0.55, 0.8), bx: rnd(-0.3, 0.3), by: rnd(0.1, 0.4) });
    A.sfx('boxout');
    Q.sqv += V.calm ? 0 : 6;
  }
  function drawFlies(c) {
    const p = Q.purseAt || [60, 40],
      [mx, my] = mouthAt(),
      size = clamp(Q.cam.z * 0.13, 20, 36);
    for (const f of Q.flies) {
      if (f.t < 0) continue;
      const u = f.t / f.life,
        e = f.in ? u * u * (1.5 - 0.5 * u) : eOut(u),
        [x0, y0, x1, y1] = f.in ? [f.x, f.y, mx, my] : [mx, my, p[0], p[1]],
        cx = lerp(x0, x1, 0.45) + f.bx * Q.W * 0.5,
        cy = Math.min(y0, y1) - (f.in ? -0.12 : 0.1) * Q.H + f.by * Q.H * 0.35 * (f.in ? 1 : -1),
        v = 1 - e,
        x = v * v * x0 + 2 * v * e * cx + e * e * x1 + Math.sin(f.seed + f.t * 17) * 4 * v,
        y = v * v * y0 + 2 * v * e * cy + e * e * y1 + Math.cos(f.seed + f.t * 13) * 4 * v,
        k = f.in ? Math.min(1, 0.4 + u * 4) * (1 - 0.45 * ramp(u, 0.75, 1)) : 1 - 0.4 * u;
      f.x1 = x;
      f.y1 = y;
      drawFly(c, f.id, x, y, size * f.z * k, f.t + f.seed, clamp((x1 - x0) / Q.W, -0.4, 0.4));
    }
  }
  // Your count, exactly where it always is, so that you can see where they are coming from.
  function purse() {
    const n = Math.max(0, Math.floor(S().flies + 1e-6)),
      w = TE.words(n, true),
      key = w.join();
    if (key === Q.purse) return;
    const b = Q.$('.purse b'),
      form = t => t.replace(/\d/g, '0');
    if (form(w[0]) !== form((Q.purse || '').split(',').slice(0, -1).join())) {
      b.innerHTML = [...w[0]].map(q => (q >= '0' && q <= '9' ? `<i>${q}</i>` : `<u>${q}</u>`)).join('');
      Q.purseAt = null;
    } else [...w[0]].forEach((q, i) => b.childNodes[i].firstChild.data !== q && (b.childNodes[i].firstChild.data = q));
    TE.ui.set(Q.$('.purse span'), (w[1] ? w[1] + ' ' : '') + (n === 1 ? 'fly' : 'flies'));
    Q.purse = key;
    if (Q.purseAt) return;
    const r = b.getBoundingClientRect();
    Q.purseAt = [r.left + r.width / 2, r.top + r.height * 0.55, r.width];
  }

  /* the lid comes down */
  function unseal() {
    if (Q.phase !== 'pour') return;
    const s = S(),
      n = inside(),
      g = G();
    if (g.rares.full() || n < g.rares.least()) return refuse();
    // From here on it has happened, whatever becomes of this page.
    s.flies += n;
    s.box.in = 0;
    const r = g.rares.openBox(n);
    if (!r) {
      put(n);
      return refresh();
    }
    TE.main.save();
    Q.r = r;
    Q.look = TE.variants.look(r);
    Q.fit = measure(Q.look);
    Q.shape = Q.ghosts = null;
    Q.cut = Q.pouring = false;
    Q.owe = 0;
    Q.flies = [];
    Q.phase = 'climb';
    Q.d.classList.add('dark');
    Q.d.focus({ preventScroll: true });
    Q.at = Q.was2 = 0;
    Q.n = -1;
    aim();
    Q.z0 = Q.to.z;
    Q.size0 = Math.min((1.22 * Q.z0) / Q.fit.w, (0.98 * Q.z0) / Q.fit.h);
    TE.paperToads.expect(Q.look, Q.size0 * Q.dpr);
    TE.toads.drawToad(paper(1).getContext('2d'), Q.look, 0, 0, Q.size0, {}, Q.dpr); // so that it has been painted by the time it is wanted
    A.sfx('boxshut');
    Q.sqv += V.calm ? 0 : 9;
  }
  // It is going to be as large as nothing else on a page, and is cut from a large sheet while the box is still shut. If that is still on its way when
  // it is time, the box stays shut a little longer. No, if there is nothing to be cut yet.
  function cut() {
    if (Q.cut || !TE.sheets.any) return true;
    if (!TE.paperToads.expect(Q.look, Q.size0 * Q.dpr)) return false;
    const c = paper(1).getContext('2d');
    c.scale(Q.dpr, Q.dpr); // the pieces are as many dots large as they are going to be
    for (const blink of [1, 0.4, 0]) TE.toads.drawToad(c, Q.look, 0, 0, Q.size0, { blink, whole: 1 }, Q.dpr);
    return (Q.cut = true);
  }
  const tint = i => X.TIERS[i].col;
  function stepOpen(dt) {
    const r = Q.r,
      calm = V.calm,
      T = Q.at;
    if (Q.phase === 'climb') {
      Q.lid += (0 - Q.lid) * Math.min(1, dt * 30);
      Q.snail = Math.max(0, Q.snail - dt * 5);
      const n = Math.min(r.t, Math.floor((T - CLIMB.shut) / CLIMB.step));
      if (n > Q.n) {
        // one more. It may be the last
        Q.n = n;
        Q.since = 0;
        A.sfx('boxstep', { i: n });
        if (!calm) Q.sqv += 7 + n * 1.5;
        Q.rings.push({ t: 0, k: 1 + n * 0.2 });
        sparks(5 + n * 4, tint(n), 0.5 + n * 0.12);
      }
      Q.since = (Q.since || 0) + dt;
      cut();
      const p = Math.max(0, Q.n),
        e = ramp(Q.since, 0, calm ? 0.35 : 0.13);
      Q.col = Q.n < 0 ? tint(0) : mix(tint(Math.max(0, p - 1)), tint(p), e);
      Q.k += ((Q.n < 0 ? 0.04 : 0.5 + 0.11 * p) - Q.k) * Math.min(1, dt * (Q.n < 0 ? 26 : 9));
      Q.shake = calm || Q.n < 0 ? 0 : 0.35 + 0.22 * p + 0.5 * ramp(T, lidAt(r.t) - 0.4, lidAt(r.t));
      if (T >= lidAt(r.t) && (cut() || T > lidAt(r.t) + 1.5)) burst();
      return;
    }
    // it is open
    Q.shake = 0;
    if (crossed(0.36)) {
      A.sfx('boxwalls');
      Q.sqv += calm ? 0 : 5;
      Q.rings.push({ t: 0, k: 1.5 }, { t: -0.15, k: 1.2 });
    }
    // Nobody says anything. It opens its eyes, and there you both are.
    if (crossed(0.62)) A.sfx('open');
    if (crossed(0.95)) greet();
    if (Q.phase === 'burst' && T >= CARD) tell();
    if (Q.happy > 0) Q.happy -= dt;
    if (Q.puff > 0) Q.puff = Math.max(0, Q.puff - dt * 2.4);
    if (Q.hop || Q.hopv) {
      Q.hopv -= 5.2 * dt;
      Q.hop = Math.max(0, Q.hop + Q.hopv * dt);
      if (!Q.hop) {
        Q.hopv = 0;
        Q.sqv += 7;
      }
    }
    if (Q.phase === 'who' && T > 2 && (Q.blinkIn = (Q.blinkIn || 1.2) - dt) < 0) {
      Q.blinkIn = Math.random() < 0.25 ? 0.24 : rnd(1.8, 4.6);
      Q.blinkT = 0.17;
    }
    if (Q.blinkT > 0) Q.blinkT -= dt;
    // it looks at you, and now and then at something else
    if ((Q.lookIn = (Q.lookIn || 2.5) - dt) < 0) {
      Q.lookIn = rnd(0.9, 2.8);
      Q.gaze = Math.random() < 0.6 ? [0, 0.12] : [rnd(-0.8, 0.8), rnd(-0.6, 0.4)];
    }
    for (const i of [0, 1]) Q.gz[i] += (Q.gaze[i] - Q.gz[i]) * Math.min(1, dt * 11);
    if (r.t > 1 && Math.random() < dt * (r.t - 1) * 5) petal(r.t);
  }
  function skip() {
    if (Q.phase === 'climb') {
      Q.n = Q.r.t;
      Q.col = tint(Q.r.t);
      burst();
    } else if (Q.phase === 'burst' && Q.at > 0.2) {
      if (Q.at < 0.95) greet();
      Q.at = Math.max(Q.at, CARD);
      tell();
    }
  }
  function burst() {
    const t = Q.r.t;
    Q.phase = 'burst';
    Q.at = Q.was2 = 0;
    Q.col = tint(t);
    Q.shake = 0;
    Q.hop = Q.hopv = 0;
    Q.gaze = [0, 0.12];
    Q.gz = [0, 0.12];
    if (!V.calm) {
      Q.sqv = 9;
      Q.flash = 1;
    }
    A.sfx('boxpop', { t });
    A.dip(0.05, 0.12, 0.9); // even the water
    sparks(14 + t * 8, Q.col, 1.2);
    if (!V.calm)
      for (let i = 0; i < 9; i++) {
        const { x, y, z } = Q.cam,
          from = { x, y: y - z * 0.6, ...off(rnd(-2.7, -0.4), z * rnd(1.4, 2.8)), g: z * 5 };
        bit('chip', { ...from, life: 1.1, s: z * rnd(0.03, 0.06), a: rnd(0, 6), spin: rnd(-14, 14), col: pick(WOOD.out) });
      }
  }
  const pick = a => a[Math.floor(Math.random() * a.length)],
    off = (a, v) => ({ vx: Math.cos(a) * v, vy: Math.sin(a) * v }), // in that direction, that fast
    bit = (kind, o) => Q.bits.length < 140 && Q.bits.push({ kind, t: 0, a: 0, ...o }); // g: how heavy it is, s: how large
  // Now everybody may say something. The rarer it is, the more there is to say, and the more have come to see.
  function greet() {
    const t = Q.r.t;
    A.sfx('boxshow', { t });
    Q.puff = 1;
    A.sfx('ribbit', { id: Q.r.k, v: 1 });
    if (!V.calm) Q.sqv -= 4;
    const kinds = [...new Set(V.toads.map(q => q.id))].map(id => TE.toads.LOOKS[id]).filter(L => L && L.eye && L.eye.r > 6),
      n = [1, 3, 5, 9, 14][t],
      r = seeded(Q.r.u + 5);
    Q.eyes = Array.from({ length: kinds.length ? n : 0 }, (_, i) => {
      const side = i % 2 ? 1 : -1,
        L = kinds[Math.floor(r() * kinds.length)];
      return { ...L.eye, side, x: r(), y: 1.2 - 1.15 * ((i * 0.31 + 0.2 * r()) % 1), z: 0.65 + 0.6 * r(), t: -i * 0.12, seed: r() * 9 };
    });
    if (t > 1) for (let i = 0; i < (V.calm ? 4 : t * 12); i++) petal(t, true);
    Q.rings.push({ t: 0, k: 1.2 + t * 0.25 }, { t: -0.18, k: 1.1 + t * 0.25 });
  }
  function sparks(n, col, k) {
    const { x, y, z } = Q.cam;
    if (V.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI, 0),
        from = { x: x + Math.cos(a) * z * 0.5, y: y - z * 0.3 + Math.sin(a) * z * 0.3 };
      bit('mote', { ...from, ...off(a, z * rnd(0.3, 1.5) * k), g: z * 0.5, life: rnd(0.5, 1.2), s: z * rnd(0.008, 0.02), col });
    }
  }
  // Something light comes down from somewhere. Nobody has ordered it.
  function petal(t, first) {
    const z = Q.cam.z,
      from = { x: Q.cam.x + rnd(-1.5, 1.5) * z, y: first ? rnd(-0.12, 0.42) * Q.H : -10, vx: rnd(-0.08, 0.08) * z, vy: z * rnd(0.25, 0.5) },
      col = pick([tint(t), mix(tint(t), '#ffffff', 0.5), '#fff6d6']);
    bit('petal', { ...from, life: rnd(2.4, 4.2), s: z * rnd(0.022, 0.04), a: rnd(0, 6), spin: rnd(-2, 2), col });
  }

  /* what it says on the card */
  function tell() {
    const r = Q.r,
      g = G(),
      RR = g.rares,
      D = g.derived,
      K = X.TOAD[r.k],
      many = low(K.many),
      k = +(RR.leads(r) * D.x('lead.power')).toFixed(2),
      looks = TE.rares.words(r.l),
      w = Q.$('.newcomer'),
      led = RR.led(),
      same = led.find(q => q.k === r.k),
      last = same || (led.length >= D.leadSlots ? led.reduce((a, b) => (RR.leads(b) < RR.leads(a) ? b : a)) : null), // whose place it would take
      more = g.state.box.have && !RR.full(),
      here = g.bought(r.k),
      good = r.k === 'surinam' ? `Your Surinam toads have ${k}× as many young` : `All your ${many} catch ${k}× as much`,
      any = here ? ', and more of them turn up by themselves.' : `. There ${g.state.giga[r.k] ? 'is only the one' : 'are none'} in this life so far.`;
    Q.phase = 'who';
    w.innerHTML = `<p class="tier" style="--c:${tint(r.t)}">${X.TIERS[r.t].name}</p>
      <h2 tabindex="-1" aria-label="${esc(`${r.m}. ${X.TIERS[r.t].name} ${low(K.name)}.`)}">${esc(r.m)}</h2>
      <p class="kind">${esc(K.name)}. ${looks.length ? esc(cap(looks.join(looks.some(q => q.includes(',')) ? '; ' : ', '))) + '.' : ''}</p>
      <h3>When it is in charge</h3>
      <ul>
        <li>${esc(good + any)}</li>
        ${r.e.map(e => X.ELEMENT[e]).map(e => `<li style="--c:${e.col}"><b>${e.name}</b> in its blood. ${esc(e.does)}</li>`).join('')}
        ${Object.entries(r.n).map(([id, l]) => `<li><b>${X.KNACK[id].name}${l > 1 ? ' ' + l : ''}.</b> ${esc(X.KNACK[id].does(l))}</li>`).join('')}
      </ul>
      <p class="ask">
        <button class="gold" data-lead>Put it in charge${last ? `<small>instead of ${esc(last.m)}</small>` : ''}</button>
        <button class="quiet" data-keep>Keep it</button>
        ${more ? `<button class="quiet" data-more>Open another (${g.state.box.have})</button>` : ''}
      </p>`;
    const at = performance.now(),
      sure = fn => () => performance.now() - at > 350 && fn(); // whoever was only tapping to get on with it has not chosen anything
    w.querySelector('[data-keep]').onclick = sure(() => leave());
    if (more) w.querySelector('[data-more]').onclick = sure(again);
    w.querySelector('[data-lead]').onclick = sure(() => {
      if (!RR.lead(r.u, last ? g.state.lead.indexOf(last.u) : undefined)) return refuse();
      A.sfx('upgrade');
      A.sfx('ribbit', { id: r.k });
      jump();
      const b = w.querySelector('[data-lead]'),
        a = w.querySelector('[data-keep]');
      b.textContent = 'In charge';
      b.disabled = true;
      a.textContent = 'Back to the pond';
      seat(a);
      if (!more) Q.leaveAt = setTimeout(() => leave(), 1100);
    });
    Q.d.classList.remove('dark');
    Q.d.classList.add('told');
    w.hidden = false;
    aim();
    w.querySelector('h2').focus({ preventScroll: true });
  }
  function jump() {
    Q.happy = 0.5;
    if (!V.calm) {
      Q.hopv = 1.15;
      Q.hop = 0.001;
      Q.sqv = -5;
    }
  }
  // It has been poked. It says so.
  function poke(x, y) {
    const { cam } = Q;
    if (Math.hypot(x - cam.x, y - cam.y + cam.z * 0.4) > cam.z * 0.7) return;
    A.sfx('ribbit', { id: Q.r.k });
    Q.puff = 1;
    jump();
  }
  // Somebody knocks on the box. Somebody knocks back.
  function knock(x, y) {
    const { cam } = Q;
    if (Math.hypot(x - cam.x, y - cam.y + cam.z * 0.4) > cam.z * 0.75 || Q.t - (Q.knocked || -9) < 0.5) return;
    Q.knocked = Q.t;
    Q.sqv += V.calm ? 0 : 5;
    A.start();
    A.sfx('boxknock');
  }
  function again() {
    fresh();
    Object.assign(Q, { from: null, drop: Q.t, purseAt: null }); // drop: when it was let go of, somewhere up there
    const f = Q.$('.newcomer');
    f.hidden = true;
    f.innerHTML = '';
    Q.d.classList.remove('told', 'dark');
    aim();
    refresh();
    seat(Q.$('.hold'));
  }

  /* and away */
  function leave(then) {
    if (!Q || Q.off !== undefined) return;
    if (then) Q.then = then;
    Q.pouring = false;
    Q.d.classList.add('dark');
    Q.off = 0;
    A.sfx('tick');
  }
  function gone() {
    const q = Q;
    Q = null;
    clearTimeout(q.leaveAt);
    cancelAnimationFrame(q.raf);
    removeEventListener('resize', q.size);
    q.seen.disconnect();
    V.covered = q.was || null;
    q.d.remove();
    const s = S();
    if (s.box.in) {
      s.flies += s.box.in; // it has all been put back
      s.box.in = 0;
    }
    A.resume();
    if (q.r) {
      TE.main.save();
      // Now you are back, and whoever has something to say about it can be heard. Those it is in charge of have noticed.
      G().emit('boxShut', { rare: q.r, lead: s.lead.includes(q.r.u) });
      if (s.lead.includes(q.r.u) && !V.calm)
        V.toads.filter(t => t.id === q.r.k).forEach((t, i) => V.after(0.15 + i * 0.09, () => V.hop(t, 0.9)));
    }
    if (q.then) q.then();
    if (byKey) V.cv.focus({ preventScroll: true });
  }

  /* ---------- painting it ---------- */
  // Pale light on dark water is only grey, so what falls on something is a good deal stronger in colour than the thing it comes from.
  const WARM = { '#ffe27a': '#ff9d2a', '#ffd35a': '#ff961c', '#ff9d5c': '#ff5a14' }, // and yellow on teal is mud, so that one is orange
    warm = new Map();
  function deep(col) {
    if (WARM[col]) return WARM[col];
    let s = warm.get(col);
    if (s) return s;
    if (warm.size > 90) warm.clear();
    const v = TE.draw.hexToRgb(col),
      m = Math.min(...v) * 0.8,
      k = Math.max(...v) / (Math.max(...v) - m);
    warm.set(col, (s = '#' + v.map(q => Math.round((q - m) * k).toString(16).padStart(2, '0')).join('')));
    return s;
  }
  const lamps = TE.lost.keep(new Map()); // a round light, in any colour
  function lamp(col) {
    let s = lamps.get(col);
    if (s) return s;
    if (lamps.size > 60) lamps.clear();
    s = paper(128);
    const c = s.getContext('2d'),
      g = c.createRadialGradient(64, 64, 0, 64, 64, 64),
      d = deep(col);
    g.addColorStop(0, alpha(mix(col, '#ffffff', 0.25), 0.95));
    g.addColorStop(0.22, alpha(mix(d, col, 0.4), 0.62));
    g.addColorStop(0.55, alpha(d, 0.2));
    g.addColorStop(1, alpha(d, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    lamps.set(col, s);
    return s;
  }
  const fans = TE.lost.keep(new Map()); // light going out in all directions
  function fan(col, n) {
    const key = col + n;
    let s = fans.get(key);
    if (s) return s;
    s = paper(512);
    const c = s.getContext('2d'),
      g = c.createRadialGradient(256, 256, 20, 256, 256, 256),
      r = seeded(n * 31),
      d = deep(col);
    g.addColorStop(0, alpha(mix(col, '#ffffff', 0.4), 0.85));
    g.addColorStop(0.4, alpha(mix(d, col, 0.4), 0.42));
    g.addColorStop(1, alpha(d, 0));
    c.fillStyle = g;
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        w = (TAU / n) * (0.16 + 0.14 * r());
      c.moveTo(256, 256);
      c.lineTo(256 + Math.cos(a - w) * 260, 256 + Math.sin(a - w) * 260);
      c.lineTo(256 + Math.cos(a + w) * 260, 256 + Math.sin(a + w) * 260);
      c.closePath();
    }
    c.fill();
    fans.set(key, s);
    return s;
  }
  // The lily pad it is on: the same as yours. Painted once, as large as it is ever going to be.
  function leaf(c, x, y, r) {
    const R = Math.min(MOST, Math.min(Q.W, Q.H * 1.1) * 0.62) | 0;
    if (!Q.leaf || Q.leaf.R !== R) {
      const s = (Q.leaf = paper(R * 2.4 * Q.dpr, R * 1.2 * Q.dpr)),
        g = s.getContext('2d');
      s.R = R;
      g.scale(Q.dpr, Q.dpr);
      g.translate(R * 1.2, R * 0.55);
      TE.backdrop.padFor(S().pond)(g, 0, 0, R, { notch: -0.5 });
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      const d = TE.paperNest.on ? 'rgba(6,40,42,.2)' : g.createRadialGradient(s.width / 2, s.height * 0.4, 0, s.width / 2, s.height * 0.4, s.width * 0.5);
      if (d.addColorStop) {
        d.addColorStop(0, 'rgba(6,40,42,.06)');
        d.addColorStop(1, 'rgba(6,40,42,.62)');
      }
      g.fillStyle = d;
      g.fillRect(0, 0, s.width, s.height);
    }
    c.drawImage(Q.leaf, x - r * 1.2, y - r * 0.55, r * 2.4, r * 1.2);
  }
  // How large it is, and where its middle is, without asking whoever drew it.
  const sizes = new Map();
  function measure(name) {
    if (TE.paperNest.on) return TE.paperNest.fit(name); // it has the measurements, and need not look
    if (sizes.has(name)) return sizes.get(name);
    const p = paper(420, 420),
      c = p.getContext('2d', { willReadFrequently: true });
    let o = { x: 0, w: 1.2, h: 1, low: 0 };
    TE.toads.drawToad(c, name, 210, 300, 150, {}, 1);
    try {
      const a = c.getImageData(0, 0, 420, 420).data;
      let l = 420,
        r = 0,
        t = 420,
        b = 0;
      for (let y = 0; y < 420; y += 2)
        for (let x = 0; x < 420; x += 2)
          if (a[(y * 420 + x) * 4 + 3] > 60) {
            if (x < l) l = x;
            if (x > r) r = x;
            if (y < t) t = y;
            if (y > b) b = y;
          }
      if (r > l) o = { x: (l + r - 420) / 300, w: (r - l) / 150, h: (b - t) / 150, low: (b - 300) / 150 };
    } catch (_) {
      // somebody does not let us look at our own picture
    }
    sizes.set(name, o);
    return o;
  }

  // Where it is just now, and how much of the way down there is left.
  function where() {
    const { cam } = Q,
      calm = V.calm,
      jig = calm ? 0 : Q.shake * cam.z * 0.009,
      drop = Q.drop !== undefined ? 1 - ramp(Q.t - Q.drop, 0, 0.3) : 0,
      at = [cam.x + Math.sin(Q.t * 71) * jig, cam.y + Math.cos(Q.t * 83) * jig * 0.7 - (calm ? 0 : drop * drop * Q.H * 0.8), drop];
    if (Q.drop !== undefined && !drop) {
      Q.drop = undefined;
      A.sfx('boxthud', {});
      if (!calm) Q.sqv = 11;
      Q.rings.push({ t: 0, k: 1.5 });
    }
    return at;
  }
  function picture() {
    const { c, W, H, cam, dpr } = Q;
    if (!cam || !W) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (TE.paperNest.page(c, Q, GEO)) return;
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    if (Q.a < 1) c.clearRect(0, 0, W, H);
    c.globalAlpha = Q.a;
    c.drawImage(Q.bg, 0, 0, W, H);
    const z = cam.z,
      calm = V.calm,
      col = Q.col,
      climb = Q.phase === 'climb',
      open = Q.phase === 'burst' || Q.phase === 'who',
      T = open ? Q.at : 0,
      soft = open ? (calm ? ramp(T, 0, 0.5) : 1) : 0, // in calm nothing is suddenly bright
      dim = climb || open ? lerp(0.42 * Q.k + 0.3 * ramp(Q.at, 0, 0.3), 0.6 - 0.24 * ramp(T, 0.9, 1.8), soft) : 0.5 * Q.k;
    c.fillStyle = `rgba(2,16,22,${dim})`;
    c.fillRect(0, 0, W, H);
    if (open || climb) {
      // the dark takes on a little of whatever light there is
      c.globalAlpha = Q.a * lerp(0.5 * Q.k, 0.72, soft);
      c.fillStyle = mix('#04141a', deep(col), 0.2 + 0.06 * soft);
      c.fillRect(0, 0, W, H);
      c.globalAlpha = Q.a;
    }
    // it trembles, and the next one comes down from above
    const [x, y, drop] = where();
    // the light behind it, and going out from it
    c.globalCompositeOperation = 'screen';
    if (open) {
      const r = z * (2 + 0.14 * Q.r.t);
      c.globalAlpha = Q.a * (0.95 - 0.35 * ramp(T, 1.2, 2.6));
      c.drawImage(lamp(col), x - r, y - z * 0.45 - r, r * 2, r * 2);
      rays(c, x, y - z * 0.42, z, T);
    } else {
      const r = z * (1.25 + 0.75 * Q.k);
      c.globalAlpha = Q.a * (0.16 + 0.8 * Q.k) * (1 - drop);
      c.drawImage(lamp(col), x - r, y - z * 0.5 - r, r * 2, r * 2);
      if (climb && Q.n >= 0) {
        const n = 7 + Q.n * 2,
          R2 = z * (1.25 + 0.2 * Q.n + 0.12 * Math.exp(-6 * Q.since));
        c.globalAlpha = Q.a * (0.2 + 0.13 * Q.n) * ramp(Q.since, 0, calm ? 0.35 : 0.1);
        c.save();
        c.translate(x, y - z * 0.36);
        c.rotate(calm ? 0 : Q.t * 0.12 + Q.n);
        c.drawImage(fan(tint(Q.n), n), -R2, -R2, R2 * 2, R2 * 2);
        c.restore();
      }
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = Q.a;
    onlookers(c, T);
    // rings going out over the water, and the leaf it is on
    c.lineWidth = Math.max(1.2, z * 0.009);
    for (const q of Q.rings) {
      if (q.t <= 0) continue;
      const k = q.t / 1.2;
      c.beginPath();
      c.ellipse(cam.x, cam.y + z * 0.04, z * (0.9 + k * q.k), z * (0.9 + k * q.k) * 0.34, 0, 0, TAU);
      c.strokeStyle = `rgba(222,250,240,${0.5 * (1 - k)})`;
      c.stroke();
    }
    leaf(c, cam.x, cam.y + z * 0.03 + Q.sq * z * 0.03, z * 0.98);
    const lit = open ? 0.5 * (1 - 0.4 * ramp(T, 1.2, 2.4)) : 0.55 * Q.k;
    if (lit > 0.02) {
      c.globalCompositeOperation = 'screen';
      c.globalAlpha = Q.a * lit;
      c.drawImage(lamp(col), cam.x - z, cam.y - z * 0.32, z * 2, z * 0.7);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = Q.a;
    }
    if (open) revealed(c, x, y, z, T);
    else {
      oval(c, x + z * 0.02, y + z * 0.06, z * 0.72, z * 0.19);
      c.fillStyle = `rgba(4,30,24,${0.42 * (1 - drop)})`;
      c.fill();
      const k = (z / 100) * (1 + 0.11 * Q.k * (climb ? 0.6 : 1));
      c.save();
      c.translate(x, y);
      if (!calm) c.rotate(Math.sin(Q.t * 47) * 0.007 * Q.shake + Q.sq * 0.02);
      c.scale(k * (1 + Q.sq * 0.12), k * (1 - Q.sq * 0.15));
      crate(c, {
        lid: Q.lid,
        glow: 0.05 + 0.95 * Q.k,
        col,
        big: 9 * Q.k,
        snail: Q.snail,
        gone: Q.crawl,
        eyes: Q.k < 0.7 && !climb ? peepers : null,
        dusk: climb ? 0.1 + 0.44 * ramp(Q.at, 0, 0.25) : 0.05 + 0.22 * Q.k
      });
      c.restore();
      if (Q.lid > 0.12) shaft(c, x, y, k, col);
    }
    drawFlies(c);
    drawBite(c);
    drawBits(c, z);
    c.globalAlpha = 1;
    if (Q.flash > 0) {
      const f = 1 - ramp(T, 0, 0.36);
      if (f <= 0) Q.flash = 0;
      else {
        const r = Math.hypot(W, H) * (0.5 + 0.5 * eOut(1 - f));
        c.globalAlpha = f * 0.4;
        c.fillStyle = mix(col, '#ffffff', 0.4);
        c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = f;
        c.drawImage(lamp(col), x - r, y - z * 0.4 - r, r * 2, r * 2);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }
    }
  }
  // While the lid is up, the light stands over it like something you could climb.
  function shaft(c, x, y, k, col) {
    const up = Math.min(1, (Q.lid - 0.12) * 3) * Q.k,
      h = 150 * k * (0.7 + 0.5 * Q.k);
    if (up < 0.03) return;
    c.globalCompositeOperation = 'screen';
    for (const [a, b, lean, w, v] of [
      [-0.9, 0.9, 0, 1.35, 0.5],
      [-0.62, -0.18, -0.16, 1.5, 0.42],
      [0.16, 0.7, 0.14, 1.5, 0.42]
    ]) {
      const sway = V.calm ? 0 : Math.sin(Q.t * 1.7 + a * 5) * 7 * k;
      at(HW * a, TALL, HD * 0.5);
      const x0 = x + px * k,
        y0 = y + py * k;
      at(HW * b, TALL, HD * 0.5);
      const x1 = x + px * k,
        y1 = y + py * k,
        m = (x0 + x1) / 2 + lean * h + sway,
        g = c.createLinearGradient(0, y0, 0, y0 - h);
      g.addColorStop(0, alpha(mix(col, '#ffffff', 0.3), v));
      g.addColorStop(0.5, alpha(deep(col), v * 0.34));
      g.addColorStop(1, alpha(deep(col), 0));
      c.globalAlpha = Q.a * up;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(m - ((x1 - x0) / 2) * w, y0 - h);
      c.lineTo(m + ((x1 - x0) / 2) * w, y1 - h);
      c.lineTo(x1, y1);
      c.closePath();
      c.fillStyle = g;
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = Q.a;
  }
  function drawBits(c, z) {
    for (const b of Q.bits) {
      const k = b.t / b.life;
      c.globalAlpha = Q.a * (b.kind === 'petal' ? Math.min(1, (1 - k) * 3) * Math.min(1, b.t * 4) : 1 - k * k);
      c.save();
      c.translate(b.x + (b.kind === 'petal' ? Math.sin(b.t * 2.4 + b.a) * z * 0.05 : 0), b.y);
      c.rotate(b.a);
      c.beginPath();
      if (b.kind === 'chip') c.rect(-b.s, -b.s * 0.3, b.s * 2, b.s * 0.6);
      else c.ellipse(0, 0, b.s, b.s * (b.kind === 'petal' ? 0.55 : 1), 0, 0, TAU);
      fill(c, b.col);
      if (b.kind === 'chip') draw(c, 1.6, INK);
      c.restore();
    }
  }
  // Whoever is in there has seen you. Two of the holes are just far enough apart for that.
  function peepers(c, x, y, i) {
    if (i !== 1 && i !== 2) return;
    const w = (Q.t + 0.4) % 3.1,
      shut = w < 0.14 ? 1 : 0,
      f = Q.flies.length ? -0.9 : Math.sin(Q.t * 0.7) > 0.3 ? 0.7 : -0.2;
    if (shut) return;
    oval(c, x, y, 2.9, 3.1);
    c.fillStyle = mix('#ffcf4a', Q.col, 0.3);
    c.fill();
    oval(c, x + f * 0.9, y - (Q.flies.length ? 0.9 : 0), 1.7, 1.25);
    c.fillStyle = '#1d1410';
    c.fill();
  }
  function rays(c, x, y, z, T) {
    const t = Q.r.t,
      k = ramp(T, 0, 0.3) * (1 - 0.5 * ramp(T, 1.6, 3)),
      turn = V.calm ? 0 : Q.t;
    for (const [n, r, w, a] of [
      [7 + t * 2, 1.7 + t * 0.32, 0.09, 0.5 + 0.1 * t],
      [5 + t * 2, 2.3 + t * 0.4, -0.06, 0.12 + 0.11 * t]
    ]) {
      const s = z * r * (0.7 + 0.3 * eOut(ramp(T, 0, 0.6)));
      c.save();
      c.translate(x, y);
      c.rotate(turn * w + n);
      c.globalAlpha = Q.a * Math.min(1, a) * k;
      c.drawImage(fan(tint(t), n), -s, -s, s * 2, s * 2);
      c.restore();
    }
  }
  // Pairs of eyes, in the dark, round the edge of it. The others have come to look, and each has the eyes that it has.
  function onlookers(c, T) {
    if (!Q.eyes.length) return;
    const { cam } = Q,
      z = cam.z,
      half = Math.max(0.84 * z, Math.min(1.9 * z, Math.min(cam.x, (Q.phase === 'who' ? Q.right : Q.W) - cam.x) - 16));
    for (const e of Q.eyes) {
      const t = e.t + T - 1;
      if (t <= 0) continue;
      const s = clamp(z * 0.04, 7, 15) * e.z,
        x = cam.x + e.side * lerp(0.72 * z, half, e.x),
        y = cam.y - z * e.y,
        w = (Q.t + e.seed) % 3.7,
        o = eOut(ramp(t, 0, 0.2)) * (w < 0.15 ? 0.1 : 1),
        dx = clamp((cam.x - x) / z, -1, 1) * 0.36,
        dy = clamp((cam.y - z * 0.4 - y) / z, -1, 1) * 0.3;
      for (const d of [-1, 1]) {
        const X1 = x + d * s * 1.25;
        oval(c, X1, y, s, s * o);
        fill(c, e.iris);
        if (o < 0.3) continue;
        oval(c, X1 + dx * s, y + dy * s, s * (e.pupil === 'v' ? 0.2 : 0.55), s * (e.pupil === 'v' ? 0.6 : 0.36));
        fill(c, '#17120e');
        oval(c, X1 + dx * s + s * 0.25, y + dy * s - s * 0.28, s * 0.16, s * 0.14);
        fill(c, '#ffffff');
      }
    }
  }
  // How far over a side of it has gone, t seconds after it was let go of. It bounces once.
  function falls(t) {
    if (t <= 0) return 0;
    const k = Math.min(1, t / 0.25),
      b = t - 0.25;
    return (Math.PI / 2) * (k * k - (b > 0 ? 0.13 * Math.exp(-7 * b) * Math.abs(Math.sin(15 * b)) : 0));
  }
  const BOARDS = [0.1, 0.16, 0.13, 0.19];
  // In calm it does not come apart. It is painted twice, shut and open, and fades from the one into the other and then away.
  function ghosts() {
    const w = 260 * (1 + 0.066 * Q.k), // it is as swollen as it was when the light stopped
      k = (Q.z0 / 100) * Q.dpr,
      o = { glow: 0.05 + 0.95 * Q.k, col: Q.col, big: 9 * Q.k, snail: 0 };
    return [{ ...o, lidless: 1 }, { ...o, dusk: 0.54 }].map(o => {
      const p = paper(w * k),
        g = p.getContext('2d');
      g.translate(p.width / 2, p.width * 0.72);
      g.scale(p.width / 260, p.width / 260);
      crate(g, o);
      return (c, a) => {
        c.globalAlpha = Q.a * a;
        if (a > 0) c.drawImage(p, -w / 2, -w * 0.72, w, w);
      };
    });
  }
  // There it sits.
  function revealed(c, x, y, z, T) {
    const calm = V.calm,
      k = z / 100,
      fade = calm ? 1 - ramp(T, 0.35, 0.8) : 1 - ramp(T, 1.7, 2.3), // nobody needs the box any more
      o = { lidless: 1, glow: 0.8 * (1 - ramp(T, 0.3, 0.9)), col: Q.col, fall: calm ? NONE : BOARDS.map(b => falls(T - b)) };
    if (fade > 0) {
      c.save();
      c.globalAlpha = Q.a * fade;
      c.translate(x, y);
      c.scale(k, k);
      if (calm) {
        const [bare, shut] = (Q.ghosts = Q.ghosts || ghosts());
        bare(c, fade);
        shut(c, 1 - ramp(T, 0, 0.4));
      } else {
        for (const s of [BACK, RIGHT, LEFT]) wall(c, s, o);
        if (o.fall[FRONT] >= 1.1) wall(c, FRONT, o);
      }
      c.restore();
    }
    c.save();
    c.globalAlpha = Q.a * (calm ? ramp(T, 0.35, 0.8) : 1);
    frog(c, x, y, z, T);
    c.restore();
    if (fade > 0 && !calm && o.fall[FRONT] < 1.1) {
      c.save();
      c.globalAlpha = Q.a;
      c.translate(x, y);
      c.scale(k, k);
      wall(c, FRONT, o);
      c.restore();
    }
    // the lid is on its way to somebody else
    if (!calm && T < 0.8) {
      c.save();
      c.globalAlpha = Q.a;
      c.translate(x + z * T * 0.9, y - z * (3.6 * T - 0.5 * T * T));
      c.rotate(T * 5.5);
      c.scale(k, k);
      c.translate(0, TALL);
      lidOf(c, { snail: 0, glow: 0.4, col: Q.col });
      c.restore();
    }
  }
  // It is always painted at the size it will have in the end, and only laid down smaller, because for a new size it has to be painted all over again.
  function frog(c, x, y, z, T) {
    const f = Q.fit,
      calm = V.calm,
      hop = Q.hop || 0,
      size = Q.size0,
      k = (z / Q.z0) * (calm ? 1 : lerp(0.72, 1, past(ramp(T, 0.12, 0.45)))),
      // its eyes are shut until it opens them, and then it blinks, as anybody would
      blink = Math.max(
        1 - ramp(T, 0.62, 0.7),
        T > 0.84 && T < 1 ? Math.sin(ramp(T, 0.84, 1) * Math.PI) : 0,
        Q.blinkT > 0 ? Math.sin(clamp(Q.blinkT / 0.17, 0, 1) * Math.PI) : 0,
        Q.happy > 0 ? 1 : 0
      ),
      pose = {
        look: { x: Q.gz[0], y: Q.gz[1] },
        blink,
        squash: clamp((calm ? 0 : Q.sq) + Math.sin(Q.t * 1.9) * 0.05, -1, 1),
        puff: Q.puff ? Math.sin(Math.min(1, Q.puff) * Math.PI) : 0,
        whole: 1, // in paper a picture on a page is a little smaller otherwise
        t: Q.t
      };
    if (!TE.paperNest.shade(c, x, y + z * 0.045, f.w * size * 0.96 * (1 - hop))) {
      oval(c, x, y + z * 0.07, z * 0.62 * (1 - hop), z * 0.14 * (1 - hop));
      c.fillStyle = 'rgba(4,30,24,.4)';
      c.fill();
    }
    c.save();
    c.translate(x, y + z * 0.06 - hop * z);
    c.scale(k, k);
    TE.toads.drawToad(c, Q.look, -f.x * size, -f.low * size, size, pose, Q.dpr);
    const dark = calm ? 0 : 1 - ramp(T, 0.26, SEEN);
    if (dark > 0) {
      // for a moment it is only a shape, with the light behind it
      const d = Q.dpr,
        w = Q.z0 * 2.2,
        p = (Q.shape = Q.shape || paper(w * d)),
        g = p.getContext('2d');
      g.setTransform(d, 0, 0, d, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, w, w);
      TE.toads.drawToad(g, Q.look, w / 2 - f.x * size, w * 0.78 - f.low * size, size, pose, d);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = mix('#06201f', Q.col, 0.12);
      g.fillRect(0, 0, w, w);
      c.globalAlpha = Q.a * dark;
      c.drawImage(p, -w / 2, -w * 0.78, w, w);
    }
    c.restore();
  }

  // For whoever cuts it out of paper (paper-nest.js): where every point of it is, and what is painted here in either case.
  const spotOf = fn => (...a) => (fn(...a), [px, py]),
    GEO = { ROOM, HW, HD, TALL, THICK, LIP, REACH, HOLES, LINE, NONE, BOARDS, at: spotOf(at), on: spotOf(on), onLid: spotOf(onLid), swell, lift, part, falls, crate, wall, lidOf, frog, where, leaf, drawFlies, drawBite };

  /* ---------- sounds ---------- */
  // Wood and water, and quiet. Whatever has a note has one of the pond's.
  const { hiss, hit, grit, replay, degree, triad, tone, out, VOICES } = A.kit,
    note = d => A._hz(degree(d) + 24),
    wood = (d, t, f, l) => {
      hit(d, t, { type: 'triangle', f: [[0, f * 1.6], [14, f]], a: 0.6, d: 75, l });
      grit(d, t, { f: f * 3.4, q: 1.3, a: 0.4, d: 16, l: l * 0.8 });
    },
    bell = (d, t, g, l, ms = 620) => {
      hit(d, t, { type: 'triangle', f: note(g), a: 2, d: ms, l });
      hit(d, t, { f: note(g) * 3.01, a: 1, d: ms * 0.4, l: l * 0.28 });
    };
  Object.assign(A.SFX, {
    // Something wooden has come round the corner.
    boxcome(d, t) {
      wood(d, t, 330, 0.3);
      wood(d, t + 0.16, 290, 0.22);
      hiss(d, t + 0.05, 0.3, 0.12, 500, 1100, 0.8);
      bell(d, t + 0.34, 7, 0.13);
      bell(d, t + 0.5, 9, 0.13);
    },
    boxlid(d, t, o) {
      const v = o.v || 1;
      wood(d, t, 560, 0.16 * v);
      wood(d, t + 0.09, 470, 0.09 * v);
    },
    boxtug(d, t) {
      wood(d, t, 230, 0.34);
      grit(d, t + 0.03, { f: 300, f1: 900, q: 1.4, a: 120, d: 60, l: 0.3 });
    },
    // It comes over the water, all of it at once.
    boxpull(d, t) {
      hiss(d, t, 0.44, 0.34, 520, 1900, 0.7);
      tone(d, t, 'sine', [[0, 120], [0.4, 230]], [[0.08, 0.08], [0.36, 0.1], [0.44, 0]]);
    },
    // Wet, and rather heavy.
    boxthud(d, t) {
      hit(d, t, { f: [[0, 128], [90, 50]], a: 2, h: 15, d: 250, l: 0.55 });
      wood(d, t, 180, 0.42);
      hiss(d, t + 0.01, 0.3, 0.3, 1700, 400, 0.7);
      wood(d, t + 0.17, 235, 0.12);
      hit(d, t + 0.24, { f: [[0, 700], [26, 1250]], a: 1, d: 40, l: 0.05 });
    },
    boxopen(d, t) {
      hiss(d, t, 0.34, 0.14, 260, 900, 0.8);
      hit(d, t + 0.05, { type: 'triangle', f: note(0), a: 30, h: 60, d: 900, l: 0.12 });
    },
    boxclap: (d, t, o) => wood(d, t, 250 - 60 * (o.k || 0), 0.24),
    // Somebody at the door, and somebody behind it.
    boxknock(d, t) {
      wood(d, t, 310, 0.3);
      wood(d, t + 0.42, 215, 0.13);
      wood(d, t + 0.56, 215, 0.16);
    },
    // Every one that goes in. k: how rare it could get by now, and so how high it is.
    boxin(d, t, o) {
      const g = 5 + Math.round((o.k || 0) * 9) + [0, 2, 4][Math.floor(Math.random() * 3)];
      replay(
        'boxin' + degree(g),
        0.09,
        (d, t, v) => {
          hit(d, t, { f: [[0, note(g) * 0.62], [18, note(g)]], a: 1, d: 58, l: 0.17 * v });
          grit(d, t, { f: 2600, q: 1, a: 0.4, d: 9, l: 0.1 * v });
        },
        d,
        t,
        1,
        rnd(-0.1, 0.1)
      );
    },
    boxout(d, t) {
      hiss(d, t, 0.4, 0.16, 700, 2600, 0.9);
      for (let i = 0; i < 6; i++) hit(d, t + i * 0.045, { f: note(12 - i), a: 1, d: 70, l: 0.09 });
    },
    // It hums. on: how much of it you hear.
    boxhum(d, t, o) {
      const k = o.k || 0,
        f = A._hz(degree(Math.round(k * 8)) + 12),
        l = (0.035 + 0.085 * k) * (o.on || 1),
        lid = { type: 'lowpass', q: 2, f: 260 + 1500 * k };
      tone(d, t, 'sawtooth', [[0, f * 0.994], [0.5, f * 1.006]], [[0.14, l], [0.3, l * 0.9], [0.56, 0]], lid);
      tone(d, t, 'triangle', [[0, f * 2.01], [0.5, f * 1.995]], [[0.14, l * 0.5], [0.3, l * 0.45], [0.56, 0]]);
    },
    // The lid comes down, and that is that.
    boxshut(d, t) {
      hit(d, t, { type: 'triangle', f: [[0, 340], [40, 125]], a: 1, h: 8, d: 170, l: 0.55 });
      grit(d, t, { f: 950, f1: 260, q: 0.8, a: 0.5, d: 90, l: 0.5 });
      hit(d, t, { f: [[0, 95], [110, 44]], a: 3, h: 20, d: 230, l: 0.42 });
    },
    // One more. i: how many it has been.
    boxstep(d, t, o) {
      const i = o.i || 0;
      hit(d, t, { f: [[0, 112 + 10 * i], [80, 52]], a: 2, h: 10, d: 210, l: 0.42 });
      wood(d, t, 210 + 34 * i, 0.3);
      triad().forEach((g, j) => {
        hit(d, t + 0.02 + j * 0.022, { type: 'triangle', f: note(5 + i + g), a: 6, h: 70, d: 460 + 70 * i, l: 0.115 + 0.012 * i });
        if (i > 1) hit(d, t + 0.04 + j * 0.022, { f: note(10 + i + g), a: 4, d: 300 + 60 * i, l: 0.03 + 0.008 * i });
      });
    },
    boxpop(d, t) {
      hit(d, t, { f: [[0, 190], [46, 780]], a: 1, h: 6, d: 85, l: 0.6 });
      hit(d, t, { f: [[0, 120], [70, 55]], a: 1, d: 150, l: 0.4 });
      grit(d, t, { f: 2400, f1: 900, q: 0.8, a: 0.4, d: 60, l: 0.7 });
      hiss(d, t + 0.01, 0.36, 0.42, 600, 5600, 0.9);
    },
    boxwalls(d, t) {
      [[0, 165], [0.05, 190], [0.085, 150]].forEach(([a, f]) => wood(d, t + a, f, 0.34));
      hit(d, t, { f: [[0, 105], [90, 48]], a: 2, d: 220, l: 0.4 });
      hiss(d, t + 0.02, 0.22, 0.14, 1500, 420, 0.7);
    },
    // What kind of day it is. t: which tier.
    boxshow(d, t, o) {
      const k = o.t || 0,
        run = [[5, 7, 9], [5, 7, 9, 10], [5, 7, 9, 10, 12], [5, 7, 9, 10, 12, 14, 15], [0, 5, 7, 9, 10, 12, 14, 15, 17]][k],
        gap = k > 2 ? 0.075 : 0.09;
      run.forEach((g, i) => bell(d, t + i * gap, g, k < 2 ? 0.19 : 0.13 + 0.012 * k, 620 + 80 * k));
      const end = t + run.length * gap;
      if (k < 2) return;
      triad().forEach((g, i) => {
        hit(d, end + i * 0.014, { type: 'triangle', f: note(5 + g), a: 5, h: 90, d: 900 + 260 * k, l: 0.13 });
        hit(d, end + i * 0.014, { f: note(10 + g), a: 5, h: 90, d: 700 + 260 * k, l: 0.06 });
      });
      hit(d, end, { f: [[0, 130], [120, 52]], a: 3, h: 20, d: 420, l: 0.34 });
      if (k < 3) return;
      // and whoever you have joins in
      const kinds = Object.keys(A.state.counts).filter(q => A.state.counts[q] > 0 && VOICES[q]).slice(0, k > 3 ? 6 : 3);
      kinds.forEach((id, i) => {
        const side = [-0.5, 0.5, 0, -0.8, 0.8, 0.2][i];
        VOICES[id](out(d, side, end), end + 0.1 + i * 0.07, degree([0, 2, 4, 5, 7, 9][i]), 0.7 * A.even(id));
      });
      for (let i = 0; i < (k > 3 ? 14 : 7); i++)
        hit(out(d, rnd(-0.8, 0.8), end), end + 0.15 + rnd(0, 1.1), { f: note(15 + Math.floor(rnd(0, 6))), a: 1, d: 340, l: 0.045 });
    }
  });

  function key() {
    if (Q || tow || hidden()) return false;
    const b = shown.find(b => b.kind === 'float') || shown.find(b => b.kind === 'pile') || shown[0];
    if (!b) return false;
    b.kind === 'pile' ? open(rect(b)) : bring(b);
    return true;
  }
  TE.box = {
    open: from => {
      const b = from || !G() ? null : shown.filter(b => b.kind === 'pile').pop(); // from the page of the rares: it comes from wherever it is waiting
      return open(from || (b && V.cv.getBoundingClientRect().height > 40 ? rect(b) : null));
    },
    key,
    at: () => (tow ? tow.b : shown[shown.length - 1]),
    showing: () => Q && { phase: Q.phase, rare: Q.r, t: Q.at }, // for whoever would like to wait with what they have to say
    crate,
    geo: GEO // where the points of a crate are, for whoever cuts it (paper-nest.js)
  };
})(typeof window !== 'undefined' ? window : globalThis);
