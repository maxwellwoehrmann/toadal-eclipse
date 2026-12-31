/* Toadal Eclipse: the last meal, and what there is after it.
   Three things, one after the other. The film: his tongue goes down instead of up, once round, and gets hold of the other side; everybody leaves in good order, the
   pond goes after them, and the Earth last. Then he floats, and that is no film but a state (S.flags.adrift): whoever closes the page and comes back finds him
   floating. And the way in, through his stomach, to the pond on the Earth that is in there.
   The clock, the keys and everybody who keeps still for the first ending keep still for this as well: as long as it goes on TE.finale.on is true, and its step() and
   key() are the ones in here. The rules change twice, at the gulp and at the very end of the way in, and it is saved both times. So nobody comes back to half of it.
     eat()       the Earth is to be eaten: one question, and then the film. finale.js calls it instead of its own
     resume()    the page has been opened, and he is floating (main.js)
     on, stage   what is going on: 'live', 'pond', 'round', 'void' or 'in'
     draw(c, W, H, U)   all of it. The pond underneath is not painted while it covers everything
     mote(c, x, y, r, turn)   a star, as they are in there (inside.js)
   Everything is cut in code, with the scissors of paper-pond.js where there is paper, and with plain ones where there is not. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    A = TE.audio,
    U = TE.ui,
    F = TE.finale,
    { oval, seeded } = TE.draw,
    { at: whereOn, tall } = TE.toads,
    TAU = Math.PI * 2,
    $ = q => document.querySelector(q),
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    eIn = t => t * t,
    eOut = t => 1 - Math.pow(1 - t, 3),
    lin = t => t;
  const N = (TE.void = { on: false, stage: '', eat, resume, draw, mote, v: {} });
  let g,
    S,
    v = {}, // whatever moves, by name
    tw = [],
    wait = 0,
    it = null,
    secs = 0, // how long this stage has lasted
    skip = false,
    btn = null,
    own = null, // the first ending's own clock and keys, to be given back
    cast = null, // who is still there, and the pond without them
    tongue = false; // his tongue is out, so his mouth is open

  const paper = () => TE.paperEnd.on,
    black = () => TE.paperEnd.black || '#04141a',
    go = (k, to, secs, ease = soft) => {
      tw = tw.filter(q => q.k !== k);
      tw.push({ k, a: v[k] || 0, b: to, t: 0, d: Math.max(0.01, secs), ease });
    },
    say = (t, secs = 5) => {
      U.hush();
      U.voice(t, { p: 9, secs });
    },
    quiet = () => say('', 0.1);
  // As large as the very first line was, and above his head, hats and all.
  function grand(t, secs) {
    const h = V.hero,
      top = whereOn(h, 'top', h, 8 + tall(h.hats)).y;
    $('#pond').style.setProperty('--head', Math.round(V.H - Math.max(top, V.H * 0.13)) + 'px');
    U.hush();
    U.voice(t, { p: 9, secs, grand: 1 });
  }

  /* ---------- scissors ---------- */
  const LIST = { shadow: ['#04090c', 0.5], glow: '#f6e6b4' };
  // One sheet: path(p, dx, dy) puts its outline into p.
  function sheet(c, path, col, o = {}) {
    const u = V.U / 840;
    if (paper()) return void TE.paperPond.kit.sheet(c, path, col, { u, dpr: V.dpr, list: LIST, ...o });
    const lay = (d, fill) => {
      const p = new Path2D();
      path(p, 0.68 * d, -0.73 * d);
      c.fillStyle = fill;
      c.fill(p);
    };
    lay(-(o.lift === undefined ? 3 : o.lift) * u, 'rgba(4,9,12,.4)');
    lay(0, col);
  }
  const pick = i => {
    const n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  // Something round that somebody has cut round: short bites, no two alike. back: the other way round, for a hole in something.
  function round(p, x, y, r, seed, back, high = 1, rough = 0.035) {
    const n = clamp(Math.round(9 + Math.sqrt(r) * 0.75), 11, 34),
      at = i => {
        const j = ((i % n) + n) % n,
          a = (back ? -1 : 1) * ((j + (pick(seed * 41 + j) - 0.5) * 0.5) / n) * TAU,
          d = r * (1 + (pick(seed * 17 + j) - 0.5) * 2 * rough);
        return [x + Math.cos(a) * d, y + Math.sin(a) * d * high];
      };
    for (let i = 0; i < n; i++) {
      const [a, b, d] = [at(i - 1), at(i), at(i + 1)];
      p[i ? 'lineTo' : 'moveTo'](lerp(b[0], a[0], 0.3), lerp(b[1], a[1], 0.3));
      p.quadraticCurveTo(b[0], b[1], lerp(b[0], d[0], 0.3), lerp(b[1], d[1], 0.3));
    }
    p.closePath();
  }
  // A sheet as large as everything, with a hole in it. Once the hole is larger than the window there is no sheet.
  function holed(c, x, y, r, seed, col, o) {
    const W = V.W,
      H = V.H;
    if (r > Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.08) return;
    sheet(
      c,
      (p, dx, dy) => {
        p.rect(-40, -40, W + 80, H + 80);
        if (r > 1) round(p, x + dx, y + dy, r, seed, true);
      },
      col,
      { lift: 9, edge: 1.4, shine: 0.3, ...o }
    );
  }

  /* ---------- the planets, small ---------- */
  const size = id => ((TE.planets.LOOK || {})[id] || {}).size || 1,
    small = TE.lost.keep(new Map());
  TE.sheets.on(() => small.clear());
  // Each is asked for once at a size, and stamped. If its sheet comes later it is asked again. r: how large it is itself, whatever it is next to the Moon
  function planet(c, id, x, y, r, o = {}) {
    if (r < 0.4) return;
    const step = Math.pow(1.3, Math.ceil(Math.log(r * V.dpr) / Math.log(1.3))),
      { lid = 'low', mouth = 0, look = [0, 0.4] } = o,
      [a, b] = look.map(n => Math.round(n * 5) / 5),
      key = [id, Math.round(step * 10), lid, mouth, a, b].join();
    let s = small.get(key);
    if (!s) {
      if (small.size > 70) small.clear();
      const z = Math.ceil(step * (id === 'jupiter' || id === 'saturn' ? 2.4 : id === 'sun' ? 1.8 : 1.35)) + 2,
        cv = document.createElement('canvas');
      cv.width = cv.height = z * 2;
      TE.planets.draw(cv.getContext('2d'), id, z, z, step / size(id), { dpr: 1, lid, mouth, look: [[a, b], [a, b]] });
      small.set(key, (s = { cv, z, step }));
    }
    const k = r / s.step;
    c.drawImage(s.cv, x - s.z * k, y - s.z * k, s.z * 2 * k, s.z * 2 * k);
  }
  // [who, how far out, how large, how fast, where it begins]. Not to scale: nobody could see any of it.
  const ORBITS = [
      ['mercury', 0.25, 0.03, 1.9, 0.4],
      ['venus', 0.36, 0.044, 1.35, 2.6],
      ['earth', 0.48, 0.05, 1, 5.2],
      ['mars', 0.59, 0.038, 0.78, 1.5],
      ['jupiter', 0.73, 0.075, 0.5, 3.6],
      ['saturn', 0.87, 0.056, 0.38, 0.3],
      ['uranus', 0.98, 0.048, 0.29, 4.4],
      ['neptune', 1.08, 0.046, 0.23, 2.1]
    ],
    turned = -0.24, // it lies a little on one side
    flat = 0.42;
  function place(q, x, y, R, t) {
    const a = q[4] + t * q[3] * 0.55,
      X = Math.cos(a) * q[1] * R,
      Y = Math.sin(a) * q[1] * R * flat;
    return [x + X * Math.cos(turned) - Y * Math.sin(turned), y + X * Math.sin(turned) + Y * Math.cos(turned), Math.sin(a)];
  }
  // much: how many of them have found their way, 0 to 1. The Sun first, and then from the inside out. but: one that is painted by somebody else
  function system(c, x, y, R, t, much, but) {
    const list = [[0, 'sun', x, y, 0.115 * R * eOut(ramp(much, 0, 0.2))]];
    ORBITS.forEach((q, i) => {
      const k = eOut(ramp(much, 0.12 + i * 0.09, 0.3 + i * 0.09));
      if (k <= 0) return;
      const [px, py, z] = place(q, x, y, R, t);
      list.push([z, q[0], px, py, q[2] * R * k]);
      if (q[0] === 'earth') {
        const a = t * 3.1;
        list.push([z + 0.01 * Math.sin(a), 'moon', px + Math.cos(a) * R * 0.08, py + Math.sin(a) * R * 0.036, 0.016 * R * k]);
      }
    });
    list.sort((a, b) => a[0] - b[0]);
    for (const [, id, px, py, r] of list) if (id !== but && px > -r * 3 && px < V.W + r * 3) planet(c, id, px, py, r);
  }

  /* ---------- he ---------- */
  const high = () => Math.max(1.12, TE.paperToads.high(S.body, S.worn) || 1.05 + tall(S.worn) / 100),
    wide = () => Math.max(0.74, whereOn(S.body, 'bulk') / 100);
  // Where he is, for each of the pictures: his feet, and how large he is.
  const spots = {
    pond() {
      V.seat(V.hero);
      return { x: V.hero.x, y: V.hero.y, z: V.hero.size };
    },
    // On top of her. R: how large she is when it begins
    round() {
      const { W, H, U } = V,
        R = Math.min(U * 0.33, H * 0.235),
        y = H * 0.63,
        z = (Math.min(U * 0.2, R * 1.05) / wide()) * 0.74;
      return { x: W / 2, y: y - R * 0.97, z: Math.min(z, (y - R - H * 0.05) / high()), R };
    },
    void() {
      const { W, H, U } = V,
        z = Math.min(U * 0.56, H * 0.35) * (0.74 / wide()),
        y = H * 0.44; // whatever is said lies well below him, or it would lie on his stomach (void.css)
      return { x: W / 2, y: y + z * 0.5, z, mid: y };
    }
  };
  const put = q => Object.assign(V.hero, { x: q.x, y: q.y, size: q.z }),
    between = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * Math.pow(b.z / a.z, k) });
  V.join('pose', (q, p) => {
    if (!N.on || !q.hero) return;
    if (tongue) {
      const m = TE.toads.cutOut(q) && TE.paperToads.mind(q);
      if (m) m.out = m.n;
      p.open = 1;
    }
    if (v.down) p.look = { x: 0, y: lerp((p.look || {}).y || 0, 0.9, v.down) };
    if (v.lids) p.blink = Math.max(p.blink || 0, v.lids);
  });
  // As he sits in the pond, only anywhere.
  function toad(c, q, o = {}) {
    const pose = {
      look: q.look,
      blink: q.blink,
      open: q.open,
      puff: q.puff,
      squash: clamp(q.sq + (q.breath || 0), -1, 1),
      hats: q.hero ? S.worn : q.hats,
      warts: q.hero ? g.derived.warts : 0,
      gulp: q.gulp ? Math.sin(q.gulp * Math.PI) : 0,
      side: q.side,
      lean: q.lean,
      wings: q.wings,
      full: q.full,
      t: V.t,
      ...o.pose
    };
    V.posed(q, pose);
    const x = o.x === undefined ? q.x + (q.dx || 0) : o.x,
      y = o.y === undefined ? q.y - (q.hop || 0) : o.y;
    TE.toads.drawToad(c, TE.variants.of(q), x, y, o.z || q.size, pose, o.dpr || V.dpr, TE.light.zone(q), q.hero ? 1 : V.sideOf(q));
  }

  /* ---------- the tongue ---------- */
  const thick = z => z * 0.075;
  // line: all of it. k: so much of it is out.
  function lick(c, line, k, w) {
    let len = 0;
    const far = line.map((p, i) => (len += i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0)),
      to = len * k,
      out = line.filter((_, i) => far[i] <= to),
      i = out.length;
    if (i && i < line.length) {
      const a = line[i - 1],
        b = line[i],
        t = (to - far[i - 1]) / (far[i] - far[i - 1] || 1);
      out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
    }
    if (out.length < 2) return;
    // it comes out of the dark, so it is narrow there
    out.forEach((p, i) => (out[i] = [p[0], p[1], lerp(0.45, 1, soft(clamp(far[Math.min(i, far.length - 1)] / (w * 2.2))))]));
    if (paper()) TE.tongue.strip(c, out, w * 1.25, (V.ink && V.ink(V.hero)) || V.PINK);
    else V.tonguePath(c, w, out.map(p => p.slice(0, 2)), V.hero);
  }
  const curve = (a, b, d, n = 12) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        s = 1 - t;
      return [s * s * a[0] + 2 * s * t * b[0] + t * t * d[0], s * s * a[1] + 2 * s * t * b[1] + t * t * d[1]];
    });
  const mouth = () => {
    const m = whereOn(V.hero, 'mouth');
    return [m.x, m.y];
  };
  // Straight down over the lip and over the edge of his leaf, into the water and on.
  function downwards(c, k) {
    if (k <= 0.02) return;
    const [x, y] = mouth(),
      z = V.hero.size,
      sway = V.calm ? 0 : Math.sin(V.t * 2.2) * z * 0.03;
    V.tonguePath(c, thick(z) * 1.1, [[x, y], [x + z * 0.09, y + z * 0.5, x - z * 0.02 + sway, lerp(y, Math.max(V.H, y + z * 1.3) + 60, k)]], V.hero);
  }

  /* ---------- she, and he on top of her ---------- */
  // R: how large she is. k: how far round his tongue has got. o: { lid, mouth, look: where to, dy: how far she still is below him }
  function globe(c, q, R, k, o = {}) {
    const x = q.x,
      y = q.y + R * 0.97 + (o.dy || 0),
      w = thick(q.z);
    put(q);
    const m = mouth(),
      ring = R + w * 0.3,
      a0 = -0.95,
      line = curve(m, [m[0] + Math.max(q.z * 0.85, ring * 0.55), m[1] - q.z * 0.12], [x + Math.cos(a0) * ring, y + Math.sin(a0) * ring], 14);
    for (let i = 1; i <= 46; i++) {
      const a = a0 + (i / 46) * 5.25;
      line.push([x + Math.cos(a) * ring, y + Math.sin(a) * ring]);
    }
    // she follows the end of it with her eyes
    const to = o.look || (k > 0 ? line[clamp(Math.floor(k * line.length), 0, line.length - 1)] : [x, y - R * 2]),
      d = Math.hypot(to[0] - x, to[1] - y) || 1;
    planet(c, 'earth', x, y, R, { look: [(to[0] - x) / d, (to[1] - y) / d], lid: o.lid || 'half', mouth: o.mouth || 0 });
    if (k > 0) lick(c, line, k, w);
    toad(c, V.hero, { x: q.x, y: q.y, z: q.z });
    if (k <= 0) return;
    // the part of it that is in front of him: whatever there is to the right of his mouth
    c.save();
    c.beginPath();
    c.rect(m[0] - w * 1.4, -99, V.W + 99, y + 99);
    c.clip();
    lick(c, line, k, w);
    c.restore();
  }
  const night = (c, W, H) => {
    c.fillStyle = black();
    c.fillRect(-20, -20, W + 40, H + 40);
  };
  function first(c, W, H) {
    night(c, W, H);
    const q = spots.round();
    globe(c, q, q.R, v.around || 0, { lid: v.stuck ? 'half' : 'low', mouth: v.stuck ? 1 : 0, look: v.stuck ? [q.x, q.y - 999] : null });
  }
  // A sheet that comes up from below, and goes down again. k: how much of it is there
  function rise(c, k, W, H, U, fn) {
    if (k >= 1) return fn();
    const n = Math.max(12, Math.ceil(W / 30)),
      path = d => {
        c.beginPath();
        c.moveTo(-9, H + 99);
        for (let j = 0; j <= n; j++) {
          const x = (W * j) / n;
          c.lineTo(x + d * 0.68, -U * (0.05 + 0.03 * Math.sin((x / U) * 5 + 2) + 0.014 * Math.sin((x / U) * 17) + 0.008 * pick(j)) - d);
        }
        c.lineTo(W + 9, H + 99);
        c.closePath();
      };
    c.save();
    c.translate(0, (1 - k) * (H + U * 0.12));
    path(U * 0.004);
    c.fillStyle = 'rgba(77,125,124,.8)';
    c.fill();
    path(0);
    c.fillStyle = black();
    c.fill();
    c.clip();
    fn();
    c.restore();
  }

  /* ---------- everybody ---------- */
  // The pond is painted once without them, and from then on it is a sheet of paper on which they stand.
  let bare = false;
  V.join('way', what => (bare && what === 'cow' ? { x: 0, y: 0, gone: true } : null));
  function gather() {
    const { W, H, dpr } = V,
      page = () => Object.assign(document.createElement('canvas'), { width: V.cv.width, height: V.cv.height }),
      kept = ['c', 'toads', 'others', 'over', 'covered', 'flies', 'says', 'pops'],
      was = Object.fromEntries(kept.map(k => [k, V[k]])),
      inside = V.ptr.in,
      front = V.bg.front,
      cows = (V.cowAt || []).map(([x, y, z], i) => ({ cow: i, x, y, size: z, v: -1 + i * 0.01 })),
      back = page(),
      reeds = page();
    put(spots.pond());
    bare = V.hero.hidden = true;
    Object.assign(V, { c: back.getContext('2d'), toads: [], others: [], over: () => {}, covered: null, flies: [], says: [], pops: [] });
    V.ptr.in = false;
    V.bg.front = () => {};
    if (V.bank) V.bank.at = -9;
    try {
      V.draw();
      const c = reeds.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      front(c, W, H, V.env);
    } finally {
      Object.assign(V, was);
      V.ptr.in = inside;
      V.bg.front = front;
      V.hero.hidden = bare = false;
      if (V.bank) V.bank.at = -9;
    }
    const on = cast && new Map(cast.all.map(o => [o.q || o.cow, o.t0])),
      all = [
        ...cows,
        ...[...V.toads, ...V.others]
          .filter(q => !q.gone && !q.away)
          .map(q => {
            const p = V.where(q);
            return { q, x: p.x, y: p.y, size: q.size, v: q.v === undefined ? 0 : q.v, pad: V.hasPad(q) };
          })
      ].sort((a, b) => a.v - b.v);
    for (const o of all) o.t0 = (on && on.get(o.q || o.cow)) || 0; // the window is another size now, and whoever has gone has gone
    cast = { key: W + 'x' + H + '@' + dpr, back, reeds, all, gerald: all.find(o => o.q && o.q.id === 'common' && o.q.i === 0) };
  }
  // In good order: the cows, then the small ones before the large ones, and he who holds the door last.
  function order() {
    const { all, gerald } = cast;
    return [...all.filter(o => !o.q), ...all.filter(o => o.q && o !== gerald).sort((a, b) => a.size - b.size), ...(gerald ? [gerald] : [])].map(o => o.q || o.cow);
  }
  const LEAP = 0.62,
    whois = q => cast.all.find(o => (o.q || o.cow) === q);
  // The sheet of paper goes the same way as everybody else, through the same place: what is near it goes first, and pulls the rest along.
  function cloth(c, cv, k, x, y, W, H) {
    if (k >= 1) return;
    if (k <= 0) return void c.drawImage(cv, 0, 0, W, H);
    const n = Math.ceil(H / 5),
      d = cv.width / W,
      far = Math.max(y, H - y);
    let was = null;
    for (let i = 0; i <= n; i++) {
      const Y = (H * i) / n,
        e = clamp(k * 1.75 - (Math.abs(Y - y) / far) * 0.75), // how far this row has got
        s = 1 - Math.pow(e, 1.25),
        to = { Y, y: lerp(Y, y, soft(e)), l: x * (1 - s), s };
      if (was && to.s + was.s > 0.02 && to.y - was.y > 0.05) c.drawImage(cv, 0, was.Y * d, cv.width, Math.min((to.Y - was.Y) * d + 1, cv.height - was.Y * d), was.l, was.y, W * was.s, to.y - was.y + 0.8);
      was = to;
    }
  }
  function pond(c, W, H, U) {
    if (!cast || cast.key !== W + 'x' + H + '@' + V.dpr) gather();
    const here = spots.pond();
    put(here);
    const [mx, my] = mouth(),
      a = v.tilt || 0,
      C = Math.cos(a),
      Z = Math.sin(a),
      // where something that lies on the sheet is, now that the sheet hangs like this
      on = (x, y) => [here.x + (x - here.x) * C - (y - here.y) * Z, here.y + (x - here.x) * Z + (y - here.y) * C],
      tilted = fn => {
        c.save();
        c.translate(here.x, here.y);
        c.rotate(a);
        c.translate(-here.x, -here.y);
        fn();
        c.restore();
      },
      leaf = (o, k) => {
        if (!o.pad || k <= 0) return;
        const p = whereOn(o.q, 'pad');
        tilted(() => V.pad(c, p.x, p.y, p.rx * k, o.q.u * 9 + o.q.v * 5, TE.light.zone(o.q), V.sideOf(o.q)));
      },
      flying = [];
    night(c, W, H);
    const { x: lx, y: ly, rx } = V.leafOf(V.hero);
    if (!(v.suck >= 1)) tilted(() => cloth(c, cast.back, v.suck || 0, mx, my, W, H));
    let me = false;
    const he = () => {
      me = true;
      const k = 1 - (v.leaf || 0);
      if (k > 0.03) V.pad(c, lerp(mx, lx, k), lerp(my, ly, k), rx * k, -0.5, 'hero', 1);
      toad(c, V.hero);
    };
    for (const o of cast.all) {
      if (!me && o.v > V.hero.v) he();
      const t = o.t0 ? secs - o.t0 : -1;
      if (t > LEAP) leaf(o, 1 - (t - LEAP) * 3);
      else {
        leaf(o, 1);
        if (t >= 0) flying.push([o, t / LEAP]);
        else {
          // The ground is not where it was. They lean the other way, and slide a little all the same
          const [x, y] = on(o.x + a * U * 0.22 * (0.6 + 0.8 * pick(o.x)), o.y);
          one(c, o, x, y, 1, a * 0.35, -a * 1.4);
        }
      }
    }
    if (!me) he();
    const r = v.reeds || 0;
    if (r < 1)
      for (const side of [0, 1]) {
        const w = W / 2,
          e = eIn(clamp(r * 1.5 - side * 0.5)),
          foot = [side ? W * 0.96 : W * 0.04, H],
          [px, py] = on(...foot);
        if (e >= 1) continue;
        c.save();
        c.translate(lerp(px, mx, e), lerp(py, my, e) - Math.sin(e * Math.PI) * U * 0.1);
        c.rotate(a * 1.3 + e * (side ? -1.1 : 1.1));
        c.scale(1 - e * 0.95, 1 - e * 0.95);
        c.drawImage(cast.reeds, side ? cast.reeds.width / 2 : 0, 0, cast.reeds.width / 2, cast.reeds.height, (side ? w : 0) - foot[0], -foot[1], w, H);
        c.restore();
      }
    if (!(v.suck >= 1)) downwards(c, 1);
    // Up, over and in, each a little differently
    for (const [o, k] of flying) {
      const [x, y] = on(o.x, o.y),
        e = k * k * (2.2 - 1.2 * k),
        up = Math.sin(Math.PI * Math.pow(k, 0.8)) * U * (0.12 + 0.1 * pick(o.x));
      one(c, o, lerp(x, mx, e), lerp(y, my, e) - up, lerp(1, 0.07, Math.pow(k, 1.5)), (mx > x ? 1 : -1) * k * 0.7);
    }
  }
  function one(c, o, x, y, k, turn, lean = 0) {
    c.save();
    c.translate(x, y);
    if (turn) c.rotate(turn);
    if (!o.q) {
      c.scale(k, k);
      TE.icons.drawCow(c, 0, 0, o.size, V.t + o.cow * 2.3, o.cow % 2 === 1, {});
    } else if (o.size * k > 3) toad(c, o.q, { x: 0, y: 0, z: o.size * k, pose: { lean: (o.q.lean || 0) + lean, dangle: k < 0.98 && k > 0.4 ? 1 : 0 } });
    c.restore();
  }

  /* ---------- she goes in ---------- */
  function last(c, W, H) {
    night(c, W, H);
    const to = spots.round(),
      k = v.pan || 0,
      sinks = v.small || 0,
      R = to.R * Math.pow(0.1, sinks);
    if (v.gone) {
      put(between(to, spots.void(), v.drift || 0));
      return void toad(c, V.hero);
    }
    const q = between(spots.pond(), to, k);
    if (!(v.into > 0)) {
      // she comes up from below, large at first, and there he sits
      const from = 1 - soft(ramp(k, 0.05, 0.75));
      return globe(c, q, R * (1 + 1.6 * (1 - k)), 1, { dy: from * H * 0.8, look: sinks > 0.2 ? [q.x, q.y - 999] : null, lid: sinks > 0.93 ? 'shut' : sinks > 0.6 ? 'low' : 'half' });
    }
    // The last of it: she comes up round the side and goes in, with her eyes shut.
    put(q);
    toad(c, V.hero);
    const m = mouth(),
      e = v.into,
      line = curve([q.x, q.y + R * 0.97], [q.x + q.z * 1.15, q.y + q.z * 0.1], m, 14),
      i = clamp(e * 14, 0, 13.99),
      [a, b] = [line[Math.floor(i)], line[Math.floor(i) + 1]],
      x = lerp(a[0], b[0], i % 1),
      y = lerp(a[1], b[1], i % 1);
    if (e < 0.93) lick(c, curve(m, [(m[0] + x) / 2 + q.z * 0.12, (m[1] + y) / 2 - q.z * 0.12], [x, y], 10), 1, thick(q.z));
    planet(c, 'earth', x, y, R * lerp(1, 0.6, eIn(e)), { lid: 'shut' });
  }

  /* ---------- floating ---------- */
  let still = null, // the picture of him that is turned over
    mask = null,
    pane = null;
  TE.lost.on(() => ((still = pane = null), cast && (cast.key = '')));
  // Where the light is thin one can see in: it is dark in there, and there are a few flies. k: how far it is open
  function hole(c, x, y, r, k) {
    const px = Math.ceil(r * 1.1 * V.dpr);
    if (!pane || pane.px !== px || pane.paper !== paper()) {
      const cv = document.createElement('canvas'),
        z = px + 4;
      cv.width = cv.height = z * 2;
      const p = cv.getContext('2d');
      p.translate(z, z);
      p.scale(V.dpr, V.dpr);
      [['#8a6a44', 1, 21], [DEEP, 0.95, 21], ['#16323a', 0.72, 31]].forEach(([col, far, seed]) => {
        const o = new Path2D();
        round(o, 0, 0, r * far, seed, false, 1, 0.025);
        p.fillStyle = col;
        p.fill(o);
      });
      flies.slice(0, 26).forEach(([a, d, s, t]) => mote(p, Math.cos(a) * d * r * 0.85, Math.sin(a) * d * r * 0.85, Math.max(0.45, r * 0.009 * s), t));
      pane = { cv, px, z: z / V.dpr, paper: paper() };
    }
    c.drawImage(pane.cv, x - pane.z * k, y - pane.z * k, pane.z * 2 * k, pane.z * 2 * k);
  }
  const reachOf = () => Math.max(1.5, high() - 0.35, whereOn(S.body, 'half') / 80);
  // The round of his stomach, wherever that is on him.
  function belly(x, y, size) {
    const b = whereOn(S.body, 'belly', { x, y, size }),
      s = whereOn(S.body, 'stomach', { x, y, size });
    return { x: s.x, y: s.y, r: Math.max(s.rx, Math.min(b.rx || 0, (b.ry || 0) * 1.6, size * 0.4)) };
  }
  // fine: how many times as sharp as the screen, for whoever is about to come nearer. It is only painted anew when something has moved.
  function portrait(q, fine = 1) {
    const d = V.dpr * fine,
      half = Math.ceil(q.z * reachOf()),
      h = V.hero,
      n = (v, k) => Math.round((v || 0) * k),
      glow = Math.ceil((v.glow || 0) * 3),
      key = [
        ...[n(q.z, 10), d, S.body, S.me, S.name, S.worn.join(), S.worn.length || S.cape ? n(V.t, 10) : 0, glow, TE.sheets.waits, paper()],
        ...[n(h.blink, 6), n(h.gulp, 20), n(h.sq, 30), n(h.breath, 60), n(h.look.x, 8), n(h.look.y, 8), n(v.lids, 6), n(h.puff, 12), n(h.open, 6)]
      ].join();
    if (still && still.key === key) return still;
    if (!still) still = { cv: document.createElement('canvas') };
    const { cv } = still,
      side = Math.ceil(half * 2 * d);
    if (cv.width !== side) cv.width = cv.height = side;
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, side, side);
    c.setTransform(d, 0, 0, d, 0, 0);
    const y = half + q.z * 0.5,
      b = belly(half, y, q.z);
    // what shines in him as a rule is only one of them, and on some it is not even in the same place: here it is all of them
    const lamp = V.lampK;
    if (glow) V.lampK = 0;
    toad(c, V.hero, { x: half, y, z: q.z, dpr: d });
    V.lampK = lamp;
    shine(c, b, glow);
    return Object.assign(still, { key, half, b: { x: b.x - half, y: b.y - half, r: b.r } });
  }
  // The lamp: three sheets of light under his skin, cut off where he ends.
  function shine(c, b, n) {
    if (n < 1) return;
    const cv = c.canvas,
      m = c.getTransform();
    if (!mask) mask = document.createElement('canvas');
    if (mask.width !== cv.width) mask.width = mask.height = cv.width;
    const k = mask.getContext('2d');
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-over';
    k.clearRect(0, 0, mask.width, mask.height);
    k.setTransform(m);
    [
      [1.6, 'rgba(214,164,84,.42)', 3],
      [1.32, 'rgba(240,206,126,.62)', 5],
      [1.1, '#f6e6b4', 8]
    ]
      .slice(0, n)
      .forEach(([far, col, seed]) => {
        const p = new Path2D();
        round(p, b.x, b.y, b.r * far, seed, false, 0.9, 0.03);
        k.fillStyle = col;
        k.fill(p);
      });
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'destination-in';
    k.drawImage(cv, 0, 0);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(mask, 0, 0);
    c.restore();
  }
  const LAZY = 0.055,
    spin = { a: 0, w: LAZY, t: 0 }; // how far he has turned over, how fast, and how long everything in there has been going round
  function drifting(dt) {
    spin.w += (LAZY * (V.calm ? 0.4 : 1) - spin.w) * (1 - Math.exp(-dt * 0.5));
    spin.a += spin.w * dt;
    spin.t += dt;
  }
  function float(c, W, H) {
    night(c, W, H);
    const q = spots.void();
    put(q);
    const p = portrait(q);
    c.save();
    c.translate(q.x, q.mid + (V.calm ? 0 : Math.sin(V.t * 0.5) * q.z * 0.03));
    c.rotate(spin.a);
    c.drawImage(p.cv, -p.half, -p.half, p.half * 2, p.half * 2);
    if (v.turn > 0) {
      hole(c, p.b.x, p.b.y, p.b.r, eOut(ramp(v.turn, 0, 0.14)));
      system(c, p.b.x, p.b.y, p.b.r * 0.86, spin.t, ramp(v.turn, 0.1, 1));
    }
    c.restore();
  }

  /* ---------- in ---------- */
  // Down through everything that lies round it, one sheet after the other, to what goes round in the middle, to the third of it, to the water on that.
  const FOLDS = [
      ['#c9a878', 3],
      ['#8f5a4a', 9],
      ['#5a3440', 4],
      ['#3a2436', 12],
      ['#24303a', 7]
    ],
    DEEP = '#0f2329',
    INTO = 12.6,
    flies = (r => Array.from({ length: 64 }, () => [r() * TAU, 0.12 + Math.pow(r(), 0.7) * 0.9, 0.6 + r() * 0.8, r() * TAU]))(seeded(77));
  // A star, from far away. From near it has two wings.
  function mote(c, x, y, r, a) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.fillStyle = '#efe6cb';
    c.beginPath();
    c.ellipse(-r * 0.62, -r * 0.34, r * 0.74, r * 0.34, 0.5, 0, TAU);
    c.moveTo(r * 1.36, -r * 0.34);
    c.ellipse(r * 0.62, -r * 0.34, r * 0.74, r * 0.34, -0.5, 0, TAU);
    c.fill();
    if (r > 1.6) {
      c.fillStyle = '#8fa9b8';
      oval(c, 0, 0, r * 0.3, r * 0.52);
      c.fill();
      c.fillStyle = '#c93d26';
      oval(c, 0, -r * 0.46, r * 0.34, r * 0.2);
      c.fill();
    }
    c.restore();
  }
  // Where we look, once everything is there: from the middle of it to the third one out, and nearer. [how far over to it, how many times as large]
  const lens = t => [soft(ramp(t, 5.4, 7.4)), Math.exp(3 * eIn(ramp(t, 5.8, 9.6)))];
  function within(c, W, H, Un) {
    const t = secs,
      q = spots.void(),
      far = Math.hypot(W, H) * 0.56;
    night(c, W, H);
    put(q);
    if (V.calm) {
      // no fall: it only gets dark round him
      const p = portrait(q);
      c.drawImage(p.cv, q.x - p.half, q.mid - p.half, p.half * 2, p.half * 2);
      hole(c, q.x + p.b.x, q.mid + p.b.y, p.b.r, 1);
      system(c, q.x + p.b.x, q.mid + p.b.y, p.b.r * 0.86, spin.t, 1);
      return holed(c, q.x + p.b.x, q.mid + p.b.y, far * 2 * (1 - soft(ramp(t, 0.8, 3))), 3, black());
    }
    const grow = t0 => Math.exp(1.28 * Math.max(0, t - t0)),
      seat = soft(ramp(t, 0.9, 3)),
      near = grow(1.3), // 1. he comes nearer, with his stomach in front
      fine = clamp(1500 / (q.z * V.dpr * 3.2), 1, 2),
      p = still && still.fine && t > 1.45 ? still : Object.assign(portrait(q, fine), { fine }),
      a = spin.a * (1 - soft(ramp(t, 0, 1.2))),
      cx = lerp(q.x + p.b.x * Math.cos(a) - p.b.y * Math.sin(a), W / 2, seat),
      cy = lerp(q.mid + p.b.x * Math.sin(a) + p.b.y * Math.cos(a), H * 0.46, seat),
      r0 = p.b.r;
    if (near < 14) {
      c.save();
      c.translate(cx, cy);
      c.scale(near, near);
      c.rotate(a);
      c.drawImage(p.cv, -p.half - p.b.x, -p.half - p.b.y, p.half * 2, p.half * 2);
      c.restore();
    }
    // 2. the folds, one behind the other: what is further in comes nearer more slowly, so there is always one more to be seen
    const open = i => r0 * Math.pow(near, 1 - i * 0.108),
      from = open(0),
      see = open(FOLDS.length),
      [over, s] = lens(t),
      R = Math.exp(lerp(Math.log(r0 * 0.86), Math.log(Un * 0.62), soft(ramp(t, 1.1, 5.2))));
    {
      c.save();
      if (from < far * 2.2) {
        const hole = new Path2D();
        round(hole, cx, cy, from, 21, false);
        c.clip(hole);
      }
      // 3. what is behind them, with a light in the middle: two sheets of it
      c.fillStyle = DEEP;
      c.fillRect(-20, -20, W + 40, H + 40);
      if (s < 6)
        for (const [k, col, seed] of [[1.15, '#16323a', 31], [0.7, '#1f434a', 33]])
          sheet(c, (o, dx, dy) => round(o, cx + dx, cy + dy, R * k * s, seed, false, 0.8), col, { lift: 5 });
      for (let i = FOLDS.length - 1; i >= 0; i--) {
        const r = open(i + 1);
        if (near > 1.01 && r < far * 1.3) holed(c, cx, cy, r, FOLDS[i][1], FOLDS[i][0], { kind: 'sponge', tk: 0.4 });
      }
      c.restore();
    }
    // 4. everything that goes round, the same all the way, only that it gets larger; and then we go to one of them
    const third = place(ORBITS[2], 0, 0, R, spin.t),
      she = ORBITS[2][2] * R * s,
      aim = soft(ramp(t, 7, 9.2)), // there is a pond on her, to the right of her chin
      ox = cx - third[0] * over * s - she * 0.75 * aim,
      oy = cy - third[1] * over * s - she * 0.45 * aim;
    for (const [fa, fd, fz, fr] of flies) {
      const d = fd * R * 1.9 * (0.6 + 0.4 * s),
        x = ox + Math.cos(fa) * d * 1.3,
        y = oy + Math.sin(fa) * d * 0.9;
      if (Math.hypot(x - cx, y - cy) < see * 0.9 && x > -20 && x < W + 20) mote(c, x, y, Math.min(R * 0.009, Un * 0.0055) * fz * Math.min(2.6, 0.5 + 0.5 * s), fr);
    }
    system(c, ox, oy, R * s, spin.t, 1, 'earth');
    planet(c, 'earth', ox + third[0] * s, oy + third[1] * s, she, { lid: s > 1.2 ? 'shut' : 'low' });
    // 5. down on to her, to the water, and that is deep. There is a leaf on it
    const land = ramp(t, 9.1, INTO);
    if (land <= 0) return;
    const base = spots.pond(),
      go = soft(ramp(land, 0.1, 0.9)),
      z = soft(ramp(land, 0.42, 0.95)),
      gx = lerp(cx, base.x, go),
      gy = lerp(cy, base.y - Un * 0.05, go);
    ['#7fb0a4', '#2f6f78', '#24606b', '#1d4d58', '#143943'].forEach((col, i) => {
      const r = Un * 0.09 * (Math.exp(2.1 * Math.max(0, t - 9.1 - i * 0.34)) - 1);
      if (r > 0) sheet(c, (o, dx, dy) => round(o, gx + dx, gy + dy, Math.min(r, far * 2.4), 40 + i, false, 0.86), col, { lift: 6, edge: 1.2 });
    });
    if (z > 0) {
      const e = Un * 0.075 * lerp(0.08, 1, z);
      V.pad(c, gx, gy + Un * 0.05 * z, whereOn(S.body, 'leaf', { ...base, size: base.z }).rx * lerp(0.08, 1, z), -0.5, 'hero', 1);
      sheet(c, (o, dx, dy) => round(o, gx + dx, gy + dy, e, 51, false, 0.96, 0.02), '#9fc4b4', { lift: 3 });
      sheet(c, (o, dx, dy) => round(o, gx + dx - e * 0.06, gy + dy + e * 0.04, e * 0.34, 52, false, 0.86, 0.03), '#12241f', { lift: 0 });
    }
    const shut = soft(ramp(land, 0.72, 1));
    if (shut > 0) holed(c, gx, gy, far * 2.2 * Math.pow(1 - shut, 2), 3, black(), { lift: 0, edge: 0, tk: 0 });
  }

  /* ---------- all of it ---------- */
  function draw(c, W, H, Un) {
    if (!N.on) return;
    const live = N.stage === 'live' && !(v.wide >= 1);
    if (!live) TE.light.set(V.bg.light(), true, 0, 0); // nobody else sets the light while the pond is not painted
    if (N.stage === 'live') {
      put(spots.pond());
      if (live) downwards(c, v.reach || 0);
    } else if (N.stage === 'pond') pond(c, W, H, Un);
    else if (N.stage === 'round') last(c, W, H);
    else if (N.stage === 'void') float(c, W, H);
    else if (N.stage === 'in') within(c, W, H, Un);
    if (v.wide > 0) rise(c, v.wide, W, H, Un, () => first(c, W, H));
    put(N.stage === 'void' || N.stage === 'in' ? spots.void() : spots.pond());
  }
  const stage = s => {
    N.stage = s;
    secs = 0;
  };

  /* ---------- what happens ---------- */
  function* film() {
    // 1. Everything is put away, and everybody looks at him. He looks down.
    go('hush', 1, 3);
    go('still', 0.85, 3);
    V.lookAt = whereOn(V.hero, 'face') || V.hero;
    yield 2.4;
    grand(`You are ${TE.main.you()}. There is an Earth.`, 5);
    yield 1.6;
    go('down', 1, 0.7);
    V.lookAt = { x: V.hero.x, y: V.H * 1.4 };
    yield 3;
    // 2. One breath, and it goes down.
    quiet();
    go('still', 1, 1);
    A.sfx('inhale');
    for (const q of [V.hero, ...V.toads]) {
      q.puffTo = 1;
      q.puffT = 1.8;
      q.sqv = 3;
    }
    yield 1.9;
    tongue = true;
    yield 0.1;
    go('reach', 1, 0.55, t => 1 - Math.pow(1 - t, 2));
    A.sfx('rise');
    yield 0.3;
    V.splash(V.hero.x, Math.min(V.H * 0.95, V.hero.y + V.hero.size * 0.5), V.U * 0.13);
    V.stir(0.7);
    A.sfx('plop', { size: 1.7 });
    yield 1;
    // 3. Once round.
    go('wide', 1, 1);
    yield 0.8;
    go('around', 1, 6);
    A.sfx('ride');
    yield 0.6;
    say('Once round is forty thousand kilometres. You have some left over.', 4.8);
    yield 5.2;
    v.stuck = 1;
    A.sfx('touch');
    V.hero.sqv = -6;
    yield 0.8;
    say('That is the other side of it.', 2.8);
    yield 2.2;
    // 4. It is pulled three times, and then everybody has understood.
    gather();
    stage('pond');
    go('wide', 0, 0.9);
    yield 1;
    for (const a of [0.035, 0.075, 0.125]) {
      go('tilt', a, 0.5, t => (V.calm ? soft(t) : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)));
      A.sfx('knock', { k: 1 - a * 4 });
      if (!V.calm) V.shake = 0.35;
      V.hero.sqv = 5;
      yield a > 0.1 ? 0.9 : 0.75;
    }
    say('Everybody leaves in good order. The small ones go first.', 4.4);
    yield 1.2;
    // 5. The cow, and then everybody.
    const queue = order(),
      gerald = cast.gerald && cast.gerald.q,
      each = Math.min(0.3, 5.2 / Math.max(1, queue.length - 1));
    for (let i = 0; i < queue.length; i++) {
      const q = queue[i];
      if (q === gerald) {
        yield 1.1;
        if (queue.length > 1) V.say(q, 'after me, please', 'Gerald', 1.5);
        yield 1.7;
      }
      const o = whois(q);
      if (o) o.t0 = Math.max(0.001, secs);
      if (q === 0) A.sfx('moo');
      else if (i % 3 === 0 || i < 5) A.sfx('plop', { size: 0.7 + 0.5 * pick(i), pan: o ? clamp((o.x / V.W) * 1.6 - 0.8, -0.8, 0.8) : 0 });
      yield typeof q === 'number' ? 0.55 : i < 4 ? 0.42 : each;
    }
    yield LEAP + 0.2;
    say(gerald ? 'Gerald has shut the door.' : 'Somebody has shut the door.', 3.2);
    A.sfx('tick');
    yield 1;
    go('reeds', 1, 1);
    A.sfx('slurp', { n: 2 });
    yield 0.8;
    go('suck', 1, 1.9, t => t * t * (1.6 - 0.6 * t));
    A.sfx('fall', { secs: 1.9 });
    yield 1.95;
    A.sfx('glp');
    go('leaf', 1, 0.5, eIn);
    yield 0.9;
    // 6. There is only him, and what he is sitting on.
    quiet();
    stage('round');
    cast = null;
    go('pan', 1, 2.2);
    yield 2.4;
    say('It was only ever large from close up.', 4.6);
    go('small', 1, 6.6, t => t * (0.35 + 0.65 * t));
    A.sfx('fall', { secs: 6.6 });
    yield 6.9;
    go('into', 1, 0.95, eIn);
    yield 0.95;
    // 7. Gulp.
    tongue = false;
    v.into = v.down = 0;
    v.gone = 1;
    V.hero.gulp = 1;
    A.sfx('gulp');
    if (!gulp()) return void end(true);
    quiet();
    if (btn) btn.remove();
    btn = null;
    yield 1.2;
    go('drift', 1, 4.4);
    yield 1.6;
    A.sfx('hic');
    V.hero.sqv = -9;
    yield 2.9;
    alone();
    stage('void');
    spin.a = 0;
    spin.w = 0;
    go('glow', 1, 1.6, lin);
    A.sfx('stays');
    yield* afloat(true);
  }
  // The rules change here. False if they would not have it, and then there is still a pond.
  function gulp() {
    if (S.flags.adrift) return true;
    if (!g.isReady()) return false;
    g.eat();
    if (!S.flags.adrift) return false;
    TE.main.save();
    TE.main.push(true);
    return true;
  }

  // What there is to be said about it, now and then, to nobody.
  const LINES = [
    'It is very quiet. It used to be the crickets.',
    'There is no up. You have tried.',
    'You have been past here before. It is hard to be sure.',
    'You are the largest thing there is. You are also the smallest.',
    'If you listen, somebody is croaking. It is coming from inside.',
    'It is a quarter past nothing.',
    'Nobody is looking. There is nobody.',
    'You have eaten the clock as well.',
    'It would be nice to have a fly.',
    'Somewhere in there it is Thursday.'
  ];
  let poked = 0,
    way = null;
  function* afloat(fresh) {
    if (fresh) {
      yield 1.4;
      grand(`You are ${TE.main.you()}. There is nothing.`, 7);
      yield 8;
      go('turn', 1, 9, lin);
      A.sfx('stays');
      yield 3;
      say('Something has begun to turn in there.', 5);
      yield 6.5;
      say('It has found a Sun, and put the rest of them round it.', 5.5);
      yield 5;
    } else yield 1.6;
    door();
    if (fresh) {
      yield 3;
      say('One of them is an Earth. It has a pond on it.', 6);
      yield 14;
    } else yield 9;
    for (;;) {
      const i = S.told.void || 0;
      S.told.void = i + 1;
      say(LINES[i % LINES.length], 5.5);
      yield 34 + 22 * pick(i + 5);
    }
  }
  function door() {
    if (way) return;
    way = U.el('button', 'big', 'Go in');
    way.id = 'goIn';
    way.onclick = ask;
    $('#pond').append(way);
  }
  function ask() {
    A.start();
    A.sfx('tick');
    const some = (n, one, many) => (n ? (n === 1 ? one : many) : ''),
      list = l => ((l = l.filter(Boolean)), l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]),
      kept = ['your hats and warts', some(S.rares.length, 'your rare frog', 'your rare frogs'), some(S.golden, 'your golden toad', 'your golden toads'), S.gild && S.gild.lv ? 'the giga golden frog' : '', 'everything you have licked'],
      left = ['flies', 'toads', S.axo ? 'axolotls' : '', 'improvements', 'spawn', 'genes'];
    U.sheet(
      `<h2>Go in?</h2><p>There is a small Earth in you, with a pond on it and a Moon over it. You begin there again, as an egg.</p><p><b>What comes along:</b> ${list(kept)}. Whatever you have eaten goes on doing what it does.</p><p><b>What stays behind:</b> your ${list(left)}.</p><p>There is no hurry. You can also go on floating.</p>`,
      'Go in',
      enter,
      'Go on floating'
    );
  }
  function enter() {
    if (N.stage !== 'void' || !S.flags.adrift) return;
    if (way) way.remove();
    way = null;
    quiet();
    away(true);
    $('#game').classList.remove('adrift');
    tw = [];
    Object.assign(v, { glow: 1, turn: 1 });
    go('lids', 1, 1.4);
    spin.a = Math.atan2(Math.sin(spin.a), Math.cos(spin.a)); // the short way round
    // They go round a little faster now, until she is in front and has room to herself
    let best = 9;
    for (let t = spin.t + 5; t < spin.t + 32; t += 0.1) {
      const at = i => place(ORBITS[i], 0, 0, 1, t),
        [x, y, z] = at(2),
        worst = 2 * (1 - z) + [0, 1, 3, 4].reduce((sum, i) => sum + clamp(0.5 - Math.hypot(at(i)[0] - x, at(i)[1] - y)), 0);
      if (worst < best) [best, spin.from, spin.to] = [worst, spin.t, t];
    }
    if (TE.planets.want) TE.planets.want('earth');
    stage('in');
    A.sfx('inhale');
    it = passage();
    wait = 0;
  }
  function* passage() {
    yield 1.2;
    if (V.calm) {
      yield 2;
      return arrive();
    }
    A.sfx('ride');
    for (let i = 0; i < 5; i++) {
      yield 0.4;
      A.sfx('note', { n: 6 - i });
    }
    yield 2.6;
    A.sfx('stays');
    yield 3.7;
    A.sfx('fall', { secs: 1.9 });
    yield Math.max(0.1, INTO - secs);
    arrive();
  }
  // Whoever has opened the page and found him floating has not seen a pond yet, and nobody has fetched one. It is painted where nobody looks, until there is one.
  let spare = null,
    due = 0;
  function fetched(dt) {
    if ((due -= dt) > 0 || !V.env) return;
    due = 0.2;
    if (!spare) spare = document.createElement('canvas').getContext('2d');
    V.bg.back(spare, V.W, V.H, { ...V.env, pond: S.pond, time: g.derived.x('always.night') > 1 ? 0.76 : 0.33, lamp: null, rain: 0, moon: { ...V.moon, gone: false } });
  }
  // And here they change for the second time, in the dark. From now on it is an egg like any other.
  function arrive() {
    end();
    TE.main.becomeEgg(true);
  }

  /* ---------- on and off ---------- */
  const away = (on, but) => {
    for (const id of ['#corner', '#btnCroak', '#btnStretch', '#bank']) $(id).inert = on && id !== but;
  };
  function begin(s) {
    g = TE.game;
    S = g.state;
    N.on = F.on = true;
    F.long = false;
    F.v = {};
    if (!own) own = [F.step, F.key];
    F.step = step;
    F.key = () => N.stage === 'void' && poke();
    for (const n of document.querySelectorAll('.back,.post,.wallfly')) n.remove();
    v = N.v = {};
    tw = [];
    wait = 0;
    skip = tongue = false;
    cast = still = null;
    stage(s);
    U.hush();
    $('#game').classList.add('hushed');
    away(true);
    V.noFlies = true;
    V.held = 0.75; // the middle of the night, and it is going to stay like that
    V.onTap = tapped;
    V.over = draw;
    V.covered = () => N.on && (N.stage !== 'live' || v.wide >= 1);
    TE.paperEnd.start();
    if (TE.planets.want) TE.planets.want('earth');
  }
  function end(stay) {
    N.on = F.on = false;
    N.stage = '';
    if (own) [F.step, F.key] = own;
    own = null;
    TE.paperEnd.forget();
    V.overSky = V.overWater = V.over = V.onTap = V.lookAt = V.covered = null;
    V.noFlies = false;
    V.held = 0;
    v = N.v = {};
    V.seat(V.hero);
    V.moon.gone = !!S.flags.moonless;
    A.state.hush = A.state.still = 0;
    away(false);
    for (const n of [btn, way]) if (n) n.remove();
    btn = way = null;
    cast = still = mask = pane = null;
    tongue = false;
    small.clear();
    $('#game').classList.remove('hushed', 'adrift', 'alone');
    if (stay) U.refresh(true);
  }
  // From now on there is nobody else.
  function alone() {
    V.moon.gone = true;
    V.flies = [];
    V.says = [];
    V.lookAt = null;
    cast = null;
    for (const id of ['earth', 'sun', 'jupiter', 'saturn', 'venus', 'mars', 'mercury', 'uranus', 'neptune']) if (TE.planets.want) TE.planets.want(id);
    $('#game').classList.add('adrift', 'alone');
    away(true, '#corner');
  }
  function eat() {
    g = TE.game;
    S = g.state;
    const q = g.meal(),
      ready = () => !N.on && !F.on && q && q.id === 'earth' && g.isReady();
    if (!ready() || document.querySelector('dialog[open]')) return;
    U.sheet('<h2>Eat the Earth?</h2><p>The pond is on it. So is everybody in the pond, and so are you.</p><p>There is no hurry. It is not going anywhere.</p>', 'Eat it', () => ready() && play(), 'Not yet');
  }
  function play() {
    begin('live');
    it = film();
    const b = (btn = U.el('button', 'quiet skip', 'Skip'));
    TE.paperEnd.skip(b);
    b.onclick = () => (skip = true);
    setTimeout(() => N.on && b === btn && !S.flags.adrift && document.body.append(b), 14000);
  }
  function resume() {
    begin('void');
    U.stage(2);
    Object.assign(v, { glow: 1, turn: 1, hush: 1, still: 1 });
    spin.a = 0.3 + (S.told.void || 0) * 1.1;
    spin.t = 40;
    alone();
    it = afloat(false);
  }
  function tapped(x, y) {
    if (N.stage === 'void') {
      const q = spots.void();
      if (Math.hypot(x - q.x, y - q.mid) < q.z * 1.05) poke(x - q.x, y - q.mid);
    }
    return true;
  }
  // He turns the way he is pushed, and it takes him a while to stop.
  function poke(x = 1, y = -1) {
    const k = clamp((Math.abs(x) + Math.abs(y)) / spots.void().z, 0.35, 1);
    spin.w = clamp(spin.w + (x * y < 0 ? 1 : -1) * k * (V.calm ? 0.25 : 0.95), -2.2, 2.2);
    V.hero.sqv = 7;
    V.hero.nextBlink = 0;
    A.sfx('ribbit', {});
    if (++poked === 3 && !S.told.poked) {
      S.told.poked = 1;
      say('You have been nudged. It was you.', 4.5);
      wait = Math.max(wait, 9);
    }
  }
  function step(dt) {
    if (!N.on) return;
    if (skip) {
      skip = false;
      if (N.stage !== 'void' && N.stage !== 'in') {
        for (const s of ['ride', 'fall']) A.drop(s);
        if (!gulp()) return end(true);
        if (btn) btn.remove();
        btn = null;
        tongue = false;
        tw = [];
        v = N.v = { hush: 1, still: 1 };
        go('glow', 1, 1.6, lin);
        spin.a = 0;
        alone();
        stage('void');
        it = afloat(true);
        wait = 0;
      }
    }
    secs += dt;
    for (const q of tw) {
      q.t += dt;
      v[q.k] = q.t >= q.d ? q.b : lerp(q.a, q.b, q.ease(clamp(q.t / q.d)));
    }
    tw = tw.filter(q => q.t < q.d);
    if (v.hush !== undefined) A.state.hush = v.hush;
    if (v.still !== undefined) A.state.still = v.still;
    if (N.stage === 'void') drifting(dt);
    else if (N.stage === 'in') {
      spin.t = lerp(spin.from, spin.to, soft(ramp(secs, 0, 6.8)));
      fetched(dt);
    }
    if ((wait -= dt) > 0) return;
    const r = it.next();
    if (!r.done) wait = r.value;
  }
})(window);
