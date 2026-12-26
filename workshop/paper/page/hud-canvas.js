/* Toadal Eclipse: what stands on the water and is painted, not laid by the page: speech bubbles, and the rest of the ladder up to the Moon. Cut from paper, without a single picture to load.
   Goes in after js/scene.js as js/hud-canvas.js. Who calls it: js/scene.js bubble() and js/chase.js tie() (page/hud.patch). */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    CREAM = '#efdfae',
    EDGE = '#f8f0d9',
    INK = '#14313a',
    SOFT = '#3d5a5c',
    DARK = '#17383f',
    RIM = '#4d7d7c',
    SHADE = 'rgba(6,18,24,.45)';
  // Four ways of cutting the same bubble: how far each corner is out of place, and where along the upper and the lower edge the scissors changed their mind. In parts of the height of a letter.
  const CUTS = [
    [0.1, 0.12, 0.02, 0, 0.12, 0.04, 0.4],
    [0, 0.02, 0.12, 0.1, 0.02, 0.1, 0.64],
    [0.14, 0, 0.06, 0.14, 0.06, 0.02, 0.3],
    [0.04, 0.14, 0.1, 0.02, 0.1, 0.12, 0.56]
  ];
  const which = text => [...text].reduce((a, l) => (a * 7 + l.charCodeAt(0)) % 1009, 3) % CUTS.length;
  function trace(c, p, dx, dy) {
    c.beginPath();
    p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + dx, y + dy));
    c.closePath();
  }
  // (0, 0) is the middle of its lower edge. w, h: how large it is. z: how tall a letter is. tail: how far from the middle the tail begins; it leans towards the side it is on, and in the middle to the left.
  function shape(w, h, z, tail, n) {
    const [a, b, d, e, f, g, m] = CUTS[n],
      l = -w / 2,
      r = w / 2,
      to = tail > 0 ? 0.34 : -0.34;
    return [
      [l + a * z, -h + b * z],
      [l + w * m, -h],
      [r - d * z, -h + e * z],
      [r, -h * 0.42],
      [r - f * z, -g * z],
      [tail + z * 0.42, 0],
      [tail + to * z, z * 0.62], // the tail is one piece with the rest of it
      [tail - z * 0.42, -0.04 * z],
      [l + e * z, -f * z],
      [l, -h * 0.56]
    ];
  }
  function bubble(c, { w, h, z, tail = 0, text, name }) {
    const p = shape(w, h, z, tail, which(text));
    c.fillStyle = SHADE;
    trace(c, p, -0.11 * z, 0.16 * z);
    c.fill();
    c.fillStyle = EDGE;
    trace(c, p, 0.7, -0.7);
    c.fill();
    c.fillStyle = CREAM;
    trace(c, p, 0, 0);
    c.fill();
    c.textAlign = 'center';
    if (name) {
      c.font = `600 ${Math.max(11, z * 0.74)}px "Baloo 2",sans-serif`;
      c.fillStyle = SOFT;
      c.fillText(name, 0, -h + z * 0.98);
    }
    c.font = `700 ${z}px "Baloo 2",sans-serif`;
    c.fillStyle = INK;
    c.fillText(text, 0, -z * 0.55);
  }
  // The strip with the holes, from the top of the one beside the pond (css .rope) to the rim of the Moon: x0, y0 to x1, y1 by way of cx, cy. Three across, six apart. It is painted once and kept.
  function rope(c, x0, y0, cx, cy, x1, y1) {
    const at = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1],
      N = 200,
      p = [];
    let far = 0,
      was = at(0);
    for (let i = 0; i <= N; i++) {
      const q = at(i / N);
      far += Math.hypot(q[0] - was[0], q[1] - was[1]);
      was = q;
      p.push([...q, far]);
    }
    const a = [],
      b = [];
    for (let i = 0; i <= N; i += 6) {
      const q = p[i],
        o = p[Math.min(N, i + 3)],
        u = p[Math.max(0, i - 3)],
        l = Math.hypot(o[0] - u[0], o[1] - u[1]) || 1,
        n = [-(o[1] - u[1]) / l, (o[0] - u[0]) / l],
        k = 3.9 + Math.sin(i * 0.9) * 0.35; // nobody cuts that quite straight
      a.push([q[0] + n[0] * k, q[1] + n[1] * k]);
      b.unshift([q[0] - n[0] * k, q[1] - n[1] * k]);
    }
    const s = a.concat(b);
    c.fillStyle = 'rgba(6,18,24,.4)';
    trace(c, s, -1.6, 2);
    c.fill();
    c.fillStyle = RIM;
    trace(c, s, 0.5, -0.6);
    c.fill();
    c.fillStyle = DARK;
    trace(c, s, 0, 0);
    c.fill();
    c.fillStyle = CREAM;
    let next = 3;
    for (const q of p)
      if (q[2] >= next && far - q[2] > 2.4) {
        next += 6;
        c.beginPath();
        c.arc(q[0], q[1], 1.5, 0, 7);
        c.fill();
      }
  }
  TE.hudpaper = { bubble, rope };
})(typeof window !== 'undefined' ? window : globalThis);
