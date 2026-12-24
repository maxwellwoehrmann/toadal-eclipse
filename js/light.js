/* Toadal Eclipse: the light.
   Everybody in the pond stands in the same evening. Each toad is painted once in plain colours (toads.js), and here that
   picture is given the light of the hour: the colour of the air, a shadow on the side away from the Moon, a bright edge
   on the side towards it, and a little mist if it is sitting far away. The result is kept and stamped, so it costs
   nothing until the light changes, and then only a few pictures are repainted in each frame. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { mix, alpha, hexToRgb } = TE.draw;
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
    left = 99, // how many pictures may still be repainted in this frame
    lamp = null,
    zones = null;
  const M = { night: 0, gone: false, bank: null };

  // Once a frame, with the light from the backdrop. gone: the Moon is inside you, and you are the lamp.
  function set(L, gone) {
    left = 2;
    if (lamp === L && M.gone === gone) return;
    if (!lamp || M.gone !== gone) left = 99;
    lamp = L;
    M.gone = gone;
    now = {};
    looks.clear();
    if (kept.size > 220) kept.clear();
    const n = (M.night = Math.max(L.night, gone ? 0.62 : 0)),
      d = L.dusk * (1 - n),
      a = (L.dawn || 0) * (1 - n),
      k = 0.1 + 0.2 * a + 0.3 * d + 0.33 * n,
      sky = mix(L.sky[1], L.sky[2], 0.4),
      air = q => mix('#ffffff', sky, Math.min(0.72, k * q)),
      bright = Math.max(d, n);
    M.water = L.water;
    M.haze = mix(L.far, L.sky[2], 0.35);
    M.rim = gone ? '#ffe7a6' : mix(mix(L.glow, L.sky[1], 0.25 * d), '#dff1ea', 0.6 * n);
    M.bank = [mix(mix(L.far, L.sky[2], 0.3), L.near, 0.5 * n), 0.12 + 0.1 * d + 0.08 * a + 0.24 * n];
    zones = {
      hero: { air: air(0.7), low: 0.2 + 0.1 * n, haze: 0, rim: 0.66 + 0.24 * bright },
      near: { air: air(0.95), low: 0.27 + 0.15 * n, haze: 0, rim: 0.5 + 0.28 * bright },
      mid: { air: air(1), low: 0.25 + 0.13 * n, haze: 0.07 + 0.04 * n, rim: 0.42 + 0.28 * bright },
      far: { air: air(1.05), low: 0.18 + 0.1 * n, haze: 0.18 + 0.07 * n, rim: 0.34 + 0.26 * bright },
      front: { air: air(1.05), low: 0.3 + 0.12 * n, haze: 0, rim: 0.4 + 0.32 * bright }
    };
  }
  // How far away somebody is sitting.
  const zone = q => (!zones ? '' : q.hero ? 'hero' : q.v < 0.2 ? 'far' : q.v < 0.6 ? 'mid' : q.v > 0.86 ? 'front' : 'near');

  function look(id, z) {
    const key = id + z;
    let L = looks.get(key);
    if (L) return L;
    const B = TE.toads.LOOKS[id],
      Z = zones[z];
    L = { ...B, eye: { ...B.eye, iris: mix(B.eye.iris, '#fff2a8', 0.26 * M.night) } }; // eyes shine at night
    for (const f of ['skin', 'light', 'dark', 'ink', 'belly', 'throat']) if (B[f] && B[f][0] === '#') L[f] = mix(under(B[f], Z.air), M.haze, Z.haze);
    looks.set(key, L);
    return L;
  }
  const col = (h, z = 'near') => (zones ? under(h, zones[z].air) : h);

  // The same picture, standing in the light of the hour. u: pixels in one drawing unit. side: which side the lamp is on, 1 right, -1 left.
  function lit(key, base, z, side, u, eye) {
    if (!zones || !z) return base;
    key += '|' + z + side + base.width;
    let s = kept.get(key);
    if (s && (s.now === now || left <= 0)) return s.cv;
    if (!s && left <= -14) return base; // a great many at once: the rest get theirs in the next frame
    left--;
    const w = base.width,
      h = base.height,
      Z = zones[z];
    if (!s) kept.set(key, (s = { cv: make(w, h) }));
    s.now = now;
    const c = s.cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'copy';
    c.drawImage(base, 0, 0);
    // the colour of the air
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = Z.air;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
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
    // the bright edge, just inside the outline: the shape moved a little, minus the shape moved a little more
    if (!edge || edge.width < w || edge.height < h) edge = make(Math.max(w, edge ? edge.width : 0), Math.max(h, edge ? edge.height : 0));
    const e = edge.getContext('2d'),
      dx = -side * u,
      dy = (M.gone ? 0.35 : 0.8) * u;
    e.globalCompositeOperation = 'copy';
    e.drawImage(base, dx * 2.8, dy * 2.8);
    e.globalCompositeOperation = 'destination-in';
    e.drawImage(base, 0, 0);
    e.globalCompositeOperation = 'destination-out';
    e.drawImage(base, dx * 6.6, dy * 6.6);
    e.globalCompositeOperation = 'source-in';
    e.fillStyle = M.rim;
    e.fillRect(0, 0, edge.width, edge.height);
    c.globalAlpha = Z.rim;
    c.drawImage(edge, 0, 0, w, h, 0, 0, w, h);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(base, 0, 0);
    c.globalCompositeOperation = 'source-over';
    // at night there is a little light around the eyes
    if (eye && M.night > 0.05)
      for (const d of [-1, 1]) {
        const x = (110 + d * eye.x) * u,
          y = (125 + eye.y) * u,
          r = eye.r * 1.9 * u;
        g = c.createRadialGradient(x, y, eye.r * 0.8 * u, x, y, r);
        g.addColorStop(0, alpha(mix(eye.iris, '#ffd98a', 0.6), 0.22 * M.night));
        g.addColorStop(1, alpha(mix(eye.iris, '#ffd98a', 0.6), 0));
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
    return s.cv;
  }
  // For things painted afresh each time, such as a tower of hats: the air, and nothing cleverer.
  function wash(c, w, h, z) {
    if (!zones || !z) return;
    const a = hexToRgb(zones[z].air),
      m = 1 - Math.min(...a) / 255;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = alpha(M.water[2], m * 0.5);
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  }
  Object.assign(M, { set, zone, look, lit, wash, col, stamp: () => now });
  TE.light = M;
})(typeof window !== 'undefined' ? window : globalThis);
