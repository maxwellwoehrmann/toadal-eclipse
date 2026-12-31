/* Toadal Eclipse: the light.
   Everybody in the pond stands in the same evening. Each toad is painted once in plain colours (toads.js), and here that
   picture is given the light of the hour: the colour of the air, a shadow on the side away from the Moon, a bright edge
   on the side towards it, and a little mist if it is sitting far away. The result is kept and stamped, so it costs
   nothing until the light changes, and then only a few pictures are repainted in each frame.
   Two rules. The bright edge goes inside the dark outline and never on it. And nobody turns grey: whatever the air does
   to them, some of everybody's own colour is put back, so a blue frog is still blue at midnight.
   Whatever has been cut out of paper gets none of that. It has an edge and a shadow already, and only needs a veil. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { mix, alpha, hexToRgb, within } = TE.draw,
    { BOX, at: whereOn } = TE.toads;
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
  const kept = TE.lost.keep(new Map()), // finished pictures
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
    const who = gone || !TE.planets ? '' : TE.planets.up();
    if (M.gone === gone && M.who === who && M.rain === rain && M.after === after && (lamp === L || barely(lamp, L))) return;
    M.who = who; // whoever hangs there after the Moon gives it a little of his own colour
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
    const his = who && TE.planets.light(who);
    if (his) M.rim = mix(M.rim, his[0], his[1] * 0.6);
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

  /* ---------- paper ---------- */
  // It was cut in the light of the evening, from the upper right, and that is how it stays. At any other hour a veil of one colour lies over it, over
  // its own shadow as well, but not beside it: [red, green, blue, how much of it]. Whoever sits further from the Moon has a thicker one. How thick at
  // which hour the artists have measured (sheet-table.js).
  const NONE = [0, 0, 0, 0];
  // so much of one, and so much of another
  const both = (p, i, q, j) => {
    const a = p[3] * i + q[3] * j;
    return a > 0.002 ? [...[0, 1, 2].map(n => (p[n] * p[3] * i + q[n] * q[3] * j) / a), a] : NONE;
  };
  // z: which row, or bank, for whatever stands over there. Any other is as good as near. x: how far across the pond, 0 to 1. The Moon is on the right.
  function veil(z, x = 1) {
    const { data } = TE.sheetTable;
    if (!zones || !data.light) return NONE;
    const step = z === 'hero' ? 0 : Math.round(clamp(x, 0, 1) * 4), // five are enough, or everybody would need one of his own
      key = 'veil' + z + step;
    let v = looks.get(key);
    if (v) return v;
    v = NONE;
    let sum = 0;
    for (const h of M.gone ? ['gone'] : HOURS) {
      const k = M.gone ? 1 : lamp[h],
        rows = data.light.veils[h],
        q = rows[z] || rows.near,
        side = clamp((step / 4 - 0.12) / 0.7, 0, 1);
      if (!k) continue;
      sum += k;
      v = both(v, 1 - k / sum, q.left ? both(q.left, 1 - side, q.right, side) : q, k / sum);
    }
    // Two more come on top of it, when it rains and when it has just stopped. It is the day that shines then: at night black would turn milky.
    const { rain, after } = data.light.weather;
    for (const [q, k] of [
      [rain, M.rain],
      [after, M.after * (1 - lamp.night)]
    ])
      if (k) v = both(v, 1 - q[3] * k, q, k);
    const his = M.who && TE.planets.light(M.who);
    if (his) v = both(v, 1 - his[1] * 0.12, [...hexToRgb(his[0]), his[1] * 0.12], 1);
    looks.set(key, v);
    return v;
  }
  // One plain colour under it: an eyelid, a tongue.
  const veiled = (h, z, x) => {
    const v = veil(z, x);
    return hex(hexToRgb(h).map((c, i) => c + (v[i] - c) * v[3]));
  };

  // The same picture, standing in the light of the hour. u: pixels in one drawing unit. side: which side the lamp is on, 1 right, -1 left.
  // o.eye: the look's eye, for the light around it at night. o.own: keeps more of its own colour in the evening.
  // o.fresh: anything that changes when the picture itself has been repainted.
  // o.tall: the bright edge goes all the way down (hats), and not only to the shoulders. o.plain: how much of it is left as it was.
  // o.box: where there is anything on it at all, as shares of it: [left, top, right, bottom]. The rest is empty, and is left alone.
  // o.paper: it has been cut out of paper, and stands so far across the pond, 0 to 1. Then there is only a veil, and o.fresh is all that counts.
  function lit(key, base, z, side, u, o = {}) {
    if (!zones || !z) return base;
    if (!o || o.iris) o = { eye: o }; // or only the eye, for short
    const V = o.paper === undefined ? null : veil(z, o.paper);
    if (V && V[3] < 0.004) return base; // it was made for this hour
    key += '|' + z + (V ? 'p' + Math.round(clamp(o.paper, 0, 1) * 4) : side) + base.width;
    let s = V ? TE.sheets.pile.get(key) : kept.get(key); // copies of paper lie with what they are copies of (sheets.js)
    if (s && !V) s.used = frame; // on the pile they have their own way of counting
    if (s && s.base === base && s.fresh === o.fresh && (s.now === now || left <= 0)) return s.cv;
    if (!s && left <= -14) return base; // a great many at once: the rest get theirs in the next frame
    left--;
    const w = base.width,
      h = base.height,
      Z = zones[z];
    if (!s && V) s = TE.sheets.pile.put(key, { cv: make(w, h), base });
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
    if (V) {
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = `rgba(${V})`;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'source-over';
      return s.cv;
    }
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
        const x = (d * o.eye.x - BOX.x) * u,
          y = (o.eye.y - BOX.y) * u,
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
  const lights = TE.lost.keep({});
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
  const moons = TE.lost.keep(new Map());
  // The Moon with your skin in front of it: your hands and the folds of your stomach show through.
  function inside(id, full, body, bare) {
    const last = TE.planets.eaten(), // it may have been somebody else since
      key = id + full + '@' + body.width + bare + last + TE.planets.there(last);
    let s = moons.get(key);
    if (s) return s;
    if (moons.size > 12) moons.clear();
    const { x, y, rx: r } = whereOn(id, 'stomach'), // how large a Moon there is room for
      u = body.width / BOX.w,
      R = r * u * 1.1,
      c = (s = make(R * 2, R * 2)).getContext('2d'),
      { cv, half } = last === 'moon' ? { cv: TE.backdrop.moonSprite(), half: 0.47 } : TE.planets.asleep(last),
      k = (r * u * 0.5) / half;
    c.drawImage(cv, R - k, R - k, k * 2, k * 2);
    if (!bare) {
      c.globalCompositeOperation = 'multiply';
      c.globalAlpha = 0.5;
      c.drawImage(body, R + (BOX.x - x) * u, R + (BOX.y - y) * u);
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
    if (k <= 0 || TE.paperToads.belly(c, q, at, k, bare)) return;
    const V = TE.scene,
      custom = TE.toads.LOOKS[q.id].custom,
      S = whereOn(q, 'stomach', at, 0, q.lean || 0),
      hit = clamp((V.t - (V.pressed || -9)) / 0.26, 0, 1),
      swell = Math.sin(hit * Math.PI),
      z = (S.rx + (Math.sin(V.t * 1.1) * 0.5 * q.size) / 100) * (1 + 0.09 * swell),
      o = z * (1 + 0.2 * swell),
      x = S.x,
      y = at.y + (S.y - at.y) * (1 - (q.sq || 0) * 0.2),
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
    if (TE.paperPond.gleam(c, q.x, q.y - q.size * 0.06, U * 0.5, 0.45 * k, '#ffae48')) return;
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.6 * k;
    c.drawImage(glow('water'), q.x - U * 0.55, q.y - q.size * 0.06 - U * 0.27, U * 1.1, U * 0.54);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
  }
  Object.assign(M, { set, zone, look, lit, veil, veiled, wash, col, glow, belly, pool, stamp: () => now, all: () => (hurry = true) });
  TE.light = M;
})(typeof window !== 'undefined' ? window : globalThis);
