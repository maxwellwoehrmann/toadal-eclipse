/* Toadal Eclipse: three more places. The storm drain, the seventh hole and the desert.
   Each one is a set of hooks for TE.backdrop.ART; the comment above ART in backdrop.js says what the hooks are.
   Light comes from the upper right, where the Moon is. Nothing tall stands under it, and nothing stands at x .885,
   on the far bank, because somebody golden is going to sit there one day. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, oval, line, mix, alpha, seeded, TAU } = TE.draw;
  const { ART, blade, cattail, stem, trees, ridge, touched } = TE.backdrop;
  const INK = '#1d2630',
    PI = Math.PI,
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* ---------- small helpers ---------- */
  const curve = (c, pts, col) => {
    c.beginPath();
    smooth(c, pts);
    c.fillStyle = col;
    c.fill();
  };
  const poly = (c, pts, col) => {
    c.beginPath();
    for (const p of pts) c.lineTo(p[0], p[1]);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  const dot = (c, x, y, rx, ry, col, rot) => {
    oval(c, x, y, rx, ry, rot);
    c.fillStyle = col;
    c.fill();
  };
  const edge = (c, w, col = INK) => {
    c.lineWidth = w;
    c.lineJoin = 'round';
    c.strokeStyle = col;
    c.stroke();
  };
  const inside = (c, fn) => {
    c.save();
    c.clip();
    fn();
    c.restore();
  }; // what was just filled, and nothing outside it
  // Draw in a little space of its own: (0,0) goes to x, y and one unit is s pixels.
  const put = (c, x, y, s, rot, fn) => {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(s, s);
    fn(c);
    c.restore();
  };
  // A thing's own colour, at this hour.
  const lit = (col, L, k = 0.5) => mix(col, L.frame, L.night * k + L.dusk * k * 0.3);

  // Still water, with everything painted above it so far lying in it upside down.
  function calm(c, w, h, hz, L, clear) {
    let g = c.createLinearGradient(0, hz, 0, h);
    g.addColorStop(0, L.water[0]);
    g.addColorStop(0.16, mix(L.water[0], L.water[1], 0.55));
    g.addColorStop(0.46, L.water[1]);
    g.addColorStop(1, L.water[2]);
    c.fillStyle = g;
    c.fillRect(0, hz, w, h - hz);
    c.save();
    c.beginPath();
    c.rect(0, hz, w, h - hz);
    c.clip();
    c.translate(0, hz * 2);
    c.scale(1, -1);
    c.globalAlpha = clear;
    c.drawImage(c.canvas, 0, 0, c.canvas.width, (hz * c.canvas.width) / w, 0, 0, w, hz);
    c.restore();
    g = c.createLinearGradient(0, hz, 0, hz + (h - hz) * 0.7);
    g.addColorStop(0, alpha(L.water[1], 0));
    g.addColorStop(1, alpha(L.water[1], 0.85));
    c.fillStyle = g;
    c.fillRect(0, hz, w, h - hz);
    const u = Math.min(w, h * 1.15),
      r = seeded(13);
    for (let i = 0; i < 42; i++) {
      const k = Math.pow(r(), 1.5);
      dot(
        c,
        r() * w,
        hz + 3 + k * (h - hz),
        u * (0.03 + k * 0.2) * (0.4 + r()),
        0.5 + k * 1.8,
        i % 3 ? alpha(L.water[0], 0.16) : alpha(L.water[2], 0.2)
      );
    }
  }

  /* ---------- the storm drain: a circle of sky, and the water makes it whole ---------- */
  const AMBER = '#ffb851',
    LAMPS = [0.21, 0.335, 0.46, 0.585, 0.71, 0.9],
    moonAt = () => (TE.scene ? TE.scene.moon.x : 0.79); // on a phone it is further to the left
  // The end of the tunnel stands half in the water, and is always big enough to hold the Moon.
  function mouth(w, h, hz, u) {
    const x = w * 0.54,
      y = h * clamp(0.115 + (0.1 * u) / h, 0.17, 0.2);
    return [x, Math.hypot(w * moonAt() - x, hz - y) + u * 0.135];
  }

  // Blocks of different heights, shoulder to shoulder, lower where the Moon is.
  function town(c, w, hz, u, seed, tall, gap, col, side, glass) {
    const r = seeded(seed),
      s = u * 0.0125;
    for (let x = -u * 0.05; x < w;) {
      const b = u * (0.04 + r() * 0.05),
        p = (x + b / 2) / w,
        hh = u * tall * (0.45 + r() * 0.55) * (1 - 0.5 * Math.exp(-Math.pow((p - moonAt()) / 0.12, 2))),
        y = hz - hh,
        top = r();
      c.fillStyle = col;
      c.fillRect(x, y, b, hh + 2);
      if (top < 0.22) {
        c.beginPath();
        c.ellipse(x + b / 2, y + 1, b / 2, b * 0.34, 0, PI, TAU);
        c.fill();
      } else if (top < 0.5) c.fillRect(x + b * 0.16, y - b * 0.2, b * 0.4, b * 0.24);
      else if (top < 0.62) c.fillRect(x + b * 0.5, y - b * 0.7, Math.max(1, b * 0.06), b * 0.8);
      c.fillStyle = side;
      c.fillRect(x + b * 0.8, y, b * 0.2, hh + 2);
      if (glass) {
        c.fillStyle = glass;
        for (let j = 0; j < hh / s / 1.5 - 1; j++)
          for (let i = 0; i < Math.floor((b * 0.76) / s); i++)
            if (r() < 0.2) c.fillRect(x + b * 0.06 + i * s, y + s * (0.6 + j * 1.5), s * 0.5, s * 0.72);
      }
      x += b * (1 + r() * gap);
    }
  }

  // The brick barrel we are sitting in. It goes over the stars and clouds every frame, so it is kept as a picture.
  // The last two sizes are kept, in case a small one is on show somewhere at the same time.
  const barrels = TE.lost.keep([]);
  function barrel(w, h, hz, u, L, k) {
    const size = [w, h, hz, k].join(),
      light = [L.near, L.frame, L.glow].join();
    let b = barrels.find(q => q.size === size);
    if (!b) {
      b = barrels.length > 1 ? barrels.shift() : { cv: document.createElement('canvas') };
      b.size = size;
      b.light = '';
      barrels.push(b);
    }
    if (b.light === light) return b.cv;
    b.light = light;
    b.cv.width = Math.ceil(w * k);
    b.cv.height = Math.ceil(hz * k);
    const c = b.cv.getContext('2d'),
      [mx, R] = mouth(w, h, hz, u),
      r = seeded(23),
      brick = n => mix('#a8604c', L.frame, n),
      stone = mix('#8d8a9a', L.frame, 0.5),
      seam = alpha(L.frame, 0.5);
    const at = (a, q) => [mx + Math.cos(a) * R * q, hz + Math.sin(a) * R * q],
      rings = [1.055, 1.17, 1.32, 1.52, 1.79, 2.15, 2.6],
      N = 34;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = brick(0.92);
    c.fillRect(0, 0, w, hz + 2);
    for (const q of [
      [1.68, 0.1, 0.84],
      [1.36, 0.07, 0.74],
      [1.13, 0.035, 0.6]
    ])
      dot(c, mx - R * q[1], hz, R * q[0], R * q[0], brick(q[2])); // light comes in from the right, so the left side gets more of it
    c.strokeStyle = seam;
    rings.forEach((q, i) => {
      c.beginPath();
      c.arc(mx, hz, R * q, PI, TAU);
      c.lineWidth = u * 0.0042;
      c.stroke();
      const out = rings[i + 1];
      if (!out) return;
      for (let j = 0; j < N; j++) {
        const a = PI + ((j + ((i + 1) % 2) * 0.5) / N) * PI,
          z = a + PI / N,
          odd = r(),
          pale = r() > 0.5;
        c.beginPath();
        c.moveTo(...at(a, q));
        c.lineTo(...at(a, out));
        c.lineWidth = u * 0.0034;
        c.stroke();
        if (odd < 0.16) {
          c.beginPath();
          c.arc(mx, hz, R * q, a, z);
          c.arc(mx, hz, R * out, z, a, true);
          c.closePath();
          c.fillStyle = pale ? alpha('#d98a68', 0.12) : alpha(L.frame, 0.22);
          c.fill();
        }
      }
    });
    dot(c, mx, hz, R * 1.056, R * 1.056, mix(stone, L.near, 0.3));
    dot(c, mx - u * 0.0095, hz + u * 0.004, R, R, mix(stone, L.glow, 0.55)); // a course of stone, with the light on one side of it
    c.globalCompositeOperation = 'destination-out';
    dot(c, mx, hz, R, R, '#000');
    c.globalCompositeOperation = 'source-over';
    // the way out, for anybody with hands
    const x = w * 0.055,
      z = u * 0.036,
      dark = alpha(L.frame, 0.7),
      iron = mix('#8f97a8', L.frame, 0.45),
      shine = mix('#c9c6c4', L.frame, 0.3),
      bar = (a, q, dx, dy, wd) => {
        line(
          c,
          [
            [a[0] - dx, a[1] + dy],
            [q[0] - dx, q[1] + dy]
          ],
          u * wd * 1.3,
          dark
        );
        line(c, [a, q], u * wd, iron);
      };
    for (let y = hz - u * 0.02; y > 0; y -= u * 0.052) {
      bar([x - z, y], [x + z, y], 0, u * 0.006, 0.009);
      line(
        c,
        [
          [x + z * 0.1, y - u * 0.002],
          [x + z * 0.8, y - u * 0.002]
        ],
        u * 0.0035,
        shine
      );
    }
    for (const d of [-1, 1]) {
      const q = x + d * z;
      bar([q, -9], [q, hz + 9], u * 0.006, 0, 0.012);
      line(
        c,
        [
          [q + u * 0.003, -9],
          [q + u * 0.003, hz + 9]
        ],
        u * 0.0035,
        shine
      );
    }
    return b.cv;
  }

  // A shopping trolley, about 100 across, standing on y = 0. It is not going to be standing for long.
  function trolley(c, steel, dark) {
    const A = [-40, -80],
      B = [52, -64],
      C = [40, -30],
      D = [-28, -34],
      on = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t],
      bar = (pts, w, col = steel) => {
        line(c, pts, w + 4, dark);
        line(c, pts, w, col);
      };
    bar(
      [
        [-34, -4],
        [44, 0]
      ],
      4
    );
    bar([D, [-34, -4]], 4);
    bar([D, [44, 0]], 3);
    poly(c, [A, B, C, D], alpha(dark, 0.6));
    for (const t of [0.2, 0.4, 0.6, 0.8]) line(c, [on(A, B, t), on(D, C, t)], 2.4, steel);
    for (const t of [0.34, 0.67]) line(c, [on(A, D, t), on(B, C, t)], 2.4, steel);
    poly(c, [A, B, C, D], 'rgba(0,0,0,0)');
    edge(c, 8, dark);
    edge(c, 4, steel);
    bar([A, [-56, -90]], 4);
    bar(
      [
        [-60, -96],
        [-52, -84]
      ],
      7,
      '#d9a441'
    );
    for (const p of [
      [-34, 6],
      [44, 10]
    ]) {
      dot(c, p[0], p[1], 10, 10, dark);
      dot(c, p[0], p[1], 4, 4, steel);
    }
  }
  function duck(c) {
    curve(
      c,
      [
        [-19, -9],
        [-13, -4],
        [-3, -6],
        [6, -4],
        [15, -3],
        [18, 4],
        [12, 12],
        [-2, 14],
        [-14, 11],
        [-19, 1]
      ],
      '#ffd23f'
    );
    edge(c, 2.4);
    inside(c, () => dot(c, -9, 14, 20, 8, '#eda62a'));
    dot(c, 8, -13, 10, 9.4, '#ffd23f');
    edge(c, 2.4);
    dot(c, 5, -4, 9, 5, '#ffd23f');
    dot(c, 11, -17, 4, 2.4, '#fff1a8', 0.5);
    curve(
      c,
      [
        [15, -14],
        [24, -14],
        [25, -11],
        [16, -8]
      ],
      '#f0783a'
    );
    edge(c, 2);
    dot(c, 11, -13.5, 1.9, 2.2, INK);
    line(
      c,
      [
        [-10, 2],
        [-3, 6],
        [5, 3]
      ],
      2.2,
      '#cf8a1c'
    );
  }

  // What there is to sit on down here. The hero gets the pizza.
  function rubble(c, x, y, r, seed) {
    const q = seeded(seed * 97 + 5),
      top = [];
    for (let i = 0; i < 9; i++) {
      const a = ((i + q() * 0.5) / 9) * TAU,
        k = 0.84 + q() * 0.16;
      top.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * 0.33 * k - r * 0.03]);
    }
    const d = q() > 0.5 ? 1 : -1;
    for (const p of [
      [0, 0.1],
      [0.09, 0.02]
    ])
      line(
        c,
        [
          [x + d * r * 0.7, y - r * p[0]],
          [x + d * r * (1 + p[1]), y - r * (0.05 + p[0])],
          [x + d * r * (1.1 + p[1]), y - r * (0.2 + p[0])]
        ],
        r * 0.045,
        '#a5623c'
      );
    for (const k of [0.13, 0.07])
      poly(
        c,
        top.map(p => [p[0], p[1] + r * k]),
        '#4e566b'
      );
    poly(c, top, '#858da0');
    inside(c, () =>
      poly(
        c,
        [
          [-0.1, -0.5],
          [0.5, 0.02],
          [0.3, 0.5],
          [1.2, 0.4],
          [1.2, -0.5]
        ].map(p => [x + p[0] * r, y + p[1] * r]),
        '#a3abba'
      )
    );
    line(
      c,
      [
        [x - r * 0.8, y - r * 0.06],
        [x - r * 0.62, y + r * 0.06],
        [x - r * 0.5, y + r * 0.2]
      ],
      r * 0.024,
      '#5b6378'
    );
  }
  function lid(c, x, y, r, seed) {
    const [dark, mid, pale, shine] =
        Math.abs(seed * 3.1) % 2 < 1 ? ['#2f5a72', '#5b90a8', '#6fa3ba', '#b4dae6'] : ['#7d3636', '#b45a4e', '#c8705f', '#f0b09c'],
      disc = (dx, dy, k, ky, col) => dot(c, x + r * dx, y + r * dy, r * k, r * ky, col);
    for (let i = 0; i < 4; i++) {
      const a = seed * 9 + (i * TAU) / 4;
      disc(Math.cos(a) * 0.98, 0.04 + Math.sin(a) * 0.34, 0.1, 0.05, dark);
    }
    c.beginPath();
    c.ellipse(x, y + r * 0.085, r * 0.97, r * 0.335, 0, 0, PI);
    c.ellipse(x, y, r * 0.97, r * 0.335, 0, PI, TAU);
    c.closePath();
    c.fillStyle = dark;
    c.fill();
    c.beginPath();
    for (let a = 0.3; a < 2.9; a += 0.17) {
      const X = x + Math.cos(a) * r * 0.97,
        Y = y + Math.sin(a) * r * 0.335;
      c.moveTo(X, Y);
      c.lineTo(X, Y + r * 0.08);
    }
    c.lineWidth = r * 0.026;
    c.strokeStyle = mid;
    c.stroke();
    disc(0, 0, 0.97, 0.335, pale);
    disc(0.015, 0.012, 0.86, 0.28, dark);
    disc(0.025, 0.034, 0.81, 0.25, mid);
    disc(0.02, 0.03, 0.52, 0.155, alpha(dark, 0.35));
    disc(0.025, 0.038, 0.5, 0.143, mid);
    c.beginPath();
    c.ellipse(x, y, r * 0.915, r * 0.308, 0, -1.2, 0.5);
    c.lineWidth = r * 0.034;
    c.lineCap = 'round';
    c.strokeStyle = shine;
    c.stroke();
    curve(
      c,
      [
        [-0.78, 0.02],
        [-0.7, -0.08],
        [-0.57, -0.06],
        [-0.55, 0.04],
        [-0.44, 0.11],
        [-0.47, 0.18],
        [-0.6, 0.15],
        [-0.71, 0.11]
      ].map(p => [x + p[0] * r, y + p[1] * r]),
      '#ece4d2'
    );
    disc(-0.35, 0.19, 0.045, 0.018, '#ece4d2');
  }
  function pizza(c, x, y, r) {
    const box = (pts, col) =>
        poly(
          c,
          pts.map(p => [x + p[0] * r, y + p[1] * r]),
          col
        ),
      disc = (dx, dy, k, ky, col) => dot(c, x + r * dx, y + r * dy, r * k, r * ky, col);
    box(
      [
        [-0.99, 0.2],
        [0.99, 0.2],
        [0.97, 0.36],
        [-0.97, 0.36]
      ],
      '#f2e3c4'
    );
    inside(c, () => {
      c.fillStyle = '#cf4a3e';
      for (let i = -10; i < 10; i++) c.fillRect(x + i * 0.1 * r, y + (i % 2 ? 0.2 : 0.28) * r, r * 0.1, r * 0.08);
      box(
        [
          [-1, 0.18],
          [-0.42, 0.18],
          [-0.52, 0.4],
          [-1, 0.4]
        ],
        'rgba(40,20,40,.18)'
      );
    });
    box(
      [
        [-0.8, -0.32],
        [0.8, -0.32],
        [0.99, 0.2],
        [-0.99, 0.2]
      ],
      '#a87a4a'
    );
    box(
      [
        [-0.76, -0.285],
        [0.76, -0.285],
        [0.92, 0.165],
        [-0.92, 0.165]
      ],
      '#dcba84'
    );
    box(
      [
        [-0.76, -0.285],
        [-0.64, -0.285],
        [-0.74, 0.165],
        [-0.92, 0.165]
      ],
      '#c9a26c'
    );
    disc(0, -0.055, 0.8, 0.2, '#a85f22');
    disc(0.008, -0.066, 0.785, 0.19, '#dd9440');
    disc(0.01, -0.062, 0.7, 0.16, '#ffcb52');
    c.beginPath();
    for (const a of [-2.75, -2.2, -0.95, -0.4, 0.3, 0.95, 1.57, 2.2, 2.85]) {
      c.moveTo(x + r * 0.01, y - r * 0.062);
      c.lineTo(x + r * (0.01 + Math.cos(a) * 0.7), y + r * (-0.062 + Math.sin(a) * 0.16));
    }
    c.lineWidth = r * 0.012;
    c.strokeStyle = '#d98f2e';
    c.stroke();
    for (const p of [
      [-0.55, -0.085],
      [0.56, -0.1],
      [-0.42, -0.15],
      [0.41, -0.155],
      [0.1, 0.055],
      [-0.2, 0.05],
      [0.62, -0.02]
    ]) {
      disc(p[0], p[1] + 0.008, 0.074, 0.03, '#8f2a22');
      disc(p[0], p[1], 0.07, 0.026, '#d2452f');
    }
  }

  // Half a trolley: the half above the water, or the other one upside down.
  function half(c, w, h, hz, u, L, up) {
    const y = hz + u * 0.062;
    c.save();
    c.beginPath();
    c.rect(0, up ? 0 : y, w, up ? y : h);
    c.clip();
    if (!up) {
      c.globalAlpha = 0.22;
      c.translate(0, y * 2);
      c.scale(1, -1);
    }
    put(c, w * 0.2, y, u * 0.0021, 0.6, c => trolley(c, mix('#c3ccd8', L.frame, 0.25 + L.night * 0.25), L.frame));
    c.restore();
  }
  ART.drain = {
    light: {
      dawn: {
        sky: ['#1f3157', '#56648a', '#e7a98a'],
        far: '#8a7b92',
        mid: '#4a5176',
        near: '#2a3152',
        water: ['#d79c86', '#41507a', '#111a38'],
        frame: '#0b1024',
        glow: '#f7cfae',
        shade: 0.2
      },
      noon: {
        sky: ['#0f2350', '#2f5288', '#9aa6b4'],
        far: '#6580a2',
        mid: '#33496f',
        near: '#1c2b4c',
        water: ['#93a3b5', '#284673', '#0c1836'],
        frame: '#080e22',
        glow: '#dfe9f2',
        shade: 0.22
      },
      dusk: {
        sky: ['#151a42', '#54406f', '#f09a5c'],
        far: '#9a6470',
        mid: '#46405f',
        near: '#262547',
        water: ['#e79a62', '#423a66', '#101433'],
        frame: '#0a0c20',
        glow: '#ffc98a',
        shade: 0.22
      },
      night: {
        sky: ['#060b20', '#14264e', '#6d5d78'],
        far: '#3c4a70',
        mid: '#1f2c50',
        near: '#131b38',
        water: ['#7a6c84', '#172a50', '#050b1f'],
        frame: '#050818',
        glow: '#f6e6c0',
        shade: 0.26
      }
    },
    far(c, w, hz, u, L) {
      town(c, w, hz, u, 11, 0.2, 0.1, mix(L.far, L.sky[2], 0.5), mix(L.far, L.sky[2], 0.7));
      town(c, w, hz, u, 5, 0.25, 0.7, mix(L.mid, L.far, 0.25), mix(L.mid, L.far, 0.5), mix(AMBER, L.mid, 0.3));
      trees(c, w, hz - u * 0.01, u * 0.07, 6, L.near, mix(L.near, L.mid, 0.6), Math.round((w / u) * 11.3));
      c.fillStyle = L.near;
      c.fillRect(0, hz - u * 0.02, w, u * 0.03);
      for (const p of LAMPS) {
        const x = p * w,
          X = x + u * 0.022,
          y = hz - u * 0.1;
        line(
          c,
          [
            [x, hz],
            [x, y + u * 0.02],
            [x + u * 0.006, y],
            [x + u * 0.02, y - u * 0.004]
          ],
          Math.max(1.2, u * 0.005),
          L.near
        );
        const g = c.createRadialGradient(X, y, 0, X, y, u * 0.07);
        g.addColorStop(0, alpha(AMBER, 0.75));
        g.addColorStop(0.2, alpha(AMBER, 0.3));
        g.addColorStop(1, alpha(AMBER, 0));
        c.fillStyle = g;
        c.fillRect(X - u * 0.08, y - u * 0.08, u * 0.16, u * 0.16);
        dot(c, X, y, u * 0.009, u * 0.005, '#ffe9b0');
      }
    },
    water(c, w, h, hz, u, L) {
      calm(c, w, h, hz, L, 0.62);
      const r = seeded(8),
        k = c.canvas.width / w,
        art = barrel(w, h, hz, u, L, k),
        H = art.height,
        y0 = Math.round(hz * k),
        n = Math.max(1, Math.round(k));
      for (const p of LAMPS)
        for (let i = 0; i < 9; i++)
          dot(
            c,
            p * w + u * 0.022 + (r() - 0.5) * u * 0.012,
            hz + u * (0.012 + i * 0.017),
            u * (0.012 + r() * 0.012),
            0.7 + i * 0.16,
            alpha(AMBER, 0.5 - i * 0.05)
          );
      // the barrel in the water, one thin strip at a time, wobbling more the nearer it gets
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      for (let y = 0; y < h * k - y0 && y < H - n; y += n) {
        const p = y / H;
        c.globalAlpha = 0.86 - 0.3 * p;
        c.drawImage(art, 0, H - y - n, art.width, n, Math.sin(Math.sqrt(y / k / u) * 74) * p * u * k * 0.012, y0 + y, art.width, n);
      }
      c.restore();
      c.drawImage(art, 0, 0, w, H / k);
      // the trolley, and the trolley again underneath
      const x = w * 0.2,
        y = hz + u * 0.062;
      half(c, w, h, hz, u, L, 0);
      half(c, w, h, hz, u, L, 1);
      for (const q of [
        [-0.02, 0.004, 0.05],
        [0.08, -0.001, 0.06],
        [0.03, 0.011, 0.1]
      ])
        dot(c, x + q[0] * u, y + q[1] * u, q[2] * u, u * 0.0028, alpha(L.water[0], 0.5));
    },
    // The half of the trolley that is out of the water, so it can keep still.
    stands: (c, w, h, hz, u, L) => half(c, w, h, hz, u, L, 1),
    extra(c, w, h, hz, u, L, t) {
      const k = c.canvas.width / w,
        art = barrel(w, h, hz, u, L, k);
      c.drawImage(art, 0, 0, w, art.height / k);
      // it drips
      const n = Math.floor(t / 3.4),
        a = t - n * 3.4,
        q = seeded(n * 71 + 9),
        dx = w * (0.16 + q() * 0.7),
        dy = hz + (h - hz) * (0.12 + q() * 0.8),
        f = a * a * 4,
        z = (a - 0.5) / 1.2;
      if (z < 0)
        line(
          c,
          [
            [dx, dy * f - u * 0.02],
            [dx, dy * f]
          ],
          u * 0.0045,
          alpha(L.glow, 0.7)
        );
      else if (z < 1) {
        oval(c, dx, dy, u * (0.008 + z * 0.05), u * (0.003 + z * 0.016));
        edge(c, u * 0.003, alpha(L.glow, 0.5 * (1 - z)));
      }
    },
    // the duck goes from one side to the other, all night, and has seen nothing
    swim(c, w, h, hz, u, L, t) {
      const p = t * 0.021 + 0.75,
        turn = clamp(Math.cos(p) * 30, -1, 1) || 0.01,
        x = w * (0.5 + Math.sin(p) * 0.36),
        y = hz + u * 0.036 + Math.sin(t * 1.4) * u * 0.002;
      dot(c, x, y + u * 0.014, u * 0.036, u * 0.004, alpha(L.water[2], 0.6));
      c.save();
      c.beginPath();
      c.rect(x - u * 0.1, y - u * 0.1, u * 0.2, u * 0.114);
      c.clip();
      c.translate(x, y);
      c.translate(0, u * 0.02);
      c.scale(turn * u * 0.0014 * (1 + (touched.duck || 0) * 0.7), u * 0.0014 * (1 - (touched.duck || 0)));
      c.translate(0, -14.3);
      c.rotate(Math.sin(t * 1.1) * 0.07);
      duck(c);
      c.restore();
      dot(c, x + u * 0.004, y + u * 0.0145, u * 0.028, u * 0.0022, alpha(L.water[0], 0.7));
    },
    front(c, w, h, u, L, t) {
      const f = L.frame,
        f2 = mix(f, L.near, 0.6),
        r = seeded(12),
        U = u;
      u = U * TE.paperPond.short(U * 0.07, h, U * 0.42, 0, U * 0.12, 'thing');
      // somebody's bicycle
      const x = u * 0.085,
        y = h - u * 0.1,
        R = u * 0.165,
        tube = (pts, wd) =>
          line(
            c,
            pts.map(p => [x + p[0] * u, y + p[1] * u]),
            u * wd,
            f
          );
      tube(
        [
          [0, 0],
          [-0.05, -0.27],
          [-0.055, -0.33]
        ],
        0.017
      );
      tube(
        [
          [-0.12, -0.33],
          [-0.05, -0.34],
          [0.01, -0.35],
          [0.035, -0.32],
          [0.01, -0.3]
        ],
        0.015
      );
      tube(
        [
          [-0.047, -0.25],
          [-0.2, -0.22]
        ],
        0.018
      );
      const wheel = stem(x, y, R, 0, 0, 0, 'wheel'),
        spun = t * 0.04 + (wheel.spun || 0) + (touched.wheel || 0);
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * PI + spun,
          X = Math.cos(a) * R,
          Y = Math.sin(a) * R;
        c.moveTo(x + X, y + Y);
        c.lineTo(x - X, y - Y);
      }
      edge(c, u * 0.0032, f);
      const ref = spun - 0.9; // the reflector, for safety
      dot(c, x + Math.cos(ref) * R * 0.68, y + Math.sin(ref) * R * 0.68, u * 0.016, u * 0.0085, mix('#ffab3d', f, 0.35), ref);
      oval(c, x, y, R, R);
      edge(c, u * 0.021, f);
      c.beginPath();
      c.arc(x, y, R + u * 0.003, -1.5, 0.2);
      edge(c, u * 0.006, f2);
      dot(c, x, y, u * 0.018, u * 0.018, f);
      dot(c, x + u * 0.003, y - u * 0.003, u * 0.008, u * 0.008, f2);
      u = U * TE.paperPond.short(w - U * 0.05, h, U * 0.34, -U * 0.07, U * 0.07, 'thing');
      // a traffic cone, on holiday
      const { push } = stem(w - u * 0.05, h + u * 0.015, u * 0.34, 0, -0.2, u * 0.06, 'rubber');
      put(c, w - u * 0.05, h + u * 0.015, u * 0.0034, -0.2 + push / (u * 0.34), c => {
        const col = mix('#e8702c', f, 0.5),
          pale = mix('#f3e6cf', f, 0.5),
          band = (a, b) =>
            poly(
              c,
              [
                [-40, a],
                [40, a],
                [40, b],
                [-40, b]
              ],
              pale
            );
        poly(
          c,
          [
            [-9, -100],
            [9, -100],
            [33, 0],
            [-33, 0]
          ],
          col
        );
        inside(c, () => {
          band(-36, -14);
          band(-74, -56);
          poly(
            c,
            [
              [-9, -100],
              [-1, -100],
              [-9, 0],
              [-40, 0]
            ],
            alpha(f, 0.4)
          );
        });
        dot(c, 0, -100, 9, 2.6, mix(col, f, 0.4));
      });
      u = U;
      for (const side of [0, 1])
        for (let i = 0; i < 6; i++) {
          const d = side ? -1 : 1;
          blade(
            c,
            ...TE.paperPond.fit(
              (side ? w : 0) + d * (r() * u * 0.2 - u * 0.02),
              h + 6,
              u * (0.1 + r() * 0.16),
              d * u * (r() - 0.3) * 0.1,
              Math.sin(t * 0.8 + i + side * 4) * u * 0.005,
              u * 0.016
            ),
            i % 3 ? f : f2
          );
        }
    },
    pad(c, x, y, r, o = {}) {
      const n = o.notch === undefined ? -0.5 : o.notch,
        k = Math.floor(Math.abs(n) * 7.3) % 5;
      dot(c, x, y + r * 0.07, r * 1.05, r * 0.37, 'rgba(2,14,30,.36)');
      if (n === -0.5) pizza(c, x, y, r);
      else if (k % 2) lid(c, x, y, r, n);
      else rubble(c, x, y, r, n);
    }
  };

  /* ---------- the seventh hole: everything is mown ---------- */
  // Hills, as the line of the brow: x in shares of w, height in shares of u.
  const HILL = [
      [-0.2, 0.1],
      [0, 0.125],
      [0.1, 0.145],
      [0.2, 0.152],
      [0.3, 0.145],
      [0.46, 0.1],
      [0.62, 0.07],
      [0.8, 0.075],
      [1, 0.1],
      [1.2, 0.11]
    ],
    MOUND = [
      [-0.2, 0.06],
      [0, 0.055],
      [0.15, 0.035],
      [0.3, 0.012],
      [0.4, 0.008],
      [0.48, 0.04],
      [0.58, 0.07],
      [0.72, 0.076],
      [0.86, 0.056],
      [1, 0.034],
      [1.2, 0.02]
    ],
    HOLE = 0.56;
  const brow = (hill, p) => {
    const i = hill.findIndex(q => q[0] >= p),
      a = hill[i - 1],
      b = hill[i];
    return a[1] + ((b[1] - a[1]) * (p - a[0])) / (b[0] - a[0]);
  };
  // Two greens in stripes that run away to one point.
  function lawn(c, w, hz, u, hill, a, b, vx, vy, step) {
    c.save();
    c.beginPath();
    smooth(
      c,
      hill.map(p => [p[0] * w, hz - p[1] * u]),
      false
    );
    c.lineTo(w * 1.3, hz + 2);
    c.lineTo(-w * 0.3, hz + 2);
    c.closePath();
    c.fillStyle = a;
    c.fill();
    c.clip();
    c.fillStyle = b;
    c.beginPath();
    const x = vx * w,
      y = hz - vy * u,
      m = y + (hz - y) * 0.6,
      z = step * u;
    for (let i = -40; i < 40; i += 2) {
      c.moveTo(x + i * z * 0.06, y);
      c.quadraticCurveTo(x + i * z * 0.3, m, x + i * z, hz + 2);
      c.lineTo(x + (i + 1) * z, hz + 2);
      c.quadraticCurveTo(x + (i + 1) * z * 0.3, m, x + (i + 1) * z * 0.06, y);
      c.closePath();
    }
    c.fill();
    c.restore();
  }
  // A tree that has been told to be round.
  function lollipop(c, x, y, s, col, light, wood) {
    c.fillStyle = wood;
    c.fillRect(x - s * 0.05, y - s * 0.4, s * 0.1, s * 0.42);
    dot(c, x, y - s * 0.66, s * 0.36, s * 0.36, col);
    inside(c, () => dot(c, x + s * 0.1, y - s * 0.76, s * 0.3, s * 0.3, light));
  }
  function bunker(c, x, y, s, lip, sand) {
    curve(
      c,
      [
        [-0.1, 0],
        [-0.07, -0.014],
        [-0.02, -0.012],
        [0.03, -0.019],
        [0.09, -0.012],
        [0.1, 0.002],
        [0.05, 0.014],
        [-0.01, 0.009],
        [-0.07, 0.013]
      ].map(p => [x + p[0] * s, y + p[1] * s]),
      lip
    );
    inside(c, () =>
      curve(
        c,
        [
          [-0.1, 0.002],
          [-0.07, -0.005],
          [-0.02, -0.003],
          [0.03, -0.01],
          [0.09, -0.003],
          [0.1, 0.012],
          [0.05, 0.024],
          [-0.01, 0.02],
          [-0.07, 0.024]
        ].map(p => [x + p[0] * s, y + p[1] * s]),
        sand
      )
    );
  }
  // The clubhouse, 100 across, standing on y = 0. There is a waiting list.
  function clubhouse(c, w, hz, u, L) {
    const far = (col, k) => mix(lit(col, L), L.far, k),
      wall = far('#fffaf0', 0.15),
      shade = far('#d9d3cc', 0.2),
      roof = far('#b9604c', 0.3),
      dark = far('#8e4a42', 0.3),
      box = (x, y, w, h, col) => {
        c.fillStyle = col;
        c.fillRect(x, y, w, h);
      };
    put(c, w * 0.2, hz - u * 0.146, u * 0.0023, 0, c => {
      box(-50, -21, 100, 23, shade);
      box(-38, -21, 88, 23, wall);
      c.fillStyle = L.dusk > 0.4 || L.night > 0.3 ? '#ffd779' : mix('#5d8fa8', L.far, 0.35);
      for (const x of [-46, -32, -22, 17, 27, 41]) {
        c.beginPath();
        c.roundRect(x, -15, 5.4, 10, [2.7, 2.7, 0, 0]);
        c.fill();
      }
      poly(
        c,
        [
          [-55, -20],
          [55, -20],
          [43, -35],
          [-43, -35]
        ],
        roof
      );
      poly(
        c,
        [
          [-55, -20],
          [-43, -35],
          [-36, -35],
          [-40, -20]
        ],
        dark
      );
      box(31, -42, 6, 9, roof);
      box(-7, -49, 14, 16, shade);
      box(-4, -49, 11, 16, wall);
      c.beginPath();
      c.ellipse(0, -48.5, 8.6, 9, 0, PI, TAU);
      c.fillStyle = roof;
      c.fill();
      line(
        c,
        [
          [0, -57],
          [0, -64]
        ],
        1.4,
        roof
      );
      dot(c, 1, -42, 3.6, 3.6, dark);
      dot(c, 1, -42, 2.6, 2.6, '#fffdf4');
      poly(
        c,
        [
          [-19, -20],
          [19, -20],
          [0, -33]
        ],
        wall
      );
      poly(
        c,
        [
          [-13, -21.5],
          [13, -21.5],
          [0, -30]
        ],
        shade
      );
      box(-14, -20, 28, 22, dark);
      for (const x of [-16.5, -7, 3, 12.5]) box(x, -20, 4, 22, wall);
      box(-19, -21, 38, 3, wall);
    });
  }
  // A golf buggy, side on, 60 across, wheels on y = 0.
  function buggy(c, body, trim, ink) {
    const seat = (x, y, w, h) => {
      c.beginPath();
      c.roundRect(x, y, w, h, 3);
      c.fillStyle = '#e3b27a';
      c.fill();
      edge(c, 2.4, ink);
    };
    for (const p of [
      [
        [-17, -20],
        [-15, -47]
      ],
      [
        [21, -18],
        [19, -47]
      ]
    ]) {
      line(c, p, 4.4, ink);
      line(c, p, 1.8, body);
    }
    for (const p of [
      [29, -40],
      [33, -38],
      [25, -37]
    ]) {
      line(c, [[27, -18], p], 2, ink);
      dot(c, p[0] + 1, p[1] - 1, 3, 2.2, ink);
    }
    poly(
      c,
      [
        [22, -32],
        [33, -30],
        [31, -9],
        [22, -9]
      ],
      '#d9453f'
    );
    edge(c, 2.4, ink);
    line(
      c,
      [
        [-12, -18],
        [-7, -30]
      ],
      2.4,
      ink
    );
    line(
      c,
      [
        [-11, -31],
        [-3, -28.5]
      ],
      3,
      ink
    );
    seat(12, -35, 6, 17);
    seat(-1, -22, 18, 6);
    c.beginPath();
    c.moveTo(-29, -7);
    c.quadraticCurveTo(-31, -19, -20, -23);
    c.lineTo(-15, -11);
    c.lineTo(-4, -11);
    c.lineTo(0, -18);
    c.lineTo(27, -18);
    c.quadraticCurveTo(31, -13, 29, -7);
    c.closePath();
    c.fillStyle = body;
    c.fill();
    edge(c, 2.4, ink);
    line(
      c,
      [
        [2, -13],
        [24, -13]
      ],
      1.8,
      trim
    );
    c.beginPath();
    c.moveTo(-23, -46);
    c.quadraticCurveTo(0, -55, 27, -46);
    c.quadraticCurveTo(28, -43, 25, -43);
    c.lineTo(-22, -43);
    c.quadraticCurveTo(-25, -43, -23, -46);
    c.closePath();
    c.fillStyle = body;
    c.fill();
    edge(c, 2.4, ink);
    for (const x of [-17, 18]) {
      dot(c, x, -6, 7.4, 7.4, ink);
      dot(c, x, -6, 3, 3, body);
    }
  }
  // A golf ball. r is half its width.
  function ball(c, x, y, r, col = '#ffffff', dark = '#b9c8d4') {
    dot(c, x, y, r, r, dark);
    inside(c, () => {
      dot(c, x + r * 0.22, y - r * 0.22, r, r, col);
      c.beginPath();
      for (const p of [
        [-0.35, -0.3],
        [0.1, -0.45],
        [0.5, -0.2],
        [-0.1, 0.02],
        [0.32, 0.25],
        [-0.5, 0.2],
        [-0.05, 0.5]
      ]) {
        const X = x + p[0] * r,
          Y = y + p[1] * r;
        c.moveTo(X + r * 0.11, Y);
        c.arc(X, Y, r * 0.11, 0, TAU);
      }
      c.fillStyle = dark;
      c.fill();
    });
  }

  ART.golf = {
    light: {
      dawn: {
        sky: ['#8fcbe6', '#cfeaea', '#fff3cf'],
        far: '#b5dcc0',
        mid: '#8ccb80',
        near: '#56a35a',
        water: ['#dff0e4', '#6fb9d6', '#2d7aa6'],
        frame: '#1d5a45',
        glow: '#fff6d8',
        shade: 0
      },
      noon: {
        sky: ['#45b0ec', '#97d9f5', '#e4f7f3'],
        far: '#a5dcb4',
        mid: '#79c862',
        near: '#3f9a4b',
        water: ['#c2ecf2', '#3aa0d8', '#12609c'],
        frame: '#10503f',
        glow: '#fffdf0',
        shade: 0
      },
      dusk: {
        sky: ['#5c86cf', '#f4b3b4', '#ffe3a3'],
        far: '#cbc592',
        mid: '#94b45c',
        near: '#4a7f54',
        water: ['#ffd5ae', '#7d8fc0', '#2d4a86'],
        frame: '#173a49',
        glow: '#fff0c4',
        shade: 0.05
      },
      night: {
        sky: ['#0b1c48', '#234682', '#6a9cc0'],
        far: '#4a7c96',
        mid: '#2c6672',
        near: '#174a5a',
        water: ['#86b4d0', '#1f4a86', '#081c48'],
        frame: '#061a38',
        glow: '#f4f8e0',
        shade: 0.28
      }
    },
    far(c, w, hz, u, L) {
      const sand = mix(lit('#fff0c8', L), L.far, 0.12),
        lip = mix(lit('#e2c186', L), L.far, 0.2);
      ridge(c, w, hz - u * 0.05, u * 0.12, 3, mix(L.far, L.sky[2], 0.5), 4, hz + 4);
      for (let x = w * 0.38 + u * 0.05; x < w + u * 0.1; x += u * 0.1)
        lollipop(c, x, hz - u * 0.058, u * 0.1, mix(L.mid, L.far, 0.55), mix(L.far, L.glow, 0.3), mix(L.near, L.far, 0.5));
      lawn(c, w, hz, u, HILL, mix(L.mid, L.far, 0.5), mix(L.far, L.glow, 0.22), 0.2, 0.3, 0.12);
      clubhouse(c, w, hz, u, L);
      bunker(c, w * 0.375, hz - u * 0.062, u, lip, sand);
      lawn(c, w, hz, u, MOUND, mix(L.near, L.mid, 0.55), L.mid, 0.64, 0.2, 0.085);
      bunker(c, w * 0.705, hz - u * 0.034, u * 1.1, lip, sand);
      const x = w * HOLE,
        y = hz - brow(MOUND, HOLE) * u;
      dot(c, x + u * 0.02, y + u * 0.012, u * 0.12, u * 0.0145, mix(L.near, L.mid, 0.3));
      dot(c, x + u * 0.02, y + u * 0.01, u * 0.115, u * 0.0125, mix(L.mid, L.glow, 0.3));
      dot(c, x, y + u * 0.009, u * 0.0075, u * 0.003, L.frame);
      put(c, w * 0.8, hz - brow(MOUND, 0.8) * u + u * 0.006, u * 0.00195, 0, c =>
        buggy(c, lit('#fffdf6', L), lit('#5fb8c9', L), mix(INK, L.frame, 0.4))
      );
      // timber, because a pond ought to have straight sides
      c.fillStyle = mix(lit('#8a6242', L), L.near, 0.15);
      c.fillRect(0, hz - u * 0.02, w, u * 0.03);
      c.fillStyle = alpha(L.frame, 0.35);
      for (let x = 0; x < w; x += u * 0.032) c.fillRect(x, hz - u * 0.02, Math.max(1, u * 0.003), u * 0.03);
      c.fillStyle = mix(lit('#c99a69', L), L.glow, 0.2);
      c.fillRect(0, hz - u * 0.024, w, u * 0.007);
    },
    // The shallows, with other people's afternoons lying in them.
    water(c, w, h, hz, u, L) {
      calm(c, w, h, hz, L, 0.5);
      for (const p of [
        [0.29, 0.84, 0.4],
        [0.335, 0.9, 0.5],
        [0.245, 0.79, 0.6],
        [0.52, 0.1, 0.3],
        [0.485, 0.16, 0.5],
        [0.7, 0.86, 0.45],
        [0.745, 0.8, 0.55],
        [0.12, 0.3, 0.5],
        [0.88, 0.33, 0.5]
      ]) {
        const x = p[0] * w,
          y = hz + (h - hz) * p[1],
          z = u * (0.009 + p[1] * 0.009),
          wet = q => mix(lit(q, L, 0.4), L.water[1], p[2]);
        dot(c, x - z * 0.3, y + z * 0.9, z * 1.2, z * 0.4, alpha(L.water[2], 0.5));
        ball(c, x, y, z, wet('#ffffff'), wet('#b9c8d4'));
      }
    },
    extra(c, w, h, hz, u, L, t) {
      if (L.night > 0.02) clubhouse(c, w, hz, u, L); // in front of the stars, not behind them
      const x = w * HOLE,
        y = hz - brow(MOUND, HOLE) * u + u * 0.009,
        top = y - u * 0.2,
        ink = mix(INK, L.frame, 0.5),
        cream = lit('#fff8e4', L),
        [way, wild] = touched.flag || [1, 1], // it can be made to turn round
        at = (a, b) => [x + a * u * 0.092 * way, top + b * u * 0.056 + Math.sin(a * 5 - t * 4.2 * (wild > 1 ? 4 : 1)) * a * u * 0.009 * wild];
      line(
        c,
        [
          [x, y],
          [x, top]
        ],
        u * 0.0085,
        ink
      );
      line(
        c,
        [
          [x, y],
          [x, top]
        ],
        u * 0.0045,
        cream
      );
      const cloth = [];
      for (let i = 0; i <= 14; i++) {
        cloth.push(at(i / 14, 0));
        cloth.unshift(at(i / 14, 1));
      }
      poly(c, cloth, lit('#ea4335', L));
      edge(c, u * 0.004, ink);
      c.beginPath();
      for (const p of [
        [0.34, 0.27],
        [0.66, 0.27],
        [0.47, 0.78]
      ])
        c.lineTo(...at(...p));
      c.lineCap = 'round';
      edge(c, u * 0.0085, cream);
      // fore
      const n = Math.floor(t / 23),
        a = t - n * 23 - 8,
        q = seeded(n * 53 + 11),
        bx = w * (0.12 + q() * 0.76),
        by = hz + (h - hz) * (0.14 + q() * 0.7),
        x0 = bx < w / 2 ? w * 1.06 : -w * 0.06,
        k = a / 1.2,
        fly = k => [x0 + (bx - x0) * k, by - (1 - k) * h * 0.3 - k * (1 - k) * h * 1.5];
      if (a < 0 || a > 2.5) return;
      if (k < 1) {
        if (k > 0.05) line(c, [fly(k - 0.05), fly(k)], u * 0.009, alpha(L.glow, 0.4));
        ball(c, ...fly(k), u * 0.011);
        return;
      }
      const z = (a - 1.2) / 1.3,
        v = z * 2.4;
      for (const s of [1, 0.6]) {
        oval(c, bx, by, u * (0.01 + z * 0.09 * s), u * (0.004 + z * 0.028 * s));
        edge(c, u * 0.0035, alpha(L.glow, 0.7 * (1 - z)));
      }
      if (v < 1)
        for (const d of [-1, -0.4, 0.3, 0.9])
          dot(c, bx + d * u * 0.05 * v, by - v * (1 - v) * u * (0.3 - Math.abs(d) * 0.1), u * 0.005, u * 0.007, alpha(L.water[0], 0.9));
    },
    // Reeds are allowed as long as they are all the same height.
    front(c, w, h, u, L, t) {
      const f = L.frame,
        f2 = mix(f, L.near, 0.5),
        steel = mix('#b9c6cc', f, 0.35),
        sway = Math.sin(t * 0.8) * u * 0.005;
      for (const side of [0, 1]) {
        const X = side ? w : 0,
          d = side ? -u : u;
        for (let i = 0; i < (side ? 3 : 5); i++) cattail(c, ...TE.paperPond.fit(X + d * (0.018 + i * 0.034), h + 4, u * 0.46, 0, sway), f, mix('#6b4224', f, 0.35));
        for (let i = 0; i < 12; i++)
          blade(c, ...TE.paperPond.fit(X + d * (0.004 + i * 0.0165), h + 6, u * (i % 2 ? 0.15 : 0.165), 0, sway * 0.4, u * 0.018), i % 2 ? f2 : f);
      }
      if (!(u *= TE.paperPond.short(w - u * 0.16, h, u * 0.42, -u * 0.06, u * 0.03, 'tool'))) return;
      // somebody's seven iron
      const x = w - u * 0.115,
        { push } = stem(x - u * 0.045, h + 6, u * 0.4, -u * 0.05, 0, u * 0.01, 'steel');
      for (const p of [0, 1]) {
        c.beginPath();
        c.moveTo(x - u * 0.045, h + 6);
        c.lineTo(x + push * 0.3, h - u * 0.2);
        c.lineTo(x - u * 0.095 + push, h - u * 0.4);
        c.lineCap = 'round';
        edge(c, u * (p ? 0.006 : 0.014), p ? steel : f);
      }
      put(c, x - u * 0.095 + push, h - u * 0.4, u * 0.0024, -0.3 + push / (u * 0.3), c => {
        c.beginPath();
        c.moveTo(5, 8);
        c.lineTo(5, -2);
        c.quadraticCurveTo(4, -8, -2, -8.5);
        c.lineTo(-29, -11);
        c.quadraticCurveTo(-37, -11, -36, -3);
        c.lineTo(-33, 9);
        c.quadraticCurveTo(-31, 14, -26, 11);
        c.lineTo(-3, 1);
        c.lineTo(-2, 8);
        c.closePath();
        c.fillStyle = steel;
        c.fill();
        edge(c, 3.2, f);
        for (let i = 0; i < 4; i++)
          line(
            c,
            [
              [-31.5 + i * 0.9, -5 + i * 3.4],
              [-15 - i * 2.6, -3.8 + i * 3.1]
            ],
            1.3,
            f
          );
      });
    },
    // Lily pads, mown. They all point the same way.
    pad(c, x, y, r, o = {}) {
      const n = o.notch === undefined ? -0.5 : o.notch,
        ry = r * 0.335,
        leaf = dy => {
          c.beginPath();
          c.moveTo(x + r * 0.1, y + dy + ry * 0.06);
          c.ellipse(x, y + dy, r, ry, 0, 0.55, 0.29 + TAU);
          c.closePath();
        };
      dot(c, x, y + r * 0.075, r * 1.04, ry * 1.07, 'rgba(3,36,62,.3)');
      leaf(r * 0.045);
      c.fillStyle = '#2f8440';
      c.fill();
      leaf(0);
      c.fillStyle = '#5fb648';
      c.fill();
      inside(c, () => {
        for (const i of [-3, -1, 1, 3])
          poly(
            c,
            [
              [x + (i - 0.5) * r * 0.24, y - ry],
              [x + (i + 0.5) * r * 0.24, y - ry],
              [x + (i + 0.5) * r * 0.33, y + ry],
              [x + (i - 0.5) * r * 0.33, y + ry]
            ],
            '#8ad25f'
          );
      });
      c.beginPath();
      c.ellipse(x, y, r * 0.955, ry * 0.94, 0, -1.25, 0.22);
      c.lineCap = 'round';
      edge(c, r * 0.022, '#c3f08f');
      if (n === -0.5 || Math.abs(n * 1.37) % 1 < 0.34) {
        const X = x + (n === -0.5 || (n * 10) % 2 < 1 ? -r : r) * 0.8,
          Y = y - r * 0.02;
        dot(c, X - r * 0.02, Y + r * 0.06, r * 0.075, r * 0.025, 'rgba(10,60,40,.4)');
        ball(c, X, Y, r * 0.072);
      }
    }
  };

  /* ---------- the desert: less a pond than a rumour of one ---------- */
  // A butte: b is half its width at the foot. The right side is in the light, and the bands go all the way round.
  function butte(c, x, y, b, hh, col, light, dark, thumb) {
    const P = p => [x + p[0] * b, y - p[1] * hh],
      to = pts => {
        for (const p of pts) c.lineTo(...P(p));
      };
    c.save();
    c.beginPath();
    to([[-1.05, -0.02]]);
    c.quadraticCurveTo(...P([-0.66, 0.08]), ...P([-0.54, 0.4]));
    to(
      thumb
        ? [
            [-0.53, 0.42],
            [-0.52, 0.8],
            [-0.48, 0.84],
            [-0.43, 0.8],
            [-0.41, 0.5],
            [-0.35, 0.47],
            [-0.33, 0.92]
          ]
        : [
            [-0.5, 0.43],
            [-0.49, 0.7],
            [-0.45, 0.73],
            [-0.44, 0.95]
          ]
    );
    to([
      [-0.29, 1],
      [0.1, 0.985],
      [0.13, 1.02],
      [0.34, 1],
      [0.4, 0.93],
      [0.42, 0.62],
      [0.47, 0.58],
      [0.48, 0.42]
    ]);
    c.quadraticCurveTo(...P([0.62, 0.1]), ...P([1.05, -0.02]));
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.clip();
    poly(
      c,
      [
        [0.12, 1.1],
        [0.15, 0.8],
        [0.07, 0.66],
        [0.13, 0.44],
        [0.02, 0.3],
        [0.2, 0.12],
        [0.1, -0.05],
        [1.2, -0.05],
        [1.2, 1.1]
      ].map(P),
      light
    );
    c.fillStyle = alpha(dark, 0.16);
    for (const q of [
      [0.86, 0.035],
      [0.72, 0.06],
      [0.52, 0.03]
    ])
      c.fillRect(x - b, y - q[0] * hh, b * 2, q[1] * hh);
    poly(
      c,
      [
        [-1.1, -0.05],
        [-1.1, 0.5],
        [-0.5, 0.43],
        [-0.34, 0.3],
        [-0.42, 0.12],
        [-0.2, -0.05]
      ].map(P),
      alpha(dark, 0.22)
    );
    c.restore();
  }
  function bigButtes(c, w, hz, u, L) {
    butte(c, w * 0.15, hz - u * 0.03, u * 0.19, u * 0.25, L.mid, mix(L.mid, L.far, 0.7), L.frame, true);
    butte(c, w * 0.45, hz - u * 0.03, u * 0.11, u * 0.15, mix(L.mid, L.far, 0.25), mix(L.mid, L.far, 0.8), L.frame);
  }
  // A saguaro, 100 tall, standing on y = 0. An arm takes seventy-five years, so this is a slow wave.
  function saguaro(c, col, light, dark) {
    const limbs = [
      [18, [0, 4], [0, -50], [0, -91]],
      [12, [0, -34], [-19, -37], [-23, -50], [-23, -68]],
      [12, [0, -45], [17, -48], [21, -60], [21, -78]]
    ];
    for (const [w, ...l] of limbs) line(c, l, w, dark);
    for (const [w, ...l] of limbs)
      line(
        c,
        l.map(p => [p[0] + w * 0.1, p[1] - 1]),
        w * 0.8,
        col
      );
    for (const [w, ...l] of limbs)
      line(
        c,
        l.slice(1).map(p => [p[0] + w * 0.27, p[1] + 1]),
        w * 0.2,
        light
      );
    line(
      c,
      [
        [-3, 0],
        [-3, -86]
      ],
      1.6,
      dark
    );
  }
  // It was a cow. Then it was a cowboy.
  function skull(c, bone, dim, ink, felt, band) {
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(d * 9, -13);
      c.bezierCurveTo(d * 20, -12, d * 30, -13, d * 31, -27);
      c.bezierCurveTo(d * 26, -20, d * 19, -20, d * 9, -19);
      c.closePath();
      c.fillStyle = d > 0 ? bone : dim;
      c.fill();
      edge(c, 2.4, ink);
    }
    curve(
      c,
      [
        [-12, -18],
        [0, -20],
        [12, -18],
        [13.5, -9],
        [9, -1],
        [7, 8],
        [8.5, 15],
        [4, 20],
        [-4, 20],
        [-8.5, 15],
        [-7, 8],
        [-9, -1],
        [-13.5, -9]
      ],
      bone
    );
    edge(c, 2.6, ink);
    inside(c, () =>
      curve(
        c,
        [
          [-16, -20],
          [-9, -10],
          [-5, 2],
          [-3, 22],
          [-14, 24],
          [-18, 0]
        ],
        dim
      )
    );
    for (const d of [-1, 1]) {
      dot(c, d * 7.6, -7.5, 3.7, 3.3, ink, d * 0.5);
      dot(c, d * 2.6, 14, 1.4, 2.6, ink, d * -0.2);
    }
    line(
      c,
      [
        [1, -13],
        [-1, -8],
        [1, -4]
      ],
      1.4,
      dim
    );
    c.translate(0, -16);
    c.rotate(0.12);
    c.beginPath();
    c.moveTo(-13, -3);
    c.bezierCurveTo(-13, -15, -14, -22, -7, -22);
    c.quadraticCurveTo(-3, -22, 0, -19);
    c.quadraticCurveTo(3, -22, 7, -22);
    c.bezierCurveTo(14, -22, 13, -15, 13, -3);
    c.closePath();
    c.fillStyle = felt;
    c.fill();
    edge(c, 2.4, ink);
    c.beginPath();
    c.moveTo(-13, -8);
    c.quadraticCurveTo(0, -4, 13, -8);
    c.lineTo(13, -3);
    c.lineTo(-13, -3);
    c.closePath();
    c.fillStyle = band;
    c.fill();
    curve(
      c,
      [
        [-25, -8],
        [-15, -3.5],
        [0, -3],
        [15, -3.5],
        [25, -8],
        [22, 0],
        [10, 3.5],
        [-10, 3.5],
        [-22, 0]
      ],
      felt
    );
    edge(c, 2.4, ink);
  }
  function tumbleweed(c, col, dark) {
    const r = seeded(41);
    dot(c, 0, 0, 14, 14, alpha(dark, 0.5));
    c.lineCap = 'round';
    for (let i = 0; i < 15; i++) {
      const a = r() * TAU,
        k = 3 + r() * 9;
      c.beginPath();
      c.arc(Math.cos(a) * k, Math.sin(a) * k, 15.5 - k * 0.75, a + 1.2 + r(), a + 4.4 + r());
      edge(c, i % 4 ? 1.7 : 2.4, i % 3 ? col : dark);
    }
  }

  // The water's edge: x across, v down the water. A bigger k is where it used to be.
  const SHORE = [
    [0.5, 0.03],
    [0.6, 0.035],
    [0.7, 0.028],
    [0.8, 0.035],
    [0.89, 0.07],
    [0.93, 0.17],
    [0.905, 0.29],
    [0.865, 0.4],
    [0.88, 0.54],
    [0.915, 0.68],
    [0.89, 0.86],
    [0.8, 1.12],
    [0.5, 1.3],
    [0.24, 1.12],
    [0.17, 0.95],
    [0.2, 0.82],
    [0.165, 0.69],
    [0.105, 0.58],
    [0.1, 0.44],
    [0.15, 0.34],
    [0.16, 0.24],
    [0.11, 0.16],
    [0.16, 0.09],
    [0.25, 0.055],
    [0.33, 0.06],
    [0.41, 0.04]
  ];
  const shore = (w, h, hz, u, k) =>
    SHORE.map(p => {
      const a = Math.atan2((p[1] - 0.5) * 1.2, p[0] - 0.5);
      return [p[0] * w + Math.cos(a) * k * u, hz + p[1] * (h - hz) + Math.sin(a) * k * u * 0.36];
    });
  // Dried mud. A row is a list of cracks, each with a head and a foot. The cracks of the next row start half way between the
  // feet of this one, and one is left out now and then, so the plates get bigger as they come nearer.
  function mud(c, w, h, hz, u, plate, light, gap) {
    const r = seeded(6),
      rows = [],
      all = [],
      crack = (x, y, d) => [
        [x + (r() - 0.5) * d * 0.6, y - d * (0.16 + r() * 0.18)],
        [x + (r() - 0.5) * d * 0.6 + (x / w - 0.5) * d * 1.3, y + d * (1.16 + r() * 0.18)]
      ];
    let y = hz - u * 0.012,
      d = u * 0.014,
      row = [];
    for (let x = -d * 3; x < w + d * 3; x += d * (1.8 + r())) row.push(crack(x, y, d));
    while (y < h + d) {
      rows.push([d, row]);
      const next = [];
      let n = r();
      y += d;
      d *= 1.18;
      for (let i = 1; i < row.length; i++)
        if ((n += 0.86) >= 1) {
          n--;
          next.push(crack((row[i - 1][1][0] + row[i][1][0]) / 2, y, d));
        }
      while (next[0][0][0] > -d * 2) next.unshift(crack(next[0][0][0] - d * 2.3, y, d));
      while (next[next.length - 1][0][0] < w + d * 2) next.push(crack(next[next.length - 1][0][0] + d * 2.3, y, d));
      row = next;
    }
    const between = (j, end, a, b) => (rows[j] ? rows[j][1] : []).map(q => q[end]).filter(p => p[0] > a[0] && p[0] < b[0]);
    c.fillStyle = plate;
    c.fillRect(0, hz, w, h - hz);
    rows.forEach(([d, row], j) => {
      for (let i = 1; i < row.length; i++) {
        const [a, A] = row[i - 1],
          [b, B] = row[i],
          up = between(j - 1, 1, a, b),
          P = [a, ...up, b, B, ...between(j + 1, 0, A, B).reverse(), A];
        poly(c, P, mix(plate, light, r() * 0.42));
        all.push([P, d, up.length + 2]);
      }
    });
    c.lineCap = 'round';
    for (const [P, d, n] of all) {
      const k = clamp(d / u / 0.03 - 0.4, 0, 1),
        cx = (P[0][0] + P[n][0]) / 2,
        cy = (P[0][1] + P[n][1]) / 2;
      c.beginPath();
      for (const p of P) c.lineTo(...p);
      c.closePath();
      edge(c, Math.max(0.8, d * 0.12), mix(plate, gap, k));
      if (k < 0.5) continue;
      c.beginPath();
      for (const p of P.slice(1, n + 1)) c.lineTo(cx + (p[0] - cx) * 0.87, cy + (p[1] - cy) * 0.82);
      edge(c, d * 0.06, alpha(light, 0.9));
    }
  }

  ART.desert = {
    pool(c, w, h, hz, u) {
      smooth(c, shore(w, h, hz, u, -0.006));
    },
    open: SHORE,
    light: {
      dawn: {
        sky: ['#9a8cc4', '#f2b1ae', '#ffe6b8'],
        far: '#e0a9a6',
        mid: '#c77f74',
        near: '#dba873',
        water: ['#ffdcb8', '#9fb0a8', '#4a7674'],
        frame: '#4a2b3a',
        glow: '#fff0cc',
        shade: 0
      },
      noon: {
        sky: ['#ef9a9a', '#fac3a0', '#ffecb8'],
        far: '#eaa58e',
        mid: '#d2785a',
        near: '#e8b06c',
        water: ['#ffe0b4', '#8fb0a2', '#3f7672'],
        frame: '#5a2e34',
        glow: '#fffbe4',
        shade: 0
      },
      dusk: {
        sky: ['#7d3f86', '#f06f68', '#ffc064'],
        far: '#c7607a',
        mid: '#9a3f5c',
        near: '#c9784f',
        water: ['#ffb070', '#8a6a82', '#3a3a5c'],
        frame: '#35193a',
        glow: '#ffe2a0',
        shade: 0.06
      },
      night: {
        sky: ['#120f3c', '#33286e', '#7a5ca6'],
        far: '#574a92',
        mid: '#3a2f6e',
        near: '#5a4684',
        water: ['#9a84c4', '#33407c', '#10153e'],
        frame: '#130c2e',
        glow: '#f3eefa',
        shade: 0.3
      }
    },
    far(c, w, hz, u, L) {
      const pale = mix(L.far, L.sky[2], 0.5),
        dim = mix(L.far, L.mid, 0.3),
        green = mix(lit('#6f9a62', L), L.near, 0.2),
        plant = (x, y, s, k) =>
          put(c, x, y, s, 0, c => saguaro(c, mix(green, L.far, k), mix(mix(green, L.far, k), L.glow, 0.45), mix(green, L.frame, 0.45 - k * 0.4)));
      for (const p of [
        [0.3, 0.3, 0.13],
        [0.57, 0.24, 0.1],
        [0.97, 0.2, 0.15],
        [0, 0.2, 0.17]
      ])
        butte(c, p[0] * w, hz - u * 0.03, p[1] * u, p[2] * u, pale, mix(pale, L.glow, 0.22), dim);
      bigButtes(c, w, hz, u, L);
      butte(c, w * 0.83, hz - u * 0.025, u * 0.17, u * 0.105, mix(L.mid, L.far, 0.25), mix(L.mid, L.far, 0.8), L.frame);
      ridge(c, w, hz - u * 0.012, u * 0.05, 4, mix(L.near, L.far, 0.45), 4, hz + 4);
      ridge(c, w, hz + u * 0.002, u * 0.035, 15, L.near, 5, hz + 4);
      trees(c, w, hz - u * 0.004, u * 0.03, 5, mix(green, L.frame, 0.15), mix(green, L.glow, 0.3), 9);
      plant(w * 0.635, hz - u * 0.018, u * 0.0008, 0.3);
      plant(w * 0.3, hz - u * 0.008, u * 0.0019, 0);
    },
    water(c, w, h, hz, u, L) {
      const plate = mix(L.near, L.mid, 0.22),
        gap = mix(L.mid, L.frame, 0.55),
        lake = k => {
          c.beginPath();
          smooth(c, shore(w, h, hz, u, k));
        };
      mud(c, w, h, hz, u, plate, mix(L.near, L.glow, 0.45), gap);
      for (const [k, a] of [
        [0.12, 0.1],
        [0.075, 0.16],
        [0.036, 0.3]
      ]) {
        lake(k);
        c.fillStyle = alpha(gap, a);
        c.fill();
      } // last week, yesterday, this morning
      lake(0.009);
      c.fillStyle = mix(gap, plate, 0.2);
      c.fill();
      lake(0);
      inside(c, () => calm(c, w, h, hz, L, 0.45));
      lake(-0.004);
      edge(c, u * 0.0032, alpha(L.glow, 0.5));
      put(c, w * 0.8, hz - u * 0.022, u * 0.0021, -0.06, c =>
        skull(c, lit('#fff6e0', L, 0.3), lit('#d9bfa4', L, 0.36), mix(INK, L.frame, 0.6), lit('#a8683f', L), lit('#d9453f', L))
      );
    },
    extra(c, w, h, hz, u, L, t) {
      if (L.night > 0.02) {
        c.save();
        c.beginPath();
        c.rect(0, 0, w, hz - u * 0.1);
        c.clip();
        bigButtes(c, w, hz, u, L);
        c.restore();
      } // in front of the stars, not behind them
      const a = ((t + 17) % 23) / 9,
        x = a * (w + u * 0.12) - u * 0.06,
        up = Math.abs(Math.sin(a * 17));
      if (a > 1) return;
      dot(c, x, hz + u * 0.034, u * 0.026 * (1 - up * 0.4), u * 0.005, alpha(L.frame, 0.3));
      put(c, x, hz + u * (0.012 - up * 0.035), u * 0.0018, a * 26, c => tumbleweed(c, lit('#b9824a', L), lit('#7d4f2f', L)));
    },
    // Dry grass on one side, and on the other a prickly pear that has started without us.
    front(c, w, h, u, L, t) {
      const f = L.frame,
        f2 = mix(f, L.near, 0.42),
        r = seeded(17),
        skin = mix('#5e8a58', f, 0.62),
        lip = mix('#a9c07a', f, 0.5),
        fruit = mix('#e0406a', f, 0.22);
      for (let i = 0; i < 26; i++) {
        const k = r(),
          x = (k * 0.15 - 0.01) * u,
          [, , z, lean, sway] = TE.paperPond.fit(x, h + 6, u * (0.14 + r() * 0.3) * (1.1 - k * 0.55), u * (k * 0.16 + r() * 0.05), Math.sin(t * 0.9 + i * 0.4) * u * 0.007, u * 0.0085);
        const tip = blade(c, x, h + 6, z, lean, sway, u * 0.0085, i % 3 ? f : f2);
        if (i % 5 === 0)
          for (let j = 0; j < 5; j++)
            dot(c, x + tip * (1 - j * 0.09) - j * u * 0.001, h + 6 - z * (1 - j * 0.055), u * 0.0042, u * 0.0085, f2, j % 2 ? -0.4 : 0.5);
      }
      put(c, w - u * 0.045, h + u * 0.02, u * 0.0027 * TE.paperPond.short(w - u * 0.06, h, u * 0.3, 0, u * 0.09, 'thing'), 0, c => {
        for (const [x, y, rx, ry, a] of [
          [-19, -28, 15, 22, -0.5],
          [18, -36, 17, 25, 0.3],
          [0, -20, 19, 27, 0],
          [-33, -58, 13, 18, -0.42],
          [-6, -61, 14, 20, 0.16],
          [-14, -92, 10.5, 14, -0.2]
        ])
          put(c, x, y, 1, a, c => {
            dot(c, 0, 0, rx + 1.6, ry + 1.6, f);
            dot(c, 0, 0, rx, ry, skin);
            c.lineCap = 'round';
            c.beginPath();
            c.ellipse(0, 0, rx - 2.6, ry - 2.6, 0, -1.35, 0.35);
            edge(c, 1.8, lip);
            c.beginPath();
            for (const p of [
              [-0.45, -0.5],
              [0.3, -0.35],
              [-0.1, -0.05],
              [-0.55, 0.15],
              [0.42, 0.22],
              [-0.1, 0.5]
            ]) {
              const X = p[0] * rx,
                Y = p[1] * ry;
              c.moveTo(X - 2.4, Y - 3.4);
              c.lineTo(X, Y);
              c.lineTo(X + 2, Y - 3.6);
            }
            edge(c, 0.9, lip);
          });
        for (const [x, y, a] of [
          [-39, -77, -0.5],
          [-29, -78, 0.1],
          [-19, -106, -0.3],
          [-10, -107, 0.3],
          [2, -81, 0.5]
        ]) {
          dot(c, x, y, 4.6, 6.4, f, a);
          dot(c, x, y, 3.2, 5, fruit, a);
        }
      });
    },
    // Flat stones, still warm.
    pad(c, x, y, r, o = {}) {
      const q = seeded(Math.round((o.notch === undefined ? -0.5 : o.notch) * 131) + 700),
        top = [],
        stone = (dy, col) => {
          c.beginPath();
          smooth(c, dy ? top.map(p => [p[0], p[1] + r * dy]) : top);
          c.fillStyle = col;
          c.fill();
        };
      for (let i = 0; i < 10; i++) {
        const a = ((i + q() * 0.6) / 10) * TAU,
          k = 0.88 + q() * 0.13;
        top.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * 0.325 * k]);
      }
      const crack = (pts, w, col) =>
        line(
          c,
          pts.map(p => [x + p[0] * r, y + p[1] * r]),
          r * w,
          col
        );
      dot(c, x, y + r * 0.1, r * 1.05, r * 0.36, 'rgba(50,20,40,.32)');
      stone(0.1, '#9c5f4e');
      stone(0.05, '#9c5f4e');
      stone(0, '#d99b78');
      inside(c, () => {
        dot(c, x + r * 0.22, y - r * 0.07, r * 0.92, r * 0.3, '#efbd97');
        crack(
          [
            [-0.95, 0.05],
            [-0.7, 0.03],
            [-0.58, 0.13],
            [-0.5, 0.3]
          ],
          0.022,
          '#a8684f'
        );
        crack(
          [
            [0.62, -0.2],
            [0.7, -0.1],
            [0.86, -0.06]
          ],
          0.018,
          '#c98a68'
        );
      });
    }
  };

  // Whatever a hook does with the pen, it hands it back the way it was.
  for (const id of ['drain', 'golf', 'desert'])
    for (const hook of ['far', 'water', 'extra', 'swim', 'front', 'pad']) {
      const fn = ART[id][hook];
      if (!fn) continue;
      ART[id][hook] = (c, ...rest) => {
        c.save();
        fn(c, ...rest);
        c.restore();
      };
    }
})(typeof window !== 'undefined' ? window : globalThis);
