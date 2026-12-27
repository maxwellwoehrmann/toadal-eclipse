/* Toadal Eclipse: the light.
   Everybody in the pond stands in the same evening. Each toad is painted once in plain colours (toads.js), and here that
   picture is given the light of the hour: the colour of the air, a shadow on the side away from the Moon, a bright edge
   on the side towards it, and a little mist if it is sitting far away. The result is kept and stamped, so it costs
   nothing until the light changes, and then only a few pictures are repainted in each frame.
   Two rules. The bright edge goes inside the dark outline and never on it. And nobody turns grey: whatever the air does
   to them, some of everybody's own colour is put back, so a blue frog is still blue at midnight. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { mix, alpha, hexToRgb, within } = TE.draw;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hex = v =>
    '#' +
    v
      .map(q =>
        clamp(Math.round(q), 0, 255)
          .toString(16)
          .padStart(2, '0')
      )
      .join('');
  // One colour seen in the light of another.
  const under = (a, b) => {
    const A = hexToRgb(a),
      B = hexToRgb(b);
    return hex(A.map((v, i) => (v * B[i]) / 255));
  };
  // How bright a colour is, and one colour made as bright as another. The same sums as the canvas does for 'color'.
  const lum = c => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const asBright = (a, b) => {
    const A = hexToRgb(a),
      l = lum(hexToRgb(b)),
      d = l - lum(A),
      C = A.map(v => v + d),
      lo = Math.min(...C),
      hi = Math.max(...C);
    return hex(C.map(v => (lo < 0 ? l + ((v - l) * l) / (l - lo) : hi > 255 ? l + ((v - l) * (255 - l)) / (hi - l) : v)));
  };
  const make = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const kept = new Map(), // finished pictures
    looks = new Map(); // the colours of the parts that move: eyelids, mouths, throats
  let edge = null,
    now = {},
    frame = 0,
    left = 99, // how many pictures may still be repainted in this frame
    hurry = false, // all of them, in the next one
    lamp = null,
    zones = null;
  const M = { night: 0, gone: false, rain: 0, after: 0, bank: null };

  // The sky changes once a second while the day is turning. Everybody else can do it in about twenty steps, and be exactly right at the end.
  const HOURS = ['dawn', 'noon', 'dusk', 'night'];
  const barely = (A, B) => {
    if (!A || A.pond !== B.pond) return false;
    let d = 0;
    for (const h of HOURS) d += Math.abs(A[h] - B[h]);
    return d < 0.1 && (d === 0 || HOURS.every(h => B[h] < 1));
  };
  // Once a frame, with the light from the backdrop. gone: the Moon is inside you, and you are the lamp.
  // rain: 0 to 1, and after: 1 when it has just stopped, when everything is wet and the Sun comes in underneath.
  function set(L, gone, rain = 0, after = 0) {
    left = hurry ? 999 : 3;
    hurry = false;
    frame++;
    rain = Math.round(rain * 4) / 4;
    after = Math.round(after * 4) / 4;
    if (M.gone === gone && M.rain === rain && M.after === after && (lamp === L || barely(lamp, L))) return;
    if (!lamp) left = 999;
    lamp = L;
    M.gone = gone;
    M.rain = rain;
    M.after = after;
    now = {};
    looks.clear();
    const n = (M.night = Math.max(L.night, gone ? 0.5 : 0)),
      d = L.dusk * (1 - n),
      a = (L.dawn || 0) * (1 - n),
      k = 0.12 + 0.24 * a + 0.36 * d + 0.46 * n + 0.4 * rain * (1 - n),
      sky = mix(mix(mix(L.sky[1], L.sky[2], 0.4), '#7f9fa6', 0.7 * rain), '#ffd9a0', 0.3 * after),
      air = q => mix('#ffffff', sky, Math.min(0.8, k * q)),
      bright = Math.max(d, n),
      dull = 1 - 0.55 * rain,
      rim = v => Math.min(1, v * dull + 0.3 * after);
    M.water = L.water;
    M.haze = mix(mix(L.far, L.sky[2], 0.35), '#7f9fa6', 0.5 * rain);
    M.own = 0.26 + 0.36 * n - 0.1 * d; // how much of your own colour you keep
    M.low = bright;
    M.rim = gone ? '#ffe7a6' : mix(mix(mix(L.glow, L.sky[1], 0.3 * d), mix('#dff1ea', L.sky[2], 0.3), 0.75 * n), '#ffdf9e', 0.8 * after);
    M.bank = [mix(mix(L.far, L.sky[2], 0.3), L.near, 0.55 * n), 0.14 + 0.1 * d + 0.08 * a + 0.3 * n + 0.12 * rain * (1 - n)];
    zones = {
      hero: { air: air(0.8), low: 0.2 + 0.12 * n, haze: 0, rim: rim(0.7 + 0.25 * bright) },
      near: { air: air(1), low: 0.27 + 0.17 * n, haze: 0, rim: rim(0.5 + 0.3 * bright) },
      mid: { air: air(1.04), low: 0.25 + 0.15 * n, haze: 0.08 + 0.04 * n, rim: rim(0.42 + 0.3 * bright) },
      far: { air: air(1.08), low: 0.18 + 0.1 * n, haze: 0.18 + 0.08 * n, rim: rim(0.34 + 0.26 * bright) },
      front: { air: air(1), low: 0.3 + 0.14 * n, haze: 0, rim: rim(0.4 + 0.35 * bright) }
    };
  }
  // How far away somebody is sitting.
  const zone = q => (!zones ? '' : q.hero ? 'hero' : q.v < 0.2 ? 'far' : q.v < 0.6 ? 'mid' : q.v > 0.86 ? 'front' : 'near');

  // A plain colour, somewhere in the pond, at this hour.
  const seen = (h, Z, more = 0) => {
    const m = under(h, Z.air);
    return mix(mix(m, asBright(h, m), Math.min(1, M.own + more * M.low)), M.haze, Z.haze);
  };
  function col(h, z = 'near') {
    if (!zones) return h;
    let v = looks.get(h + z);
    if (!v) looks.set(h + z, (v = seen(h, zones[z])));
    return v;
  }
  // Eyes are the one thing the dark leaves alone. At night they are a little brighter, in their own colour: red stays red.
  const shine = h => hex(hexToRgb(h).map(v => v * (1 + 0.15 * M.night)));
  function look(id, z) {
    const key = id + z;
    let L = looks.get(key);
    if (L) return L;
    const B = TE.toads.LOOKS[id],
      Z = zones[z];
    L = { ...B, eyeKey: '', eye: { ...B.eye, iris: shine(B.eye.iris) } };
    for (const f of ['skin', 'light', 'dark', 'ink', 'belly', 'throat']) if (B[f] && B[f][0] === '#') L[f] = seen(B[f], Z, B.own);
    looks.set(key, L);
    return L;
  }

  // The same picture, standing in the light of the hour. u: pixels in one drawing unit. side: which side the lamp is on, 1 right, -1 left.
  // o.eye: the look's eye, for the light around it at night. o.own: keeps more of its own colour in the evening.
  // o.fresh: anything that changes when the picture itself has been repainted.
  // o.tall: the bright edge goes all the way down (hats), and not only to the shoulders. o.plain: how much of it is left as it was.
  // o.box: where there is anything on it at all, as shares of it: [left, top, right, bottom]. The rest is empty, and is left alone.
  function lit(key, base, z, side, u, o = {}) {
    if (!zones || !z) return base;
    if (!o || o.iris) o = { eye: o }; // or only the eye, for short
    key += '|' + z + side + base.width;
    let s = kept.get(key);
    if (s) s.used = frame;
    if (s && s.base === base && s.fresh === o.fresh && (s.now === now || left <= 0)) return s.cv;
    if (!s && left <= -14) return base; // a great many at once: the rest get theirs in the next frame
    left--;
    const w = base.width,
      h = base.height,
      Z = zones[z];
    if (!s) {
      // anybody who has not been seen for a while is forgotten
      if (kept.size > 240) for (const [k, q] of kept) if (frame - q.used > 300) kept.delete(k);
      kept.set(key, (s = { cv: make(w, h), used: frame }));
    }
    s.now = now;
    s.base = base;
    s.fresh = o.fresh;
    const c = s.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    const only = o.box && within(w, h, o.box);
    if (only) keepTo(c, only);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'copy';
    c.drawImage(base, 0, 0);
    // the colour of the air
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = Z.air;
    c.fillRect(0, 0, w, h);
    // and some of their own again
    c.globalCompositeOperation = 'color';
    c.globalAlpha = Math.min(1, M.own + (o.own || 0) * M.low);
    c.drawImage(base, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    // a flower that is the brightest thing in the picture is allowed to go on being it, until it gets dark
    if (o.plain) {
      c.globalAlpha = o.plain * (1 - M.night);
      c.drawImage(base, 0, 0);
      c.globalAlpha = 1;
    }
    // the side away from the lamp
    let g = c.createLinearGradient(w * (0.5 + side * 0.22), h * 0.1, w * (0.5 - side * 0.3), h);
    g.addColorStop(0.3, alpha(M.water[2], 0));
    g.addColorStop(1, alpha(M.water[2], Z.low));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    if (Z.haze) {
      c.fillStyle = alpha(M.haze, Z.haze);
      c.fillRect(0, 0, w, h);
    }
    // The bright edge: the shape moved a little away from the lamp, minus the shape moved a little more. Only where there is
    // something behind it to be the edge of, so not on fingers. It is gone before it gets to the hands and feet.
    if (u > 0.05) {
      if (!edge || edge.width < w || edge.height < h) edge = make(Math.max(w, edge ? edge.width : 0), Math.max(h, edge ? edge.height : 0));
      const e = edge.getContext('2d'),
        dx = -side * u,
        dy = (M.gone ? 0.35 : 0.8) * u;
      if (only) keepTo(e, only);
      e.globalCompositeOperation = 'copy';
      e.drawImage(base, dx * 2.8, dy * 2.8);
      e.globalCompositeOperation = 'destination-in';
      e.drawImage(base, 0, 0);
      e.drawImage(base, -dx * 9, -dy * 9);
      e.globalCompositeOperation = 'destination-out';
      e.drawImage(base, dx * 7, dy * 7);
      e.globalCompositeOperation = 'source-in';
      if (o.tall) e.fillStyle = M.rim;
      else {
        g = e.createLinearGradient(0, h * 0.47, 0, h * 0.68);
        g.addColorStop(0, M.rim);
        g.addColorStop(1, alpha(M.rim, 0));
        e.fillStyle = g;
      }
      e.fillRect(0, 0, edge.width, edge.height);
      if (only) e.restore();
      c.globalAlpha = Z.rim * (o.tall ? 0.7 : 1);
      c.drawImage(edge, 0, 0, w, h, 0, 0, w, h);
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(base, 0, 0);
    c.globalCompositeOperation = 'source-over';
    // at night there is a little light around the eyes, unless they are black ones
    if (o.eye && M.night > 0.05 && lum(hexToRgb(o.eye.iris)) > 60) {
      const col = shine(o.eye.iris);
      for (const d of [-1, 1]) {
        const x = (110 + d * o.eye.x) * u,
          y = (125 + o.eye.y) * u,
          r = o.eye.r * 2.1 * u;
        g = c.createRadialGradient(x, y, o.eye.r * 0.8 * u, x, y, r);
        g.addColorStop(0, alpha(col, 0.3 * M.night));
        g.addColorStop(1, alpha(col, 0));
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    if (only) c.restore();
    return s.cv;
  }
  const keepTo = (c, q) => {
    c.save();
    c.beginPath();
    c.rect(...q);
    c.clip();
  };
  // For something painted afresh each time, on a canvas of its own: the air, and nothing cleverer.
  function wash(c, w, h, z) {
    if (!zones || !z) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = alpha(M.water[2], (1 - Math.min(...hexToRgb(zones[z].air)) / 255) * 0.5);
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- when you are the lamp ---------- */
  // Two warm lights, painted once and stamped at whatever size they are wanted. The one on the water is redder, because teal and
  // yellow make grey.
  const lights = {};
  function glow(id = 'air') {
    if (lights[id]) return lights[id];
    const c = (lights[id] = make(256, 256)).getContext('2d'),
      g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [at, col] of id === 'air'
      ? [
          [0, 'rgba(255,226,150,.85)'],
          [0.35, 'rgba(255,214,130,.38)'],
          [1, 'rgba(255,205,120,0)']
        ]
      : [
          [0, 'rgba(255,176,72,.7)'],
          [0.45, 'rgba(255,160,60,.34)'],
          [1, 'rgba(255,150,50,0)']
        ])
      g.addColorStop(at, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    return lights[id];
  }
  // Where the stomach is, in the toad's own units: how far up, and how large a Moon there is room for.
  const BELLY = {
      you: [26, 23],
      peeper: [25, 20],
      redeye: [27, 18],
      bullfrog: [25, 25],
      dart: [26, 18],
      surinam: [10, 21],
      wood: [25, 21],
      spadefoot: [25, 22],
      glass: [25, 20],
      flying: [28, 18],
      purple: [27, 25],
      goliath: [27, 26],
      axolotl: [21, 16],
      clawed: [23, 18]
    },
    moons = new Map();
  // The Moon with your skin in front of it: your hands and the folds of your stomach show through.
  function inside(id, full, body, bare) {
    const key = id + full + '@' + body.width + bare;
    let s = moons.get(key);
    if (s) return s;
    if (moons.size > 12) moons.clear();
    const [up, r] = BELLY[id] || BELLY.you,
      u = body.width / 220,
      R = r * u * 1.1,
      c = (s = make(R * 2, R * 2)).getContext('2d'),
      moon = TE.backdrop.moonSprite(),
      k = r * u * 1.064;
    c.drawImage(moon, R - k, R - k, k * 2, k * 2);
    if (!bare) {
      c.globalCompositeOperation = 'multiply';
      c.globalAlpha = 0.5;
      c.drawImage(body, R - 110 * u, R - (125 - up) * u);
      c.globalAlpha = 1;
    }
    const g = c.createRadialGradient(R, R, r * u * 0.8, R, R, r * u);
    g.addColorStop(0, '#000');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = g;
    c.fillRect(0, 0, s.width, s.height);
    moons.set(key, s);
    return s;
  }
  // at: where your feet are. k: how brightly. bare: it is too dark to see any of you, so it is only the Moon.
  function belly(c, q, at, k = 1, bare = '') {
    if (k <= 0) return;
    const V = TE.scene,
      custom = TE.toads.LOOKS[q.id].custom,
      [up, r] = BELLY[q.id] || BELLY.you,
      f = q.size / 100,
      hit = clamp((V.t - (V.pressed || -9)) / 0.26, 0, 1),
      swell = Math.sin(hit * Math.PI),
      z = (r + Math.sin(V.t * 1.1) * 0.5) * f * (1 + 0.09 * swell),
      o = z * (1 + 0.2 * swell),
      x = at.x + (q.lean || 0) * up * f,
      y = at.y - up * f * (1 - (q.sq || 0) * 0.2),
      art = inside(q.id, custom ? 0 : q.full || 0, TE.toads.bodySprite(q.id, q.size * V.dpr, custom ? 0 : q.full || 0), bare);
    c.globalAlpha = k;
    c.drawImage(glow(), x - o * 3.4, y - o * 3, o * 6.8, o * 6);
    c.globalAlpha = 0.92 * k;
    c.drawImage(art, x - z * 1.1, y - z * 1.1, z * 2.2, z * 2.2);
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.75 * k;
    c.drawImage(glow(), x - z * 1.7, y - z * 1.7, z * 3.4, z * 3.4);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
  }
  // And what of it falls on the water.
  function pool(c, q, U, k = 1) {
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.6 * k;
    c.drawImage(glow('water'), q.x - U * 0.55, q.y - q.size * 0.06 - U * 0.27, U * 1.1, U * 0.54);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
  }
  Object.assign(M, { set, zone, look, lit, wash, col, glow, belly, pool, BELLY, stamp: () => now, all: () => (hurry = true) });
  TE.light = M;
})(typeof window !== 'undefined' ? window : globalThis);
