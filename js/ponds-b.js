/* Toadal Eclipse: four more places. The rainforest, the castle moat, the frozen lake and the mountain.
   Each one is a set of hooks for TE.backdrop.ART; the comment above ART in backdrop.js says what the hooks are.
   Light comes from the upper right, where the Moon is. The Moon is painted over the far shapes, so nothing tall
   may stand at x .67 to .91: keep it under .18 u there. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, mirrored, oval, line, mix, alpha, seeded, TAU } = TE.draw;
  const { ART, ridge, blade, cattail, stem, touched } = TE.backdrop;
  let waving = false,
    clock = 0; // set by extra(): somebody is there to wave the flags, and what time it is

  /* ---------- small helpers ---------- */
  function curve(c, pts, col) {
    c.beginPath();
    smooth(c, pts);
    c.fillStyle = col;
    c.fill();
  }
  function smooth2(c, pts) {
    c.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1],
        q = pts[i];
      if (i < pts.length - 1) {
        const n = pts[i + 1];
        c.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2);
      } else c.lineTo(q[0], q[1]);
    }
  } // the same, without lifting the pen
  function poly(c, pts, col) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  function dot(c, x, y, rx, ry, col, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
    c.fillStyle = col;
    c.fill();
  }
  // Draw something in its own little space: moved to x, y, turned, and scaled so that 1 is s pixels.
  function put(c, x, y, s, rot, fn) {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(s, s);
    fn(c);
    c.restore();
  }
  // A thing's own colour by day, at dusk and at night.
  function tone(L, day, dusk, night) {
    const k = L.dusk + L.night;
    return k < 0.01 ? day : mix(day, mix(dusk, night, L.night / k), Math.min(1, k));
  }
  // Mist: nothing at y0, thick at y1.
  function mist(c, w, y0, y1, col, a) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, alpha(col, 0));
    g.addColorStop(1, alpha(col, a));
    c.fillStyle = g;
    c.fillRect(0, y0, w, y1 - y0);
  }
  function still(c, w, h, hz, L) {
    const g = c.createLinearGradient(0, hz, 0, h);
    g.addColorStop(0, L.water[0]);
    g.addColorStop(0.16, mix(L.water[0], L.water[1], 0.55));
    g.addColorStop(0.46, L.water[1]);
    g.addColorStop(1, L.water[2]);
    c.fillStyle = g;
    c.fillRect(0, hz, w, h - hz);
  }
  // Water with everything above it lying in it upside down, a strip at a time so that it wobbles. The picture is copied
  // off the canvas instead of being drawn again, so nothing shows through anything else.
  let glass = null;
  function mirror(c, w, h, hz, u, L, clear, wave) {
    const k = c.getTransform().a,
      W = c.canvas.width,
      H = Math.floor(hz * k),
      D = c.canvas.height - H;
    glass = glass || document.createElement('canvas');
    glass.width = W;
    glass.height = H;
    glass.getContext('2d').drawImage(c.canvas, 0, 0);
    still(c, w, h, hz, L);
    c.save();
    c.setTransform(1, 0, 0, -1, 0, H * 2);
    c.globalAlpha = clear;
    for (let y = 0, d; y < D && y < H - 8; y += d) {
      const p = y / D,
        x = Math.sin(Math.sqrt(p) * 46) * p * wave * u * k;
      d = Math.round(1 + p * 3 * k);
      c.drawImage(glass, 0, H - y - d, W, d, x - 4, H - y - d, W + 8, d);
    }
    c.restore();
    let g = c.createLinearGradient(0, hz, 0, hz + (h - hz) * 0.62);
    g.addColorStop(0, alpha(L.water[0], 0));
    g.addColorStop(1, alpha(L.water[1], 0.92));
    c.fillStyle = g;
    c.fillRect(0, hz, w, h - hz);
    g = c.createLinearGradient(0, hz + (h - hz) * 0.5, 0, h);
    g.addColorStop(0, alpha(L.water[2], 0));
    g.addColorStop(1, alpha(L.water[2], 0.8));
    c.fillStyle = g;
    c.fillRect(0, hz, w, h - hz);
  }
  // Long flat glints, small far away and wide close to.
  function streaks(c, w, h, hz, u, L, n = 44, seed = 13) {
    const r = seeded(seed);
    for (let i = 0; i < n; i++) {
      const k = Math.pow(r(), 1.5),
        y = hz + 3 + k * (h - hz),
        x = r() * w,
        len = u * (0.03 + k * 0.2) * (0.4 + r());
      dot(c, x, y, len, 0.5 + k * 1.8, i % 3 ? alpha(L.water[0], 0.16) : alpha(L.water[2], 0.18));
    }
  }

  // A leaf is its right-hand edge from tip to stalk, 1 long, pointing up. bend curls it over, thin turns it edge-on.
  const MONSTERA = [
    [0, -1.08],
    [0.08, -0.98],
    [0.18, -0.84],
    [0.17, -0.77],
    [0.07, -0.66],
    [0.09, -0.62],
    [0.26, -0.72],
    [0.35, -0.63],
    [0.35, -0.54],
    [0.1, -0.44],
    [0.12, -0.39],
    [0.36, -0.48],
    [0.45, -0.38],
    [0.43, -0.28],
    [0.12, -0.235],
    [0.13, -0.185],
    [0.4, -0.23],
    [0.49, -0.14],
    [0.45, -0.03],
    [0.13, -0.055],
    [0.13, -0.01],
    [0.38, 0.03],
    [0.41, 0.11],
    [0.3, 0.18],
    [0.14, 0.16],
    [0.04, 0.07],
    [0, 0]
  ];
  const BANANA = [
    [0, -1.03],
    [0.06, -0.94],
    [0.13, -0.78],
    [0.155, -0.64],
    [0.15, -0.57],
    [0.05, -0.5],
    [0.165, -0.54],
    [0.17, -0.4],
    [0.15, -0.24],
    [0.09, -0.08],
    [0, 0]
  ];
  const VEINS = new Map([
    [
      MONSTERA,
      [
        [-0.72, 0.11, -0.83],
        [-0.54, 0.29, -0.61],
        [-0.33, 0.37, -0.35],
        [-0.12, 0.4, -0.13],
        [0, 0.3, 0.09]
      ]
    ],
    [
      BANANA,
      [
        [-0.66, 0.08, -0.78],
        [-0.44, 0.11, -0.6],
        [-0.3, 0.13, -0.42],
        [-0.12, 0.1, -0.24]
      ]
    ]
  ]);
  function leaf(c, half, x, y, s, rot, col, rib, bend = 0, thin = 1) {
    const b = p => [p[0] * thin + bend * p[1] * p[1], p[1]];
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(s, s);
    curve(c, mirrored(half).map(b), col);
    line(
      c,
      [
        [0, 0.3],
        [0, 0],
        [0, -0.5],
        [0, -0.95]
      ].map(b),
      0.02,
      rib
    );
    c.beginPath();
    for (const v of VEINS.get(half))
      for (const d of [-1, 1]) {
        const p = b([0, v[0]]),
          q = b([d * v[1], v[2]]);
        c.moveTo(p[0], p[1]);
        c.quadraticCurveTo((p[0] + q[0]) / 2, Math.max(p[1], q[1]) - 0.01, q[0], q[1]);
      }
    c.lineWidth = 0.012;
    c.strokeStyle = rib;
    c.stroke();
    c.restore();
  }

  /* ---------- the rainforest: everything here is somebody ---------- */
  const HOT = '#ff5a2b'; // one hot flower colour, and nothing else as loud

  // One crown: a heap of rounds, flatter underneath, with a lighter shoulder.
  function crown(c, x, y, s, col, light) {
    const heap = (dx, dy, k) => {
      c.beginPath();
      for (const q of [
        [-0.62, 0.02, 0.36],
        [0.6, 0.04, 0.37],
        [-0.24, -0.24, 0.42],
        [0.24, -0.28, 0.43],
        [0, 0.02, 0.44]
      ]) {
        const X = x + (q[0] + dx) * s,
          Y = y + (q[1] + dy) * s,
          r = q[2] * s * k;
        c.moveTo(X + r, Y);
        c.arc(X, Y, r, 0, Math.PI, true);
        c.ellipse(X, Y, r, r * 0.45, 0, Math.PI, 0, true);
      }
    };
    heap(0, 0, 1);
    c.fillStyle = col;
    c.fill();
    c.save();
    c.clip();
    heap(0.13, -0.1, 0.74);
    c.fillStyle = alpha(light, 0.5);
    c.fill();
    c.restore();
  }
  // A whole wood of them, its feet in mist, lower where the waterfall comes down at x = gap.
  function canopy(c, w, base, size, seed, col, light, haze, n, gap) {
    const r = seeded(seed),
      set = [];
    for (let i = 0; i < n; i++) {
      const x = ((i + r() * 0.8) / n) * w * 1.1 - w * 0.05,
        k = Math.min(1, 0.34 + (Math.abs(x - gap) / size) * 0.36);
      set.push([x, base - size * (0.45 + r() * 0.55) * k, size * (0.4 + r() * 0.2) * (0.5 + k * 0.5)]);
    }
    const g = c.createLinearGradient(0, base - size * 0.5, 0, base);
    g.addColorStop(0, col);
    g.addColorStop(1, haze);
    c.beginPath();
    c.moveTo(-9, base + 2);
    c.lineTo(-9, base - size * 0.6);
    for (const q of set) c.lineTo(q[0], q[1]);
    c.lineTo(w + 9, base - size * 0.6);
    c.lineTo(w + 9, base + 2);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    for (const q of set.sort((p, q) => p[1] - q[1])) crown(c, q[0], q[1], q[2], col, light);
  }
  // A giant: a trunk that spreads at the foot, and a crown far above everybody else's.
  function giant(c, x, base, ht, s, col, light) {
    const t = s * 0.13,
      y = base - ht;
    c.beginPath();
    c.moveTo(x - t * 0.7, y);
    c.quadraticCurveTo(x - t, base - ht * 0.24, x - t * 3, base + 2);
    c.lineTo(x + t * 3, base + 2);
    c.quadraticCurveTo(x + t, base - ht * 0.24, x + t * 0.7, y);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    line(
      c,
      [
        [x, y + s * 0.62],
        [x + s * 0.22, y + s * 0.34],
        [x + s * 0.5, y + s * 0.1]
      ],
      t * 0.8,
      col
    );
    line(
      c,
      [
        [x, y + s * 0.8],
        [x - s * 0.24, y + s * 0.4],
        [x - s * 0.5, y + s * 0.1]
      ],
      t * 0.8,
      col
    );
    crown(c, x, y, s, col, light);
  }
  function palm(c, x, base, ht, lean, col) {
    const tx = x + lean,
      ty = base - ht,
      f = ht * 0.5;
    line(
      c,
      [
        [x, base],
        [x + lean * 0.25, base - ht * 0.55],
        [tx, ty]
      ],
      Math.max(1.2, ht * 0.045),
      col
    );
    c.beginPath();
    for (const a of [-2.95, -2.45, -1.95, -1.4, -0.9, -0.4, 0.05]) {
      const X = tx + Math.cos(a) * f,
        Y = ty + Math.sin(a) * f * 0.55 + f * 0.32,
        mx = tx + Math.cos(a) * f * 0.6,
        my = ty + Math.sin(a) * f * 0.8 - f * 0.12;
      c.moveTo(tx, ty);
      c.quadraticCurveTo(mx, my, X, Y);
      c.quadraticCurveTo(mx, my + f * 0.24, tx, ty);
    }
    c.fillStyle = col;
    c.fill();
  }
  // A plant that lives on other plants: a rosette of straps with a hot spike in the middle.
  function bromeliad(c, x, y, s, col, col2, hot) {
    const strap = (a, l, col) => {
      const X = x + Math.cos(a) * l,
        Y = y + Math.sin(a) * l * 0.6 + s * 0.1,
        mx = x + Math.cos(a) * l * 0.55,
        my = y + Math.sin(a) * l * 0.95;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(mx, my, X, Y);
      c.quadraticCurveTo(mx, my + s * 0.26, x, y);
      c.fillStyle = col;
      c.fill();
    };
    strap(-2.75, s * 0.95, col2);
    strap(-0.4, s * 0.95, col2);
    strap(-2.2, s, col);
    strap(-0.92, s, col);
    for (const [d, h, k] of [
      [-1, 0.62, 0.9],
      [1, 0.74, 0.9],
      [-1, 0.9, 0.7],
      [1, 1.02, 0.62]
    ]) {
      c.beginPath();
      c.moveTo(x, y - s * (h - 0.42));
      c.quadraticCurveTo(x + d * s * 0.3 * k, y - s * (h - 0.22), x + d * s * 0.36 * k, y - s * h);
      c.quadraticCurveTo(x + d * s * 0.04, y - s * (h - 0.1), x, y - s * (h - 0.16));
      c.closePath();
      c.fillStyle = hot;
      c.fill();
    }
    blade(c, x, y, s * 1.2, 0, 0, s * 0.2, hot);
    strap(-2.62, s * 0.55, col2);
    strap(-0.52, s * 0.55, col2);
  }
  // The near ones go straight up out of the picture. They are painted twice: once to be reflected, once in front of the clouds.
  function pillars(c, w, hz, u, L) {
    const col = mix(L.near, L.mid, 0.3),
      light = mix(L.near, L.mid, 0.68),
      hot = tone(L, HOT, '#ff5a30', '#b8442f');
    for (const [x, s] of [
      [w * 0.15, u * 0.058],
      [w * 0.968, u * 0.05]
    ]) {
      c.beginPath();
      c.moveTo(x - s * 0.4, -4);
      c.quadraticCurveTo(x - s * 0.56, hz * 0.5, x - s * 0.5, hz - s * 1.9);
      c.quadraticCurveTo(x - s * 0.62, hz - s * 0.5, x - s * 1.7, hz + 2);
      c.lineTo(x + s * 1.9, hz + 2);
      c.quadraticCurveTo(x + s * 0.7, hz - s * 0.6, x + s * 0.5, hz - s * 2.1);
      c.quadraticCurveTo(x + s * 0.44, hz * 0.5, x + s * 0.46, -4);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      c.beginPath();
      c.moveTo(x + s * 0.46, -4);
      c.quadraticCurveTo(x + s * 0.44, hz * 0.5, x + s * 0.5, hz - s * 2.1);
      c.quadraticCurveTo(x + s * 0.7, hz - s * 0.6, x + s * 1.9, hz + 2);
      c.lineTo(x + s * 1.25, hz + 2);
      c.quadraticCurveTo(x + s * 0.4, hz - s * 0.8, x + s * 0.24, hz - s * 2.2);
      c.quadraticCurveTo(x + s * 0.16, hz * 0.5, x + s * 0.2, -4);
      c.closePath();
      c.fillStyle = light;
      c.fill();
      line(
        c,
        [
          [x - s * 0.14, hz - s * 1.9],
          [x - s * 0.2, hz - s * 0.9],
          [x - s * 0.75, hz]
        ],
        s * 0.1,
        L.near
      );
    }
    line(
      c,
      [
        [w * 0.15 + u * 0.02, -4],
        [w * 0.15 + u * 0.07, hz * 0.34],
        [w * 0.15 + u * 0.135, hz * 0.3],
        [w * 0.15 + u * 0.2, -4]
      ],
      u * 0.006,
      col
    );
    line(
      c,
      [
        [w * 0.15 - u * 0.02, -4],
        [w * 0.15 - u * 0.07, hz * 0.42],
        [w * 0.15 - u * 0.16, -4]
      ],
      u * 0.006,
      col
    );
    bromeliad(c, w * 0.15 + u * 0.012, hz * 0.56, u * 0.07, L.near, light, hot);
    bromeliad(c, w * 0.968 - u * 0.012, hz * 0.74, u * 0.055, L.near, light, hot);
  }

  ART.forest = {
    light: {
      dawn: {
        sky: ['#82ab95', '#dcdcb2', '#ffe8bd'],
        far: '#bccfa2',
        mid: '#6f9f7c',
        near: '#1c6147',
        water: ['#e6e3b4', '#569a73', '#0d4738'],
        frame: '#093628',
        glow: '#fff3c6',
        shade: 0
      },
      noon: {
        sky: ['#78bf97', '#c6e5ad', '#fbf5c6'],
        far: '#a1d3a2',
        mid: '#52a171',
        near: '#12694a',
        water: ['#cfecbc', '#3b9d70', '#094e3b'],
        frame: '#073b2a',
        glow: '#fffcdc',
        shade: 0
      },
      dusk: {
        sky: ['#3d6f55', '#d29b55', '#ffd88c'],
        far: '#b59c62',
        mid: '#69794c',
        near: '#1b4a37',
        water: ['#ffce84', '#5b7f57', '#0a3a2f'],
        frame: '#05291e',
        glow: '#ffe5a2',
        shade: 0.06
      },
      night: {
        sky: ['#041f1a', '#0c3f31', '#2b7256'],
        far: '#286950',
        mid: '#134f3d',
        near: '#09352a',
        water: ['#4d9a75', '#12503e', '#03261f'],
        frame: '#021712',
        glow: '#eef8cf',
        shade: 0.3
      }
    },
    far(c, w, hz, u, L) {
      const X = w * 0.43,
        at = pts => pts.map(p => [X + p[0] * u, hz + p[1] * u]),
        haze = L.sky[2],
        rock = mix(L.far, L.sky[1], 0.3),
        dim = mix(L.far, L.mid, 0.28),
        foam = mix(L.glow, '#ffffff', 0.45);
      ridge(c, w, hz, u * 0.16, 8, mix(L.far, haze, 0.6), 5, hz + 4);
      // the cliff, with a wood along the top and a river that has run out of cliff
      c.beginPath();
      smooth(
        c,
        [
          [-9, hz - u * 0.27],
          ...at([
            [-0.5, -0.31],
            [-0.36, -0.29],
            [-0.25, -0.36],
            [-0.1, -0.385],
            [0.03, -0.37],
            [0.1, -0.39],
            [0.17, -0.37],
            [0.2, -0.29],
            [0.22, -0.2],
            [0.3, -0.14],
            [0.45, -0.12]
          ]),
          [w + 9, hz - u * 0.15]
        ],
        false
      );
      c.lineTo(w + 9, hz + 4);
      c.lineTo(-9, hz + 4);
      c.closePath();
      c.fillStyle = rock;
      c.fill();
      c.beginPath();
      for (const [x, y, k] of [
        [-0.47, -0.31, 0.035],
        [-0.41, -0.3, 0.026],
        [-0.35, -0.295, 0.03],
        [-0.29, -0.34, 0.032],
        [-0.235, -0.37, 0.026],
        [-0.18, -0.38, 0.034],
        [-0.12, -0.39, 0.024],
        [-0.066, -0.385, 0.03],
        [0.062, -0.385, 0.026],
        [0.11, -0.395, 0.034],
        [0.165, -0.375, 0.028],
        [0.2, -0.32, 0.02]
      ]) {
        c.moveTo(X + (x + k) * u, hz + y * u);
        c.arc(X + x * u, hz + y * u, k * u, 0, TAU);
      }
      c.fill();
      curve(
        c,
        at([
          [-0.03, -0.37],
          [0, -0.366],
          [0.03, -0.37],
          [0.046, -0.3],
          [0.062, -0.22],
          [0.11, -0.12],
          [0.13, 0.02],
          [-0.12, 0.02],
          [-0.09, -0.1],
          [-0.05, -0.2],
          [-0.04, -0.3]
        ]),
        dim
      );
      for (const [x, y, l, k] of [
        [-0.32, -0.27, 0.16, 0.016],
        [-0.2, -0.33, 0.2, 0.02],
        [-0.12, -0.32, 0.13, 0.012],
        [0.13, -0.33, 0.17, 0.014]
      ])
        curve(
          c,
          at([
            [x, y],
            [x + k, y + 0.02],
            [x + k * 0.6, y + l * 0.6],
            [x, y + l],
            [x - k * 0.8, y + l * 0.5]
          ]),
          alpha(dim, 0.7)
        );
      c.beginPath();
      smooth(
        c,
        at([
          [-0.017, -0.3],
          [-0.015, -0.24],
          [-0.021, -0.16],
          [-0.026, -0.08],
          [-0.034, 0.01]
        ]),
        false
      );
      smooth2(
        c,
        at([
          [0.034, 0.01],
          [0.03, -0.08],
          [0.02, -0.17],
          [0.021, -0.25],
          [0.017, -0.32],
          [0.019, -0.369]
        ])
      );
      c.lineTo(X + u * 0.03, hz - u * 0.382);
      c.lineTo(X - u * 0.004, hz - u * 0.382);
      c.lineTo(X - u * 0.017, hz - u * 0.369);
      c.closePath();
      c.fillStyle = foam;
      c.fill();
      curve(
        c,
        at([
          [0.05, -0.262],
          [0.058, -0.262],
          [0.06, -0.18],
          [0.066, -0.1],
          [0.074, 0],
          [0.056, 0],
          [0.056, -0.1],
          [0.053, -0.19]
        ]),
        alpha(foam, 0.8)
      );
      line(
        c,
        at([
          [-0.004, -0.355],
          [-0.002, -0.27],
          [-0.006, -0.17],
          [-0.008, -0.07]
        ]),
        u * 0.0045,
        alpha(dim, 0.6)
      );
      line(
        c,
        at([
          [0.008, -0.36],
          [0.01, -0.3],
          [0.009, -0.23]
        ]),
        u * 0.003,
        alpha(dim, 0.5)
      );
      line(
        c,
        at([
          [0.01, -0.17],
          [0.015, -0.1],
          [0.017, -0.05]
        ]),
        u * 0.004,
        alpha(dim, 0.45)
      );
      for (const [x, y, k] of [
        [-0.03, -0.366, 0.013],
        [0.036, -0.366, 0.011]
      ])
        dot(c, X + x * u, hz + y * u, k * u, k * u, rock);
      mist(c, w, hz - u * 0.2, hz, haze, 0.8);
      for (const [a, b, k] of [
        [0.98, 0.62, 0.07],
        [0.86, 0.42, 0.1],
        [0.7, 0.2, 0.06]
      ])
        poly(
          c,
          [
            [w * a, -4],
            [w * a + u * k, -4],
            [w * b + u * k * 1.9, hz],
            [w * b, hz]
          ],
          alpha(L.glow, 0.13)
        );
      // layer after layer of wood, each with mist in its feet
      const pale = mix(L.mid, L.far, 0.6),
        lit = mix(L.far, L.glow, 0.35);
      giant(c, w * 0.62, hz, u * 0.27, u * 0.08, pale, lit);
      giant(c, w * 0.235, hz, u * 0.24, u * 0.09, pale, lit);
      canopy(c, w, hz, u * 0.17, 4, pale, lit, haze, 13, X);
      for (const [x, y, k] of [
        [-0.05, -0.03, 0.05],
        [0.03, -0.045, 0.06],
        [0.1, -0.02, 0.045],
        [-0.11, -0.012, 0.035]
      ])
        dot(c, X + x * u, hz + y * u, k * u, k * u * 0.8, alpha(foam, 0.4));
      for (const [x, k, n] of [
        [0.3, 0.17, 1],
        [0.56, 0.13, 1],
        [0.7, 0.16, -1],
        [0.765, 0.12, 1],
        [0.885, 0.17, -1]
      ])
        palm(c, x * w, hz, u * k, u * k * 0.22 * n, L.mid);
      canopy(c, w, hz, u * 0.095, 9, L.mid, mix(L.mid, L.glow, 0.32), mix(L.mid, haze, 0.5), 15, X);
      pillars(c, w, hz, u, L);
    },
    water(c, w, h, hz, u, L) {
      mirror(c, w, h, hz, u, L, 0.5, 0.006);
      streaks(c, w, h, hz, u, L);
      const r = seeded(17);
      for (let i = 0; i < w / (u * 0.03); i++) {
        const x = (i + r()) * u * 0.03,
          k = 1.4 - Math.sin((x / w) * Math.PI) * 0.7;
        for (let j = 0; j < 4; j++) {
          const hh = u * (0.02 + r() * 0.032) * k;
          blade(c, x, hz + 2, hh, (j - 1.5) * u * 0.02 * k, 0, u * 0.009, j % 2 ? L.near : mix(L.near, L.mid, 0.4));
        }
      }
      const hot = tone(L, HOT, '#ff5a30', '#a83d2e');
      for (const x of [0.055, 0.3, 0.335, 0.54, 0.71, 0.89]) bromeliad(c, x * w, hz + 1, u * 0.036, L.near, mix(L.near, L.mid, 0.4), hot);
    },
    // The giant water lily: a plate with its edge turned up, green inside and wine red outside.
    pad(c, x, y, r, o = {}) {
      const ry = r * 0.34,
        t = r * 0.095,
        y1 = y - t * 0.4,
        y2 = y + t * 0.9,
        n = o.notch === undefined ? -0.5 : o.notch;
      dot(c, x, y + r * 0.13, r * 1.04, ry * 1.08, 'rgba(2,28,20,.34)');
      c.beginPath();
      c.ellipse(x, y1, r, ry, 0, 0, Math.PI);
      c.ellipse(x, y2, r * 0.95, ry * 0.95, 0, Math.PI, 0, true);
      c.closePath();
      c.fillStyle = '#8a3a35';
      c.fill();
      c.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = 0.24 + i * 0.333;
        c.moveTo(x + Math.cos(a) * r, y1 + Math.sin(a) * ry);
        c.lineTo(x + Math.cos(a) * r * 0.95, y2 + Math.sin(a) * ry * 0.95);
      }
      c.lineWidth = Math.max(0.8, r * 0.022);
      c.strokeStyle = '#b9614f';
      c.stroke();
      oval(c, x, y1, r, ry);
      c.fillStyle = '#397a3a';
      c.fill();
      c.save();
      c.clip();
      oval(c, x, y2, r * 0.95, ry * 0.95);
      const g = c.createLinearGradient(x - r, y, x + r, y - ry);
      g.addColorStop(0, '#4a9a45');
      g.addColorStop(1, '#b3d963');
      c.fillStyle = g;
      c.fill();
      c.beginPath();
      for (let i = 0; i < 11; i++) {
        const a = n + (i * TAU) / 11;
        c.moveTo(x, y2);
        c.lineTo(x + Math.cos(a) * r * 0.95, y2 + Math.sin(a) * ry * 0.95);
      }
      c.moveTo(x + r * 0.56, y2);
      c.ellipse(x, y2, r * 0.56, ry * 0.56, 0, 0, TAU);
      c.lineWidth = Math.max(0.8, r * 0.014);
      c.strokeStyle = 'rgba(240,255,190,.36)';
      c.stroke();
      c.restore();
      oval(c, x, y1, r, ry);
      c.lineWidth = Math.max(1, r * 0.028);
      c.strokeStyle = '#cbe784';
      c.stroke();
    },
    extra(c, w, h, hz, u, L, t) {
      const X = w * 0.43,
        foam = mix(L.glow, '#ffffff', 0.45);
      c.save();
      c.setLineDash([u * 0.03, u * 0.05]);
      for (const [x, k, v] of [
        [-0.009, 0.004, 0.3],
        [0.003, 0.005, 0.36],
        [0.013, 0.003, 0.32]
      ]) {
        c.beginPath();
        c.moveTo(X + x * u, hz - u * 0.355);
        c.quadraticCurveTo(X + x * u * 0.8, hz - u * 0.2, X + x * u * 1.5, hz - u * 0.1);
        c.lineDashOffset = -t * u * v;
        c.lineWidth = u * k;
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.stroke();
      }
      c.restore();
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.16 + i / 4) % 1;
        dot(
          c,
          X + Math.sin(i * 2.4) * u * 0.045,
          hz - u * (0.055 + k * 0.05),
          u * (0.018 + k * 0.035),
          u * (0.014 + k * 0.026),
          alpha(foam, 0.34 * Math.sin(k * Math.PI))
        );
      }
      pillars(c, w, hz, u, L);
    },
    front(c, w, h, u, L, t) {
      const f = L.frame,
        f2 = mix(L.frame, L.near, 0.55),
        rib = mix(L.frame, L.near, 0.65),
        rib2 = mix(L.near, L.mid, 0.3),
        sw = i => Math.sin(t * 0.8 + i) * 0.03;
      // vines from somewhere above
      for (const [x, y, i] of [
        [u * 0.03, 0.5, 1],
        [u * 0.085, 0.3, 2],
        [w - u * 0.025, 0.42, 3]
      ]) {
        const s = Math.sin(t * 0.6 + i * 2) * u * 0.012,
          H = h * y * TE.paperPond.short(x, -4, -h * y, 0, u * 0.02, 'leaf'),
          { push } = stem(x, -4, H, 0, Math.PI, u * 0.02),
          X = k => x + u * 0.012 * Math.sin(k * 5 + i) + (s - push) * k * k;
        line(
          c,
          [0, 0.25, 0.5, 0.75, 1].map(k => [X(k), H * k - 4]),
          u * 0.006,
          f2
        );
        c.beginPath();
        for (let j = 1; j < 10; j++) {
          const k = j / 9,
            d = j % 2 ? 1 : -1,
            a = X(k),
            b = H * k - 4;
          c.moveTo(a, b);
          c.quadraticCurveTo(a + d * u * 0.026, b - u * 0.006, a + d * u * 0.027, b + u * 0.018);
          c.quadraticCurveTo(a + d * u * 0.004, b + u * 0.02, a, b);
        }
        c.fillStyle = f2;
        c.fill();
      }
      // leaves bigger than any toad, and somebody. They shut now and then, and then there is nobody
      let moved = 0;
      const big = (half, x, y, s, turn, ...rest) => {
        s *= TE.paperPond.short(x, y, s * Math.cos(turn), s * Math.sin(turn), s * (half === MONSTERA ? 0.34 : 0.13), 'leaf');
        const { push } = stem(x, y, s, 0, turn, s * (half === MONSTERA ? 0.3 : 0.13));
        if (x < u) moved = Math.max(moved, Math.abs(push) / s);
        leaf(c, half, x, y, s, turn + push / s, ...rest);
      };
      big(BANANA, -u * 0.02, h + u * 0.04, u * 0.53, 0.1 + sw(1), f2, rib2, 0.1);
      const e = t % 13,
        open = e > 10.4 || moved > 0.07 || touched.shy > t ? 0 : e % 4.3 < 0.16 ? 0.15 : 1,
        lx = Math.sin(t * 0.37) * u * 0.003,
        small = TE.paperPond.short(0, h - u * 0.24, u * 0.2, 0, u * 0.075, 'leaf');
      if (small !== 1) c.save(), c.translate(0, h - u * 0.34), c.scale(small, small), c.translate(0, u * 0.34 - h);
      curve(
        c,
        [
          [-9, h - u * 0.42],
          [u * 0.03, h - u * 0.4],
          [u * 0.066, h - u * 0.35],
          [u * 0.062, h - u * 0.3],
          [u * 0.02, h - u * 0.26],
          [-9, h - u * 0.26]
        ],
        mix(f, '#000000', 0.45)
      );
      if (open)
        for (const d of [0, 1]) {
          const x = u * (0.016 + d * 0.032),
            y = h - u * (0.338 + d * 0.005);
          dot(c, x, y, u * 0.0125, u * 0.0125 * open, '#f6e27a');
          dot(c, x + lx, y, u * 0.0045, u * 0.0095 * open, '#12201a');
          if (open === 1) dot(c, x + u * 0.004, y - u * 0.005, u * 0.003, u * 0.003, '#ffffff');
        }
      if (small !== 1) c.restore();
      big(MONSTERA, -u * 0.14, h - u * 0.4, u * 0.24, 1.15 + sw(2), f, rib, 0.06);
      big(MONSTERA, -u * 0.12, h + u * 0.01, u * 0.32, 0.4 + sw(4), f, rib, 0.06);
      big(BANANA, w + u * 0.045, h + u * 0.04, u * 0.56, -0.05 - sw(5), f2, rib2, -0.14);
      big(BANANA, w + u * 0.03, h + u * 0.04, u * 0.36, -0.3 - sw(6), f, rib, -0.14);
      big(MONSTERA, w + u * 0.14, h - u * 0.02, u * 0.32, -0.5 - sw(7), f, rib, -0.06);
      big(MONSTERA, -u * 0.06, -u * 0.05, u * 0.23, 2.3 + sw(3), f, rib, 0.06);
    }
  };
  /* ---------- the castle moat: there is a princess, and she is holding you slightly too tightly ---------- */
  // Her window, 1 wide, with (0,0) in the middle of the sill.
  function princess(c, glow, ink) {
    const arch = k => {
      c.beginPath();
      c.moveTo(-0.5 * k, 0);
      c.lineTo(-0.5 * k, -0.98);
      c.arc(0, -0.98, 0.5 * k, Math.PI, 0);
      c.lineTo(0.5 * k, 0);
      c.closePath();
    };
    arch(1.28);
    c.fillStyle = ink;
    c.fill();
    arch(1);
    c.fillStyle = glow;
    c.fill();
    c.save();
    c.clip();
    curve(
      c,
      [
        [-0.02, -1.03],
        [0.13, -0.9],
        [0.1, -0.62],
        [-0.12, -0.42],
        [-0.3, -0.12],
        [-0.5, -0.1],
        [-0.36, -0.5],
        [-0.22, -0.9]
      ],
      ink
    ); // hair
    curve(
      c,
      [
        [-0.06, -0.98],
        [0.12, -0.98],
        [0.18, -0.84],
        [0.24, -0.76],
        [0.17, -0.73],
        [0.13, -0.62],
        [0, -0.58],
        [-0.12, -0.74]
      ],
      ink
    ); // face, looking out
    curve(
      c,
      [
        [-0.06, -0.62],
        [0.08, -0.62],
        [0.14, -0.44],
        [0.2, -0.2],
        [0.3, 0.1],
        [-0.42, 0.1],
        [-0.3, -0.28],
        [-0.18, -0.46]
      ],
      ink
    ); // dress
    poly(
      c,
      [
        [-0.17, -0.95],
        [-0.24, -1.2],
        [-0.1, -1.08],
        [-0.02, -1.26],
        [0.06, -1.1],
        [0.19, -1.2],
        [0.15, -0.96]
      ],
      ink
    );
    dot(c, 0.26, -0.32, 0.12, 0.2, '#7f9a3e');
    for (const d of [-1, 1]) {
      line(
        c,
        [
          [0.26 + d * 0.05, -0.18],
          [0.26 + d * 0.11, -0.06],
          [0.26 + d * 0.07, 0.04]
        ],
        0.07,
        '#7f9a3e'
      );
      dot(c, 0.26 + d * 0.11, -0.6, 0.075, 0.075, '#9cb84f');
    }
    dot(c, 0.26, -0.5, 0.2, 0.125, '#9cb84f');
    for (const d of [-1, 1]) dot(c, 0.26 + d * 0.11, -0.61, 0.035, 0.035, ink);
    line(
      c,
      [
        [-0.16, -0.34],
        [0.06, -0.27],
        [0.38, -0.33]
      ],
      0.12,
      ink
    );
    c.restore();
    c.fillStyle = mix(ink, glow, 0.35);
    c.fillRect(-0.68, -0.02, 1.36, 0.13);
  }
  // Where the last one landed. In the old version of the story she does not kiss him, she throws him at the wall.
  function splat(c, x, y, s, col) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.rotate(0.35);
    dot(c, 0, 0, 0.2, 0.27, col);
    dot(c, 0, -0.3, 0.2, 0.15, col);
    for (const d of [-1, 1]) {
      dot(c, d * 0.13, -0.42, 0.075, 0.075, col);
      line(
        c,
        [
          [d * 0.12, -0.12],
          [d * 0.36, -0.2],
          [d * 0.42, -0.46]
        ],
        0.09,
        col
      );
      line(
        c,
        [
          [d * 0.12, 0.16],
          [d * 0.4, 0.12],
          [d * 0.36, 0.42],
          [d * 0.5, 0.5]
        ],
        0.1,
        col
      );
    }
    c.beginPath();
    for (const [x, y, d] of [
      [0.2, -0.62, 1],
      [-0.62, -0.1, -1],
      [0.62, 0.1, 1],
      [-0.12, 0.62, -1]
    ]) {
      const X = x * 1.5,
        Y = y * 1.5;
      c.moveTo(x, y);
      c.lineTo((x + X) / 2 + d * 0.07, (y + Y) / 2);
      c.lineTo((x + X) / 2 - d * 0.02, (y + Y) / 2 + 0.09);
      c.lineTo(X, Y);
    }
    c.lineWidth = 0.045;
    c.lineJoin = 'round';
    c.strokeStyle = col;
    c.stroke();
    c.restore();
  }
  function stoneOf(L) {
    return {
      stone: tone(L, '#cbc1dc', '#c08aa6', '#4c4a89'),
      lit: tone(L, '#f4eaec', '#f7c09c', '#7d7bb8'),
      dark: tone(L, '#a196c0', '#85608f', '#35346d'),
      roof: tone(L, '#5c6db3', '#4c3c84', '#232259'),
      roofLit: tone(L, '#8a9ad6', '#8a62a4', '#45468f'),
      glow: tone(L, '#fbe3a4', '#ffd779', '#ffdc84'),
      ink: tone(L, '#4a3a6e', '#3a2356', '#1c1440')
    };
  }
  // The castle, in units of u, with (0,0) where its middle meets the water.
  function castle(c, L) {
    const { stone, lit, dark, roof, roofLit, glow, ink } = stoneOf(L),
      haze = k => col => mix(col, L.sky[1], k),
      box = (x0, y0, x1, y1, col) => {
        c.fillStyle = col;
        c.fillRect(x0, y0, x1 - x0, y1 - y0);
      };
    const drum = (x, wd, top, f = q => q) => {
      box(x - wd / 2, top, x + wd / 2, 0, f(stone));
      box(x - wd / 2, top, x - wd * 0.24, 0, f(dark));
      box(x + wd * 0.18, top, x + wd / 2, 0, f(lit));
    };
    const cone = (x, hw, y, ht, f = q => q) => {
      c.beginPath();
      c.moveTo(x, y - ht);
      c.quadraticCurveTo(x + hw * 0.3, y - ht * 0.3, x + hw, y);
      c.quadraticCurveTo(x, y + hw * 0.3, x - hw, y);
      c.quadraticCurveTo(x - hw * 0.3, y - ht * 0.3, x, y - ht);
      c.fillStyle = f(roof);
      c.fill();
      c.beginPath();
      c.moveTo(x, y - ht);
      c.quadraticCurveTo(x + hw * 0.3, y - ht * 0.3, x + hw, y);
      c.quadraticCurveTo(x + hw * 0.6, y + hw * 0.12, x + hw * 0.16, y + hw * 0.15);
      c.closePath();
      c.fillStyle = f(roofLit);
      c.fill();
    };
    const teeth = (x0, x1, y, n, col) => {
      const s = (x1 - x0) / (n * 2 - 1);
      for (let i = 0; i < n; i++) box(x0 + i * 2 * s, y - s * 1.1, x0 + (i * 2 + 1) * s, y + 0.002, col);
    };
    const slit = (x, y, k = 1, col = dark) => {
      c.beginPath();
      c.roundRect(x - 0.004 * k, y - 0.012 * k, 0.008 * k, 0.024 * k, 0.004 * k);
      c.fillStyle = col;
      c.fill();
    };
    // towers at the back
    const f = haze(0.32),
      g = haze(0.12);
    drum(-0.168, 0.05, -0.2, f);
    cone(-0.168, 0.034, -0.197, 0.085, f);
    drum(0.083, 0.042, -0.235, f);
    cone(0.083, 0.029, -0.232, 0.08, f);
    drum(0.16, 0.036, -0.16, f);
    cone(0.16, 0.025, -0.157, 0.065, f);
    slit(-0.168, -0.165, 1, glow);
    slit(0.083, -0.2, 1, glow);
    // the keep, with a mark on it
    box(-0.125, -0.16, 0.12, 0, g(stone));
    box(0.09, -0.16, 0.12, 0, g(lit));
    teeth(-0.125, 0.12, -0.16, 9, g(stone));
    splat(c, 0.043, -0.128, 0.034, dark);
    // her tower
    drum(-0.045, 0.072, -0.24);
    for (const [x0, x1, x2, x3, col] of [
      [-0.103, 0.013, -0.009, -0.081, stone],
      [-0.103, -0.08, -0.066, -0.081, dark],
      [-0.011, 0.013, -0.009, -0.021, lit]
    ])
      poly(
        c,
        [
          [x0, -0.322],
          [x1, -0.322],
          [x1, -0.244],
          [x2, -0.218],
          [x3, -0.218],
          [x0, -0.244]
        ],
        col
      );
    if (L.dusk + L.night > 0.1) for (const k of [1.5, 1]) dot(c, -0.047, -0.277, 0.034 * k, 0.042 * k, alpha(glow, 0.16 * (L.dusk + L.night)));
    put(c, -0.047, -0.249, 0.042, 0, q => princess(q, glow, ink));
    cone(-0.045, 0.073, -0.318, 0.1);
    // the wall, the corner and the gate
    box(-0.28, -0.082, 0.21, 0, stone);
    teeth(-0.28, 0.2, -0.082, 19, stone);
    box(-0.28, -0.074, 0.2, -0.07, dark);
    drum(-0.28, 0.066, -0.13);
    cone(-0.28, 0.046, -0.127, 0.09);
    box(0.196, -0.15, 0.256, 0, stone);
    box(0.196, -0.15, 0.21, 0, dark);
    box(0.256, -0.15, 0.288, 0, lit);
    box(0.19, -0.158, 0.258, -0.148, stone);
    box(0.258, -0.158, 0.294, -0.148, lit);
    teeth(0.19, 0.258, -0.158, 4, stone);
    teeth(0.262, 0.294, -0.158, 2, lit);
    for (const [x, y] of [
      [-0.21, -0.042],
      [-0.14, -0.042],
      [-0.07, -0.042],
      [0, -0.042],
      [0.07, -0.042],
      [0.14, -0.042],
      [0.233, -0.1]
    ])
      slit(x, y);
    slit(-0.275, -0.095, 1, glow);
    c.beginPath();
    c.moveTo(0.262, -0.012);
    c.lineTo(0.262, -0.062);
    c.quadraticCurveTo(0.2725, -0.086, 0.283, -0.062);
    c.lineTo(0.283, -0.012);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
    poly(
      c,
      [
        [0.267, -0.012],
        [0.267, -0.05],
        [0.283, -0.056],
        [0.283, -0.012]
      ],
      glow
    );
    for (const [x, y] of [
      [-0.24, -0.026],
      [-0.175, -0.058],
      [-0.105, -0.03],
      [0.035, -0.062],
      [0.105, -0.026],
      [0.17, -0.054],
      [-0.06, -0.15],
      [-0.045, -0.19],
      [0.222, -0.05],
      [0.236, -0.128]
    ])
      box(x, y, x + 0.014, y + 0.006, mix(stone, dark, 0.5));
    box(-0.313, -0.01, 0.288, 0, dark);
    // the drawbridge, down
    const wood = tone(L, '#8a6048', '#6e4148', '#2f2850'),
      board = tone(L, '#c49670', '#c98a72', '#5a4f86');
    for (const [x0, y0, x1, y1, k] of [
      [0.291, -0.128, 0.444, -0.021, 0.0022],
      [0.284, -0.122, 0.436, -0.016, 0.0032]
    ])
      line(
        c,
        [
          [x0, y0],
          [(x0 + x1) / 2, (y0 + y1) / 2 + 0.008],
          [x1, y1]
        ],
        k,
        k > 0.003 ? ink : mix(ink, stone, 0.4)
      );
    poly(
      c,
      [
        [0.272, -0.0185],
        [0.456, -0.0185],
        [0.456, -0.012],
        [0.278, -0.012]
      ],
      board
    );
    box(0.278, -0.0125, 0.456, -0.004, wood);
    for (let i = 0; i < 10; i++) box(0.292 + i * 0.016, -0.018, 0.2935 + i * 0.016, -0.0125, wood);
  }
  // Painted to one side when the light changes, and put down twice: under the clouds, to be reflected, and again over them.
  let keep = null;
  TE.lost.on(() => (keep = null));
  function raise(c, X, hz, u, L) {
    const k = c.getTransform().a;
    if (!keep || keep.L !== L || keep.u !== u || keep.k !== k) {
      const cv = keep ? keep.cv : document.createElement('canvas');
      cv.width = Math.ceil(u * k * 0.83);
      cv.height = Math.ceil(u * k * 0.45);
      const g = cv.getContext('2d');
      g.scale(k * u, k * u);
      g.translate(0.36, 0.44);
      castle(g, L);
      keep = { cv, L, u, k };
    }
    c.drawImage(keep.cv, Math.round((X - u * 0.36) * k) / k, Math.round((hz - u * 0.44) * k) / k, keep.cv.width / k, keep.cv.height / k);
  }
  // A long thin flag with a cut in the end, blowing away from the Moon.
  function pennant(c, x, y, s, t, col, pole) {
    const q = i => Math.sin(t * 3.2 + i * 1.5 + x * 9) * s * 0.07;
    line(
      c,
      [
        [x, y + s * 1.05],
        [x, y - s * 0.06]
      ],
      Math.max(1, s * 0.07),
      pole
    );
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x - s * 0.4, y - s * 0.12 + q(0), x - s * 0.68, y + s * 0.04 + q(1));
    c.lineTo(x - s * 1.12, y + s * 0.06 + q(2));
    c.lineTo(x - s * 0.88, y + s * 0.24 + q(2));
    c.lineTo(x - s * 1.08, y + s * 0.44 + q(2));
    c.quadraticCurveTo(x - s * 0.5, y + s * 0.36 + q(1), x, y + s * 0.5);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  const FLAGS = [
    [-0.045, -0.448, 0.04],
    [-0.168, -0.309, 0.03],
    [0.083, -0.341, 0.028],
    [-0.28, -0.244, 0.032],
    [0.16, -0.246, 0.022]
  ];
  function flags(c, X, hz, u, L, t) {
    const col = tone(L, '#f2a33a', '#ffcb62', '#b98a4c'),
      pole = stoneOf(L).ink;
    for (const [x, y, s] of FLAGS) pennant(c, X + x * u, hz + y * u, s * u, t, col, pole);
  }
  function poplar(c, x, base, s, col, light) {
    c.fillStyle = col;
    c.fillRect(x - s * 0.025, base - s * 0.14, s * 0.05, s * 0.15);
    curve(
      c,
      [
        [0, -1],
        [0.1, -0.74],
        [0.15, -0.42],
        [0.1, -0.12],
        [0, -0.07],
        [-0.1, -0.12],
        [-0.15, -0.42],
        [-0.1, -0.74]
      ].map(p => [x + p[0] * s, base + p[1] * s]),
      col
    );
    curve(
      c,
      [
        [0.015, -0.92],
        [0.085, -0.7],
        [0.12, -0.42],
        [0.08, -0.2],
        [0.05, -0.42]
      ].map(p => [x + p[0] * s, base + p[1] * s]),
      alpha(light, 0.5)
    );
  }

  function swan(c, s, L) {
    const white = tone(L, '#ffffff', '#fff0e2', '#c3c2e8'),
      grey = tone(L, '#c9cde8', '#d3a3b4', '#7f7dba');
    curve(
      c,
      [
        [-0.5, -0.02],
        [-0.62, -0.34],
        [-0.3, -0.3],
        [0.1, -0.36],
        [0.36, -0.2],
        [0.34, 0],
        [0, 0.06]
      ].map(p => [p[0] * s, p[1] * s]),
      white
    );
    curve(
      c,
      [
        [-0.5, -0.02],
        [-0.5, -0.16],
        [-0.2, -0.1],
        [0.1, -0.04],
        [0.3, -0.02],
        [0, 0.06]
      ].map(p => [p[0] * s, p[1] * s]),
      grey
    );
    line(
      c,
      [
        [0.3, -0.14],
        [0.44, -0.38],
        [0.3, -0.62],
        [0.42, -0.82]
      ].map(p => [p[0] * s, p[1] * s]),
      s * 0.12,
      white
    );
    dot(c, s * 0.45, -s * 0.83, s * 0.1, s * 0.075, white);
    poly(
      c,
      [
        [0.52, -0.88],
        [0.7, -0.79],
        [0.52, -0.77]
      ].map(p => [p[0] * s, p[1] * s]),
      '#f0913a'
    );
  }

  // A stem that gets thinner: the outline of a curve.
  function taper(c, pts, w0, w1, col) {
    const n = pts.length - 1,
      side = d =>
        pts.map((p, i) => {
          const a = pts[Math.max(0, i - 1)],
            b = pts[Math.min(n, i + 1)],
            k = (d * (w0 + ((w1 - w0) * i) / n)) / 2 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
          return [p[0] - (b[1] - a[1]) * k, p[1] + (b[0] - a[0]) * k];
        });
    curve(c, side(1).concat(side(-1).reverse()), col);
  }
  // Briars, curling at the ends like the border of an old book.
  function briar(c, pts, curl, col, rib, t, seed, push = 0) {
    const [x, y, r, a0, d] = curl,
      all = pts.slice();
    for (let i = 0; i < 11; i++) {
      const a = a0 + d * i * 0.72,
        k = r * (1 - i / 12.5);
      all.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
    }
    const sway = all.map(p => [p[0] + Math.sin(t * 0.8 + seed + p[1] * 3) * p[1] * -0.012 + push * Math.pow(p[1] / y, 2), p[1]]);
    taper(c, sway, 0.017, 0.004, col);
    for (let i = 1; i < pts.length; i++) {
      const p = sway[i],
        q = sway[i + 1],
        e = i % 2 ? 1 : -1,
        a = Math.atan2(q[1] - p[1], q[0] - p[0]),
        m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
        X = Math.cos(a + e * 1.2),
        Y = Math.sin(a + e * 1.2);
      poly(
        c,
        [
          [m[0] - Math.cos(a) * 0.008, m[1] - Math.sin(a) * 0.008],
          [m[0] + X * 0.02, m[1] + Y * 0.02],
          [m[0] + Math.cos(a) * 0.008, m[1] + Math.sin(a) * 0.008]
        ],
        col
      );
      for (const [b, s] of [
        [-e * 0.9, 0.05],
        [-e * 1.75, 0.042]
      ])
        put(c, p[0], p[1], s, a + b, g => {
          curve(
            g,
            [
              [0, 0],
              [0.3, -0.3],
              [0.72, -0.24],
              [1.1, 0],
              [0.72, 0.24],
              [0.3, 0.3]
            ],
            col
          );
          line(
            g,
            [
              [0.1, 0],
              [0.9, 0]
            ],
            0.05,
            rib
          );
        });
    }
    return sway;
  }
  function rose(c, x, y, s, col, dark, light) {
    // three rings of petals, each turned a little from the last
    for (const [n, k, r, q, turn, d] of [
      [5, 0.5, 0.56, dark, 0.3, 0],
      [5, 0.36, 0.42, col, 0.95, 0.06],
      [3, 0.19, 0.32, light, 0.2, 0.12]
    ])
      for (let i = 0; i < n; i++) {
        const a = turn + (i * TAU) / n;
        dot(c, x + (d + Math.cos(a) * k) * s, y + (Math.sin(a) * k - d) * s, s * r, s * r, q);
      }
    c.beginPath();
    c.arc(x + s * 0.12, y - s * 0.12, s * 0.17, 0.6, 4.4);
    c.lineWidth = s * 0.09;
    c.strokeStyle = dark;
    c.lineCap = 'round';
    c.stroke();
    dot(c, x + s * 0.13, y - s * 0.12, s * 0.06, s * 0.06, dark);
  }

  ART.moat = {
    light: {
      dawn: {
        sky: ['#8c9cd4', '#e2bbd4', '#ffe6cb'],
        far: '#c5abcb',
        mid: '#8f88b8',
        near: '#4b5a86',
        water: ['#f2cfd2', '#8a8fc2', '#343a74'],
        frame: '#2a2b5c',
        glow: '#fff1d6',
        shade: 0
      },
      noon: {
        sky: ['#7aa4e0', '#b7ccf0', '#f7eef4'],
        far: '#b0b6e0',
        mid: '#808dc4',
        near: '#445f98',
        water: ['#e0e2f6', '#7b92cf', '#2f468c'],
        frame: '#27396f',
        glow: '#fffbe8',
        shade: 0
      },
      dusk: {
        sky: ['#383380', '#c2689c', '#ffc488'],
        far: '#b3709b',
        mid: '#785391',
        near: '#413870',
        water: ['#ffc090', '#885a9a', '#282461'],
        frame: '#1e194a',
        glow: '#ffe2ac',
        shade: 0.05
      },
      night: {
        sky: ['#10103a', '#292968', '#5c5599'],
        far: '#434180',
        mid: '#2d2c66',
        near: '#1e1e4f',
        water: ['#7d78bf', '#33336f', '#0f1036'],
        frame: '#0a0a2a',
        glow: '#fdf3d0',
        shade: 0.28
      }
    },
    far(c, w, hz, u, L) {
      const X = w * 0.345,
        r = seeded(8),
        lit = mix(L.mid, L.glow, 0.3),
        bank = X + u * 0.452;
      ridge(c, w, hz, u * 0.2, 11, mix(L.far, L.sky[2], 0.5), 4, hz + 4);
      ridge(c, w, hz, u * 0.13, 3, L.far, 6, hz + 4);
      for (let i = 0; i < 26; i++)
        poplar(c, ((i + r()) / 26) * w * 1.04 - w * 0.02, hz, u * (0.05 + r() * 0.06), mix(L.mid, L.far, 0.45), mix(L.far, L.glow, 0.3));
      raise(c, X, hz, u, L);
      if (!waving) flags(c, X, hz, u, L, 1);
      // the far side of the bridge
      for (const [x, s] of [
        [0.1, 0.13],
        [0.17, 0.1],
        [0.3, 0.15],
        [0.37, 0.12],
        [0.55, 0.14],
        [0.72, 0.11],
        [0.8, 0.15],
        [0.95, 0.12]
      ])
        if (bank + x * u < w + u * 0.05) poplar(c, bank + x * u, hz - u * 0.016, u * s, L.mid, lit);
      const land = mix(L.near, L.mid, 0.45);
      c.beginPath();
      c.moveTo(bank, hz + 2);
      c.lineTo(bank + u * 0.004, hz - u * 0.018);
      c.quadraticCurveTo(bank + u * 0.1, hz - u * 0.028, bank + u * 0.25, hz - u * 0.02);
      c.quadraticCurveTo(bank + u * 0.4, hz - u * 0.034, w + 9, hz - u * 0.026);
      c.lineTo(w + 9, hz + 2);
      c.closePath();
      c.fillStyle = land;
      c.fill();
      const K = stoneOf(L);
      c.fillStyle = K.stone;
      c.fillRect(bank, hz - u * 0.02, u * 0.034, u * 0.022);
      c.fillStyle = K.dark;
      c.fillRect(bank, hz - u * 0.006, u * 0.034, u * 0.008);
    },
    water(c, w, h, hz, u, L) {
      mirror(c, w, h, hz, u, L, 0.62, 0.008);
      streaks(c, w, h, hz, u, L);
    },
    extra(c, w, h, hz, u, L, t) {
      const X = w * 0.345;
      waving = true;
      raise(c, X, hz, u, L);
      flags(c, X, hz, u, L, t);
    },
    swim(c, w, h, hz, u, L, t) {
      const x = (((t * 0.005 + 0.42) % 1.3) - 0.15) * w,
        y = hz + u * (0.034 + Math.sin(t * 1.1) * 0.0008),
        s = u * 0.058;
      c.save();
      c.translate(x, y);
      c.save();
      c.globalAlpha = 0.28;
      c.scale(1, -1);
      swan(c, s, L);
      c.restore();
      swan(c, s, L);
      c.restore();
      dot(c, x - s * 0.05, y + s * 0.05, s * 0.62, s * 0.035, alpha(L.water[0], 0.7));
    },
    // Lily pads. Now and then one with a crown on it, and now and then a piece of the castle.
    pad(c, x, y, r, o = {}) {
      const n = o.notch === undefined ? -0.5 : o.notch,
        kind = Math.abs(Math.round(n * 2.3)) % 5;
      if (kind === 3) {
        const q = pts => pts.map(p => [x + p[0] * r, y + p[1] * r]),
          slab = (pts, col) => {
            poly(c, q(pts), col);
            c.lineWidth = r * 0.07;
            c.lineJoin = 'round';
            c.strokeStyle = col;
            c.stroke();
          };
        dot(c, x, y + r * 0.22, r * 1.06, r * 0.32, 'rgba(18,16,60,.36)');
        slab(
          [
            [-0.88, 0.1],
            [0.9, 0.1],
            [0.86, 0.34],
            [-0.84, 0.34]
          ],
          '#6b6192'
        );
        slab(
          [
            [-0.7, -0.24],
            [0.76, -0.24],
            [0.9, 0.1],
            [-0.88, 0.1]
          ],
          '#a99fc4'
        );
        curve(
          c,
          q([
            [-0.9, 0.06],
            [-0.66, -0.25],
            [-0.1, -0.27],
            [0.42, -0.22],
            [0.62, -0.06],
            [0.36, 0.03],
            [0.2, 0.1],
            [0.17, 0.22],
            [0.08, 0.25],
            [0.02, 0.13],
            [-0.18, 0.12],
            [-0.24, 0.26],
            [-0.33, 0.28],
            [-0.42, 0.15],
            [-0.6, 0.14],
            [-0.68, 0.22],
            [-0.8, 0.2]
          ]),
          '#6f9a55'
        );
        curve(
          c,
          q([
            [-0.5, -0.2],
            [-0.1, -0.23],
            [0.36, -0.19],
            [0.44, -0.1],
            [0.1, -0.06],
            [-0.3, -0.09]
          ]),
          '#9cc06a'
        );
        line(
          c,
          q([
            [0.5, 0.16],
            [0.44, 0.24],
            [0.52, 0.34]
          ]),
          r * 0.025,
          '#463c70'
        );
        return;
      }
      TE.backdrop.pad(c, x, y, r, null, { notch: n, rim: '#22554f', dark: '#33795f', light: '#94cb84' });
      if (kind) return;
      const s = r * 0.3,
        X = x + r * 0.8,
        Y = y + r * 0.06,
        p = pts => pts.map(q => [X + q[0] * s, Y + q[1] * s]);
      dot(c, X, Y + s * 0.04, s * 0.5, s * 0.16, '#22554f');
      poly(
        c,
        p([
          [-0.42, 0],
          [-0.62, -0.78],
          [-0.26, -0.46],
          [0, -1],
          [0.26, -0.46],
          [0.62, -0.78],
          [0.42, 0]
        ]),
        '#ffcf4a'
      );
      poly(
        c,
        p([
          [-0.42, 0],
          [-0.62, -0.78],
          [-0.26, -0.46],
          [-0.1, 0]
        ]),
        '#e09a2c'
      );
      dot(c, X, Y, s * 0.42, s * 0.13, '#ffcf4a');
      for (const [a, b] of [
        [-0.62, -0.8],
        [0, -1.02],
        [0.62, -0.8]
      ])
        dot(c, X + a * s, Y + b * s, s * 0.12, s * 0.12, '#fff3c4');
    },
    front(c, w, h, u, L, t) {
      const f = L.frame,
        f2 = mix(L.frame, L.near, 0.55),
        rib = mix(L.frame, L.near, 0.7),
        cols = [tone(L, '#f3d6a8', '#f2bd86', '#8d84b8'), tone(L, '#c99a78', '#b9705f', '#565090'), tone(L, '#fff1d0', '#ffe0a8', '#b5aede')],
        r = seeded(12);
      for (const d of [1, -1]) {
        const X = d > 0 ? 0 : w;
        for (let i = 0; i < 6; i++)
          blade(
            c,
            ...TE.paperPond.fit(
              X + d * u * (r() * 0.12 - 0.02),
              h + 6,
              u * (0.16 + r() * 0.24),
              d * u * (0.02 + r() * 0.07),
              Math.sin(t * 0.8 + i * 2 + d) * u * 0.006,
              u * 0.02
            ),
            f2
          );
        const short = TE.paperPond.short(X + d * u * 0.05, h, u * (d > 0 ? 0.45 : 0.52), d * u * 0.02, u * 0.06, 'leaf');
        u *= short;
        c.save();
        c.translate(X, h);
        c.scale(d * u, u);
        const k = d > 0 ? 1 : 1.16,
          m = pts => pts.map(p => [p[0], p[1] * k]),
          pushed = (x, tall) => (stem(X + d * u * x, h, u * tall * k, d * u * 0.02, 0, u * 0.014).push * d) / u;
        const A = briar(
          c,
          m([
            [-0.03, 0.04],
            [0.04, -0.06],
            [0.006, -0.16],
            [0.062, -0.255],
            [0.024, -0.35]
          ]),
          [0.062, -0.43 * k, 0.042, 2.6, 1],
          f,
          rib,
          t,
          d,
          pushed(0.03, 0.43)
        );
        const B = briar(
          c,
          m([
            [0.05, 0.04],
            [0.105, -0.05],
            [0.072, -0.13],
            [0.118, -0.2]
          ]),
          [0.105, -0.262 * k, 0.034, 0.8, -1],
          f,
          rib,
          t,
          d + 2,
          pushed(0.09, 0.262)
        );
        for (const [x, y, s] of [
          [A[3][0] + 0.004, A[3][1], 0.034],
          [B[2][0] - 0.002, B[2][1] + 0.008, 0.029],
          [A[1][0] - 0.012, A[1][1] - 0.01, 0.036]
        ]) {
          rose(c, x, y, s, ...cols);
          stem(X + d * u * x, h + u * y, u * s, 0, 0, 0, 'rose');
        }
        c.restore();
        u /= short;
      }
    }
  };

  /* ---------- the frozen lake: so quiet you can hear somebody not having a heartbeat ---------- */
  function snowOf(L) {
    return {
      snow: tone(L, '#ffffff', '#fdeeee', '#a9c8e2'),
      blue: tone(L, '#cfe6f3', '#c3c3e6', '#5f87ad'),
      pine: tone(L, '#3f7d93', '#50659c', '#143454'),
      glow: tone(L, '#ffd98f', '#ffc55e', '#ffcf6c')
    };
  }
  function pine(c, x, base, s, col, snow, blue) {
    c.fillStyle = col;
    c.fillRect(x - s * 0.03, base - s * 0.12, s * 0.06, s * 0.14);
    for (let i = 0; i < 4; i++) {
      const y = base - s * (0.07 + i * 0.2),
        H = s * (0.4 - i * 0.015),
        k = s * (0.29 - i * 0.057),
        q = (...a) => c.quadraticCurveTo(x + a[0] * k, y - a[1] * H, x + a[2] * k, y - a[3] * H),
        top = () => {
          c.beginPath();
          c.moveTo(x, y - H);
        };
      top();
      q(0.3, 0.35, 1, 0);
      q(0.7, -0.07, 0.45, 0.03);
      q(0.22, -0.1, 0, 0);
      q(-0.22, -0.1, -0.45, 0.03);
      q(-0.7, -0.07, -1, 0);
      q(-0.3, 0.35, 0, 1);
      c.fillStyle = col;
      c.fill();
      top();
      q(0.3, 0.35, 0.97, 0.02);
      q(0.72, 0.13, 0.52, 0.16);
      q(0.34, 0.02, 0.16, 0.2);
      q(-0.04, 0.36, -0.22, 0.26);
      q(-0.42, 0.1, -0.6, 0.2);
      q(-0.26, 0.42, 0, 1);
      c.fillStyle = snow;
      c.fill();
      top();
      q(-0.02, 0.5, -0.22, 0.26);
      q(-0.42, 0.1, -0.6, 0.2);
      q(-0.26, 0.42, 0, 1);
      c.fillStyle = blue;
      c.fill();
    }
  }
  // Somebody's hut, in units of u. Whoever is in there is wearing a very tall hat.
  function hut(c, L) {
    const { snow, blue, glow } = snowOf(L),
      wood = tone(L, '#a4705f', '#94606a', '#433d61'),
      dark = tone(L, '#744a48', '#5f3f5a', '#25233f'),
      box = (x0, y0, x1, y1, col) => {
        c.fillStyle = col;
        c.fillRect(x0, y0, x1 - x0, y1 - y0);
      };
    line(
      c,
      [
        [-0.064, -0.004],
        [0.05, -0.004],
        [0.062, -0.012]
      ],
      0.006,
      dark
    );
    box(-0.036, -0.136, -0.024, -0.08, dark);
    box(-0.039, -0.139, -0.021, -0.132, snow);
    poly(
      c,
      [
        [-0.052, -0.008],
        [-0.052, -0.064],
        [0, -0.104],
        [0.052, -0.064],
        [0.052, -0.008]
      ],
      wood
    );
    poly(
      c,
      [
        [-0.052, -0.008],
        [-0.052, -0.064],
        [-0.043, -0.071],
        [-0.043, -0.008]
      ],
      dark
    );
    for (const x of [-0.029, -0.011, 0.007, 0.025, 0.043]) box(x, -0.09 + Math.abs(x) * 0.7, x + 0.0014, -0.008, alpha(dark, 0.55));
    box(-0.038, -0.054, -0.016, -0.008, dark);
    dot(c, -0.0195, -0.03, 0.0016, 0.0016, glow);
    box(-0.01, -0.066, 0.044, -0.02, dark);
    box(-0.0055, -0.0615, 0.0395, -0.0245, touched.hut === 0 ? mix(dark, '#0a1626', 0.45) : glow);
    curve(
      c,
      [
        [-0.0005, -0.02],
        [0.002, -0.031],
        [0.01, -0.0355],
        [0.0245, -0.0355],
        [0.032, -0.031],
        [0.034, -0.02]
      ],
      dark
    );
    dot(c, 0.0172, -0.0385, 0.0068, 0.0066, dark);
    curve(
      c,
      [
        [0.0092, -0.0405],
        [0.0104, -0.0445],
        [0.0132, -0.0545],
        [0.0212, -0.0545],
        [0.024, -0.0445],
        [0.0252, -0.0405],
        [0.0172, -0.0395]
      ],
      dark
    );
    dot(c, 0.0172, -0.0568, 0.0044, 0.0042, dark);
    line(
      c,
      [
        [0.0098, -0.0425],
        [0.0172, -0.0412],
        [0.0246, -0.0425]
      ],
      0.0013,
      glow
    );
    line(
      c,
      [
        [0.052, -0.03],
        [0.07, -0.05],
        [0.084, -0.056]
      ],
      0.0022,
      dark
    );
    curve(
      c,
      [
        [-0.011, -0.08],
        [-0.002, -0.0855],
        [0.007, -0.081],
        [0.012, -0.086],
        [0.012, -0.074],
        [0.007, -0.079],
        [-0.002, -0.0745]
      ],
      snow
    );
    curve(
      c,
      [
        [-0.068, -0.054],
        [-0.036, -0.088],
        [0, -0.118],
        [0.038, -0.09],
        [0.07, -0.056],
        [0.064, -0.049],
        [0.05, -0.056],
        [0.026, -0.076],
        [0, -0.095],
        [-0.026, -0.076],
        [-0.05, -0.055],
        [-0.062, -0.047]
      ],
      snow
    );
    curve(
      c,
      [
        [-0.068, -0.054],
        [-0.036, -0.088],
        [-0.006, -0.114],
        [-0.012, -0.1],
        [-0.036, -0.078],
        [-0.052, -0.06],
        [-0.062, -0.047]
      ],
      blue
    );
  }
  // Curtains of light: each is one long wave, brightest along its lower edge.
  function aurora(c, w, hz, u, a) {
    if (a > 0.02)
      for (const [y, ht, col, p, q] of [
        [0.36, 0.3, '#7f6bf0', 2.2, 0.9],
        [0.5, 0.34, '#46e0b4', 0, 1],
        [0.62, 0.24, '#58d6e8', 4.1, 1.3]
      ]) {
        const edge = x =>
          hz * y + Math.sin(x * 5.2 * q + p + clock * 0.03) * u * 0.045 + Math.sin(x * 11 * q + p * 2 - clock * 0.02) * u * 0.016 - x * u * 0.1;
        for (let i = 0; i < 7; i++) {
          const k = ht * u * Math.pow((i + 1) / 7, 1.6);
          c.beginPath();
          for (let j = 0; j <= 30; j++) c.lineTo((j / 30) * (w + 18) - 9, edge(j / 30));
          for (let j = 30; j >= 0; j--) c.lineTo((j / 30) * (w + 18) - 9, edge(j / 30) - k * (0.78 + 0.22 * Math.sin(j * 0.55 + p * 3)));
          c.closePath();
          c.fillStyle = alpha(col, 0.07 * a);
          c.fill();
        }
      }
  }

  // The hole in the ice, in shares of the width and of the depth of the lake.
  const HOLE = [
    [0.31, 0.27],
    [0.35, 0.15],
    [0.44, 0.125],
    [0.53, 0.09],
    [0.62, 0.14],
    [0.69, 0.23],
    [0.675, 0.36],
    [0.6, 0.42],
    [0.52, 0.47],
    [0.42, 0.435],
    [0.345, 0.39]
  ];
  ART.frozen = {
    // Drawn a little smaller than the hole, because the water is lower than the ice.
    pool(c, w, h, hz, u) {
      const at = k => HOLE.map(p => [(0.5 + (p[0] - 0.5) * k) * w, hz + (0.28 + (p[1] - 0.28) * k) * (h - hz) + u * 0.012]);
      smooth(c, at(0.95));
    },
    open: HOLE,
    light: {
      dawn: {
        sky: ['#97bee3', '#d8ddf0', '#ffe7d8'],
        far: '#c8d6e9',
        mid: '#94b1cf',
        near: '#5a7fa8',
        water: ['#f8eeea', '#b9d4e8', '#82a9cf'],
        frame: '#2b517a',
        glow: '#fff6e8',
        shade: 0
      },
      noon: {
        sky: ['#74b9e6', '#bae0f3', '#f1fafb'],
        far: '#c1ddeb',
        mid: '#87b5d1',
        near: '#4b84a8',
        water: ['#f3fbfd', '#bbdeed', '#86bcd9'],
        frame: '#235a80',
        glow: '#ffffff',
        shade: 0
      },
      dusk: {
        sky: ['#5b7cc0', '#bdaedc', '#ffd6c8'],
        far: '#b2b3d9',
        mid: '#7d8cbe',
        near: '#4d6299',
        water: ['#fde0dc', '#abb9e0', '#6b87c4'],
        frame: '#283b70',
        glow: '#fff0de',
        shade: 0.03
      },
      night: {
        sky: ['#050f28', '#0e2b52', '#28597f'],
        far: '#38628c',
        mid: '#214871',
        near: '#133256',
        water: ['#6b9aba', '#2c5680', '#10294d'],
        frame: '#061730',
        glow: '#eef7ff',
        shade: 0.22
      }
    },
    far(c, w, hz, u, L) {
      const { snow, blue, pine: green } = snowOf(L),
        r = seeded(5),
        haze = L.sky[2];
      aurora(c, w, hz, u, L.night);
      ridge(c, w, hz, u * 0.24, 14, mix(L.far, haze, 0.55), 4, hz + 4);
      ridge(c, w, hz, u * 0.15, 6, mix(L.far, haze, 0.15), 6, hz + 4);
      for (let i = 0; i < 24; i++)
        pine(
          c,
          ((i + r()) / 24) * w * 1.06 - w * 0.03,
          hz,
          u * (0.08 + r() * 0.05),
          mix(L.mid, L.far, 0.45),
          mix(snow, L.far, 0.55),
          mix(blue, L.far, 0.6)
        );
      for (let i = 0; i < 13; i++) {
        const x = ((i + r() * 0.7) / 13) * w * 1.06 - w * 0.02,
          k = Math.abs(x / w - 0.6) < 0.24 ? 0.55 : 1;
        pine(c, x, hz, u * (0.13 + r() * 0.05) * k, mix(green, L.far, 0.35), mix(snow, L.far, 0.25), mix(blue, L.far, 0.3));
      }
      for (const [x, s] of [
        [0.02, 0.27],
        [0.215, 0.19],
        [0.115, 0.245],
        [0.94, 0.2],
        [0.995, 0.25]
      ])
        pine(c, x * w, hz + u * 0.004, u * s, green, snow, blue);
      put(c, w * 0.69, hz + u * 0.004, u * 1.24, 0, g => hut(g, L));
      const top = [];
      for (let i = -1; i < 15; i++) top.push([(i / 13) * w, hz - u * (0.004 + r() * 0.014)]);
      c.beginPath();
      smooth(c, top, false);
      c.lineTo(w * 1.1, hz + 2);
      c.lineTo(-w * 0.1, hz + 2);
      c.closePath();
      c.fillStyle = snow;
      c.fill();
    },
    water(c, w, h, hz, u, L) {
      const D = h - hz,
        { snow, blue, glow } = snowOf(L),
        P = pts => pts.map(p => [p[0] * w, hz + p[1] * D]),
        deep = [tone(L, '#3f86aa', '#5165a6', '#0d2c50'), tone(L, '#1d587f', '#33437f', '#051833')];
      mirror(c, w, h, hz, u, L, 0.3, 0.002);
      for (const [x, k] of [
        [0.1, 0.1],
        [0.25, 0.04],
        [0.62, 0.14],
        [0.8, 0.05],
        [1.02, 0.1]
      ])
        poly(
          c,
          [
            [x * w, hz],
            [(x + k) * w, hz],
            [(x + k) * w - D * 0.9, h],
            [x * w - D * 0.9, h]
          ],
          alpha(L.glow, 0.13 - L.night * 0.06)
        );
      // where somebody has been skating
      c.lineWidth = Math.max(1, u * 0.0028);
      c.strokeStyle = alpha(snow, 0.65);
      for (const [x, y, k, a, b] of [
        [0.2, 0.3, 0.16, 0.2, 2.4],
        [0.21, 0.33, 0.16, 0.3, 2.3],
        [0.84, 0.72, 0.2, 3.4, 5.8],
        [0.85, 0.755, 0.2, 3.5, 5.7],
        [0.12, 0.84, 0.13, 3.6, 6.1]
      ]) {
        c.beginPath();
        c.ellipse(x * w, hz + y * D, k * u, k * u * 0.3, 0, a, b);
        c.stroke();
      }
      for (const d of [-1, 1]) {
        c.beginPath();
        c.ellipse(w * 0.285 + d * u * 0.042, hz + D * 0.8, u * 0.042, u * 0.016, d * 0.1, 0, TAU);
        c.stroke();
      }
      // the hole: the cut edge of the ice, then the water a little lower down
      const hole = P(HOLE);
      c.beginPath();
      smooth(c, hole);
      c.fillStyle = tone(L, '#a5d8ea', '#b7bbe6', '#4a86ad');
      c.fill();
      c.lineWidth = u * 0.008;
      c.strokeStyle = snow;
      c.stroke();
      c.save();
      c.clip();
      c.translate(0, u * 0.018);
      c.beginPath();
      smooth(c, hole);
      const g = c.createLinearGradient(0, hz + D * 0.1, 0, hz + D * 0.5);
      g.addColorStop(0, deep[0]);
      g.addColorStop(1, deep[1]);
      c.fillStyle = g;
      c.fill();
      for (const [x, y, k] of [
        [0.4, 0.2, 0.05],
        [0.6, 0.19, 0.06],
        [0.36, 0.31, 0.05],
        [0.63, 0.31, 0.04],
        [0.5, 0.15, 0.04]
      ])
        dot(c, x * w, hz + y * D, k * u, u * 0.0022, alpha(L.glow, 0.4));
      c.restore();
      for (const [x, y, k] of [
        [0.375, 0.25, 0.02],
        [0.65, 0.25, 0.026],
        [0.6, 0.35, 0.015]
      ]) {
        curve(
          c,
          [
            [-1, 0.1],
            [-0.5, -0.4],
            [0.6, -0.35],
            [1, 0.1],
            [0.3, 0.5]
          ].map(p => [x * w + p[0] * k * u, hz + y * D + p[1] * k * u * 0.6 + u * 0.005]),
          tone(L, '#7fbdd8', '#8b93cc', '#33648c')
        );
        curve(
          c,
          [
            [-1, 0.1],
            [-0.5, -0.4],
            [0.6, -0.35],
            [1, 0.1],
            [0.3, 0.5]
          ].map(p => [x * w + p[0] * k * u, hz + y * D + p[1] * k * u * 0.6]),
          snow
        );
      }
      // cracks run out from it, wide at the hole and gone at the far end
      for (const [k, pts] of [
        [
          1,
          [
            [0.68, 0.28],
            [0.72, 0.325],
            [0.745, 0.305],
            [0.79, 0.35],
            [0.83, 0.37],
            [0.87, 0.35],
            [0.93, 0.38]
          ]
        ],
        [
          0.6,
          [
            [0.745, 0.305],
            [0.765, 0.24],
            [0.81, 0.2],
            [0.83, 0.15]
          ]
        ],
        [
          0.6,
          [
            [0.83, 0.37],
            [0.845, 0.45],
            [0.89, 0.5],
            [0.9, 0.56]
          ]
        ],
        [
          1,
          [
            [0.34, 0.37],
            [0.29, 0.43],
            [0.25, 0.42],
            [0.2, 0.5],
            [0.13, 0.54],
            [0.08, 0.62]
          ]
        ],
        [
          0.6,
          [
            [0.25, 0.42],
            [0.225, 0.34],
            [0.17, 0.31],
            [0.15, 0.26]
          ]
        ],
        [
          1.3,
          [
            [0.55, 0.46],
            [0.585, 0.57],
            [0.63, 0.62],
            [0.65, 0.74],
            [0.71, 0.84],
            [0.72, 0.97]
          ]
        ],
        [
          0.8,
          [
            [0.63, 0.62],
            [0.7, 0.64],
            [0.74, 0.7],
            [0.8, 0.7]
          ]
        ],
        [
          1.1,
          [
            [0.415, 0.43],
            [0.375, 0.55],
            [0.385, 0.66],
            [0.34, 0.78],
            [0.35, 0.9]
          ]
        ]
      ]) {
        const q = P(pts);
        for (const [dy, col] of [
          [0.0045, alpha(L.water[2], 0.55)],
          [0, snow]
        ]) {
          c.beginPath();
          c.moveTo(q[0][0] - u * 0.005 * k, q[0][1] + dy * u);
          q.slice(1).forEach((p, i) => c.lineTo(p[0] - u * 0.003 * k * (1 - (i + 1) / (q.length - 1)), p[1] + dy * u));
          for (let i = q.length - 2; i >= 0; i--)
            c.lineTo(q[i][0] + u * 0.0035 * k * (1 - i / (q.length - 1)), q[i][1] + (dy + 0.0025 * k * (1 - i / (q.length - 1))) * u);
          c.closePath();
          c.fillStyle = col;
          c.fill();
        }
      }
      // drifts, the light from the hut, and a small hole with a line down it
      for (const [x, y, k] of [
        [0.06, 0.16, 0.13],
        [0.47, 0.035, 0.07],
        [0.93, 0.1, 0.12],
        [0.985, 0.66, 0.12],
        [0.02, 0.4, 0.08]
      ]) {
        dot(c, x * w - u * 0.006, hz + y * D + u * 0.006, k * u, k * u * 0.13, blue);
        dot(c, x * w, hz + y * D, k * u, k * u * 0.12, snow);
      }
      if (L.dusk + L.night > 0.1 && touched.hut !== 0)
        poly(
          c,
          [
            [w * 0.69 - u * 0.007, hz + u * 0.006],
            [w * 0.69 + u * 0.049, hz + u * 0.006],
            [w * 0.69 + u * 0.085, hz + u * 0.06],
            [w * 0.69 - u * 0.02, hz + u * 0.06]
          ],
          alpha(glow, 0.34 * (L.dusk + L.night))
        );
      const hx = w * 0.69 + u * 0.1045;
      dot(c, hx, hz + u * 0.02, u * 0.022, u * 0.007, snow);
      dot(c, hx, hz + u * 0.021, u * 0.016, u * 0.0046, deep[1]);
      line(
        c,
        [
          [hx, hz - u * 0.065],
          [hx, hz + u * 0.02]
        ],
        Math.max(0.8, u * 0.0016),
        alpha(deep[1], 0.8)
      );
    },
    extra(c, w, h, hz, u, L, t) {
      const col = tone(L, '#ffffff', '#f3e4ea', '#8fabc9'),
        r = seeded(33);
      clock = t;
      for (let i = 0; i < 6; i++) {
        const k = (t * 0.085 + i / 6) % 1;
        dot(
          c,
          w * 0.69 - u * (0.037 + k * k * 0.09 - Math.sin(k * 9 + i) * 0.004),
          hz - u * (0.176 + k * 0.12),
          u * (0.007 + k * 0.02),
          u * (0.006 + k * 0.015),
          alpha(col, 0.6 * (1 - k))
        );
      }
      for (let i = 0; i < 22; i++) {
        const v = 0.5 + r(),
          x = (r() + t * -0.008 * v + Math.sin(t * 0.5 + i) * 0.006) % 1,
          y = (r() + t * 0.028 * v) % 1;
        dot(c, ((x + 1) % 1) * w, y * h * 0.96, u * 0.0024 * v, u * 0.0024 * v, alpha(col, 0.8));
      }
    },
    // Floes, and now and then a drift of snow.
    pad(c, x, y, r, o = {}) {
      const n = o.notch === undefined ? -0.5 : o.notch,
        k = Math.abs(Math.round(n * 2.3)) % 3,
        d = k ? r : -r,
        q = pts => pts.map(p => [x + p[0] * d, y + p[1] * r]);
      dot(c, x, y + r * 0.16, r * 1.05, r * 0.34, 'rgba(10,44,84,.3)');
      if (k === 2) {
        curve(
          c,
          q([
            [-1.02, 0.14],
            [-0.86, -0.06],
            [-0.5, -0.22],
            [-0.02, -0.3],
            [0.4, -0.27],
            [0.76, -0.12],
            [1.03, 0.13],
            [0.66, 0.29],
            [0, 0.34],
            [-0.62, 0.3]
          ]),
          '#fafdff'
        );
        curve(
          c,
          q([
            [-1.02, 0.14],
            [-0.86, -0.06],
            [-0.68, -0.02],
            [-0.5, 0.12],
            [-0.1, 0.2],
            [0.36, 0.2],
            [0.86, 0.22],
            [0.5, 0.32],
            [0, 0.34],
            [-0.62, 0.3]
          ]),
          '#c3deef'
        );
        dot(c, x + d * 0.9, y + r * 0.2, r * 0.13, r * 0.1, '#c3deef');
        dot(c, x + d * 0.92, y + r * 0.18, r * 0.11, r * 0.08, '#fafdff');
        return;
      }
      const top = [
        [-1, 0.0],
        [-0.8, -0.19],
        [-0.36, -0.3],
        [0.2, -0.33],
        [0.7, -0.23],
        [1, -0.04],
        [0.86, 0.15],
        [0.42, 0.28],
        [-0.12, 0.32],
        [-0.66, 0.21]
      ];
      c.save();
      c.translate(0, r * 0.13);
      curve(c, q(top), '#5e9fc6');
      c.translate(0, -r * 0.06);
      curve(c, q(top), '#93c9e2');
      c.restore();
      curve(c, q(top), '#dcf0f9');
      curve(
        c,
        q([
          [-0.72, -0.1],
          [-0.34, -0.26],
          [0.2, -0.29],
          [0.66, -0.2],
          [0.92, -0.04],
          [0.76, 0.1],
          [0.3, 0.17],
          [-0.1, 0.14],
          [-0.4, 0.02]
        ]),
        '#ffffff'
      );
      line(
        c,
        q([
          [-0.86, 0.06],
          [-0.6, 0.1],
          [-0.46, 0.2]
        ]),
        r * 0.022,
        '#93c9e2'
      );
      line(
        c,
        q([
          [-0.6, 0.1],
          [-0.42, 0.07]
        ]),
        r * 0.018,
        '#93c9e2'
      );
    },
    front(c, w, h, u, L, t) {
      const f = L.frame,
        f2 = mix(L.frame, L.near, 0.5),
        { snow, blue } = snowOf(L),
        head = mix('#7a5230', f, 0.3),
        R = seeded(31),
        sw = i => Math.sin(t * 0.8 + i) * u * 0.006,
        cold = mix(blue, L.near, 0.25);
      for (const side of [0, 1]) {
        const X = side ? w : 0,
          d = side ? -1 : 1;
        for (let i = 0; i < 7; i++) {
          const x = X + d * (R() * u * 0.14 - u * 0.02),
            y = h + 6,
            [, , hh, l, s] = TE.paperPond.fit(x, y, u * (0.2 + R() * 0.3), d * u * (0.03 + R() * 0.09), sw(i + side * 4), u * 0.02);
          const tip = blade(c, x, y, hh, l, s, u * 0.02, i % 3 ? f : f2);
          if (i % 2 === 0) continue;
          const on = (k, o) => [2 * k * (1 - k) * l * 0.25 + k * k * tip + x - d * o, y - 2 * k * (1 - k) * hh * 0.55 - k * k * hh];
          curve(
            c,
            [on(0.93, 0), on(0.84, u * 0.008), on(0.7, u * 0.012), on(0.57, u * 0.009), on(0.5, 0), on(0.62, -u * 0.002), on(0.8, -u * 0.001)],
            snow
          );
        }
        for (let [a, k, l] of side
          ? [
              [0.05, 0.42, 0.02],
              [0.11, 0.3, 0.04]
            ]
          : [
              [0.05, 0.46, 0.03],
              [0.105, 0.33, 0.05]
            ]) {
          const x = X + d * u * a,
            s = sw(side * 3 + k * 9),
            short = TE.paperPond.short(x, h + 4, u * k, d * u * l);
          k *= short;
          l *= short;
          const tip = x + cattail(c, x, h + 4, u * k, d * u * l, s, f, head),
            cap = 1 - stem.last.bare; // it falls off with the head
          if (cap < 0.1) continue;
          dot(c, tip, h + 4 - u * k + u * 0.004, u * k * 0.036 * cap, u * k * 0.03 * cap, snow);
          dot(c, tip + u * k * 0.008, h + 4 - u * k - u * 0.006, u * k * 0.022 * cap, u * k * 0.022 * cap, snow);
        }
        curve(
          c,
          [
            [X - d * u * 0.1, h + 20],
            [X - d * u * 0.1, h - u * 0.07],
            [X + d * u * 0.03, h - u * 0.062],
            [X + d * u * 0.11, h - u * 0.028],
            [X + d * u * 0.19, h - u * 0.008],
            [X + d * u * 0.24, h + 20]
          ],
          cold
        );
        curve(
          c,
          [
            [X - d * u * 0.1, h - u * 0.03],
            [X - d * u * 0.1, h - u * 0.072],
            [X + d * u * 0.03, h - u * 0.064],
            [X + d * u * 0.11, h - u * 0.03],
            [X + d * u * 0.18, h - u * 0.008],
            [X + d * u * 0.08, h - u * 0.018]
          ],
          snow
        );
        // a bough across the corner, with icicles
        c.save();
        c.translate(X, side && TE.paperBank ? TE.paperBank.bough(u) : u * (side ? 0.335 : 0.215));
        c.scale(d * u, u);
        c.rotate(Math.sin(t * 0.7 + side) * 0.012);
        c.beginPath();
        c.moveTo(-0.05, -0.01);
        c.quadraticCurveTo(0.07, -0.005, 0.178, 0.1);
        for (const [x, y, X, Y] of [
          [0.142, 0.072, 0.138, 0.108],
          [0.108, 0.05, 0.1, 0.088],
          [0.074, 0.034, 0.064, 0.072],
          [0.04, 0.022, 0.028, 0.06],
          [0.004, 0.016, -0.01, 0.052],
          [-0.03, 0.01, -0.05, 0.05]
        ]) {
          c.quadraticCurveTo(x + 0.012, y + 0.012, x, y);
          c.quadraticCurveTo(x - 0.001, y + 0.026, X, Y);
        }
        c.closePath();
        c.fillStyle = f2;
        c.fill();
        for (const [x, y, l] of [
          [0.014, 0.012, 0.08],
          [0.05, 0.02, 0.05],
          [0.084, 0.034, 0.085],
          [0.118, 0.052, 0.045]
        ]) {
          poly(
            c,
            [
              [x - 0.0055, y],
              [x + 0.0055, y],
              [x, y + l]
            ],
            alpha(cold, 0.95)
          );
          poly(
            c,
            [
              [x, y],
              [x + 0.0055, y],
              [x, y + l]
            ],
            alpha(snow, 0.95)
          );
        }
        curve(
          c,
          [
            [-0.05, -0.03],
            [-0.01, -0.032],
            [0.03, -0.018],
            [0.06, -0.02],
            [0.09, -0.001],
            [0.12, 0.012],
            [0.15, 0.046],
            [0.162, 0.072],
            [0.14, 0.062],
            [0.1, 0.032],
            [0.05, 0.014],
            [-0.05, 0.004]
          ],
          snow
        );
        curve(
          c,
          [
            [-0.05, -0.01],
            [0.0, -0.008],
            [0.05, 0.002],
            [0.1, 0.02],
            [0.14, 0.054],
            [0.1, 0.034],
            [0.05, 0.015],
            [-0.05, 0.005]
          ],
          cold
        );
        c.restore();
      }
    }
  };

  /* ---------- the mountain: you can see your old pond from here ---------- */
  function rockOf(L) {
    return {
      dark: tone(L, '#56637f', '#514e6e', '#1a2944'),
      lit: tone(L, '#8d9ab0', '#b98578', '#384d72'),
      snow: tone(L, '#ffffff', '#ffd5b0', '#b4cae4'),
      blue: tone(L, '#c0d5ea', '#9f8fb8', '#54749d')
    };
  }
  // A peak: shadow side, sunny side, and snow with a torn hem on both.
  function peak(c, x, base, ht, wd, K) {
    const P = pts => pts.map(p => [x + p[0] * wd, base + p[1] * ht]);
    poly(
      c,
      P([
        [-1.1, 0.02],
        [-0.72, -0.3],
        [-0.6, -0.34],
        [-0.38, -0.62],
        [-0.28, -0.64],
        [-0.06, -0.97],
        [0, -1],
        [0.09, -0.9],
        [0.26, -0.66],
        [0.33, -0.64],
        [0.5, -0.42],
        [0.66, -0.36],
        [1.1, 0.02]
      ]),
      K.dark
    );
    poly(
      c,
      P([
        [0, -1],
        [0.09, -0.9],
        [0.26, -0.66],
        [0.33, -0.64],
        [0.5, -0.42],
        [0.66, -0.36],
        [1.1, 0.02],
        [0.1, 0.02],
        [0.2, -0.16],
        [0.04, -0.34],
        [0.13, -0.5],
        [-0.03, -0.66],
        [0.04, -0.82]
      ]),
      K.lit
    );
    poly(
      c,
      P([
        [0, -1],
        [-0.06, -0.97],
        [-0.28, -0.64],
        [-0.33, -0.63],
        [-0.35, -0.55],
        [-0.26, -0.58],
        [-0.2, -0.47],
        [-0.12, -0.6],
        [-0.03, -0.66],
        [0.04, -0.82]
      ]),
      K.blue
    );
    poly(
      c,
      P([
        [0, -1],
        [0.09, -0.9],
        [0.26, -0.66],
        [0.31, -0.55],
        [0.24, -0.6],
        [0.19, -0.46],
        [0.11, -0.6],
        [0.07, -0.52],
        [-0.03, -0.66],
        [0.04, -0.82]
      ]),
      K.snow
    );
  }
  // Nobody knows how it got up there. It has no plans to come down.
  function goat(c, L) {
    const coat = tone(L, '#fffaf0', '#ffe8d2', '#b3c0d8'),
      back = tone(L, '#c9cfdd', '#c69c9c', '#5f7396'),
      horn = tone(L, '#4a4f63', '#47405a', '#1d2a45');
    line(
      c,
      [
        [-0.3, -0.6],
        [-0.3, -0.36],
        [-0.06, 0]
      ],
      0.1,
      back
    );
    line(
      c,
      [
        [0.24, -0.6],
        [0.2, -0.3],
        [0.1, 0]
      ],
      0.1,
      back
    );
    curve(
      c,
      [
        [-0.52, -0.7],
        [-0.42, -0.88],
        [-0.1, -0.9],
        [0.25, -0.93],
        [0.46, -0.84],
        [0.46, -0.6],
        [0.2, -0.48],
        [-0.1, -0.46],
        [-0.42, -0.5]
      ],
      coat
    );
    curve(
      c,
      [
        [-0.52, -0.7],
        [-0.4, -0.72],
        [-0.1, -0.6],
        [0.3, -0.6],
        [0.2, -0.48],
        [-0.1, -0.46],
        [-0.42, -0.5]
      ],
      back
    );
    line(
      c,
      [
        [-0.36, -0.62],
        [-0.4, -0.38],
        [-0.12, 0]
      ],
      0.105,
      coat
    );
    line(
      c,
      [
        [0.36, -0.62],
        [0.3, -0.32],
        [0.03, 0]
      ],
      0.105,
      coat
    );
    for (const x of [-0.11, -0.02, 0.08]) dot(c, x, -0.005, 0.055, 0.04, horn);
    line(
      c,
      [
        [0.36, -0.82],
        [0.46, -1],
        [0.54, -1.12]
      ],
      0.24,
      coat
    );
    curve(
      c,
      [
        [0.44, -1.16],
        [0.56, -1.27],
        [0.7, -1.2],
        [0.86, -1.06],
        [0.82, -0.98],
        [0.68, -1.01],
        [0.52, -1.02]
      ],
      coat
    );
    poly(
      c,
      [
        [0.66, -1.02],
        [0.78, -1.0],
        [0.68, -0.84]
      ],
      coat
    );
    for (const [x, k] of [
      [0.5, 0.85],
      [0.58, 1]
    ])
      line(
        c,
        [
          [x, -1.22],
          [x - 0.03, -1.42 * (0.9 + k * 0.1)],
          [x - 0.2, -1.58 * (0.9 + k * 0.1)],
          [x - 0.36, -1.54 * (0.9 + k * 0.1)]
        ],
        0.075 * k,
        horn
      );
    dot(c, 0.43, -1.16, 0.1, 0.04, back, 0.5);
    dot(c, 0.66, -1.13, 0.026, 0.03, horn);
    line(
      c,
      [
        [-0.5, -0.8],
        [-0.6, -0.92]
      ],
      0.09,
      coat
    );
  }
  function billow(c, set, col, dx = 0, dy = 0, k = 1) {
    c.beginPath();
    for (const [x, y, r] of set) {
      c.moveTo(x + dx + r * k, y + dy);
      c.arc(x + dx, y + dy, r * k, 0, TAU);
    }
    c.fillStyle = col;
    c.fill();
  }

  ART.tarn = {
    light: {
      dawn: {
        sky: ['#2a5ea9', '#8bb6dd', '#ffdcc2'],
        far: '#b9b8cf',
        mid: '#8087a8',
        near: '#4b556f',
        water: ['#f0d6cb', '#3a7fae', '#0c325a'],
        frame: '#232d44',
        glow: '#fff0d8',
        shade: 0
      },
      noon: {
        sky: ['#1454aa', '#55a3df', '#d6f0fb'],
        far: '#b5c8dc',
        mid: '#7b8fae',
        near: '#48566f',
        water: ['#c4e8f4', '#1f7db6', '#082c5a'],
        frame: '#1e2a41',
        glow: '#ffffff',
        shade: 0
      },
      dusk: {
        sky: ['#132a66', '#6b7fba', '#ffbb8c'],
        far: '#a58fa8',
        mid: '#6a6785',
        near: '#3c405a',
        water: ['#ffba95', '#3f6594', '#0a2147'],
        frame: '#181c34',
        glow: '#ffe2bc',
        shade: 0.05
      },
      night: {
        sky: ['#030a1e', '#0a2043', '#264e78'],
        far: '#3b5577',
        mid: '#24385a',
        near: '#14233d',
        water: ['#5a8bb1', '#143d64', '#041328'],
        frame: '#050c1b',
        glow: '#f2f8ff',
        shade: 0.28
      }
    },
    far(c, w, hz, u, L) {
      const r = seeded(21),
        K = rockOf(L),
        ch = hz - u * 0.135,
        haze = k => Object.fromEntries(Object.entries(K).map(([n, v]) => [n, mix(v, L.sky[2], k)])),
        X = w * 0.475;
      // so high up that the stars are out by day
      const s = seeded(9);
      for (let i = 0; i < 46; i++) {
        const y = s(),
          a = (1 - y) * 0.75 * (1 - L.night);
        dot(c, s() * w, y * hz * 0.6, 0.5 + s() * 0.7, 0.5 + s() * 0.7, alpha('#ffffff', a));
      }
      // a sea of cloud, with other people's mountains sticking out of it
      for (const [x, ht, wd] of [
        [0.3, 0.13, 0.1],
        [0.41, 0.19, 0.13],
        [0.55, 0.12, 0.1],
        [0.68, 0.1, 0.11],
        [0.8, 0.13, 0.13],
        [0.92, 0.1, 0.1]
      ])
        peak(c, x * w, ch + u * 0.03, u * ht, u * wd, haze(0.6));
      const lit = mix(L.sky[2], tone(L, '#ffffff', '#fff0dc', '#8fb0d0'), 0.7),
        dim = mix(L.sky[2], tone(L, '#9fc2e0', '#a78fb8', '#1f3f66'), 0.55),
        row = (y, k, n) => {
          const set = [];
          for (let i = 0; i < n; i++) set.push([((i + r() * 0.8) / n) * w * 1.1 - w * 0.05, y + r() * k * 0.5, k * (0.7 + r() * 0.7)]);
          billow(c, set, lit);
          c.fillStyle = mix(lit, dim, 0.5);
          c.fillRect(0, y + k * 0.4, w, hz - y);
          billow(c, set, mix(lit, dim, 0.5), -k * 0.22, k * 0.3, 0.92);
        };
      row(ch + u * 0.01, u * 0.016, 34);
      row(ch + u * 0.034, u * 0.024, 24);
      // a hole in it, and home at the bottom of the hole
      const Y = ch + u * 0.07,
        q = pts => pts.map(p => [X + p[0] * u, Y + p[1] * u]),
        grass = mix(tone(L, '#79b77c', '#8f9a74', '#23514f'), L.sky[1], 0.28),
        wood = mix(tone(L, '#3f8a62', '#57705f', '#143b3f'), L.sky[1], 0.2);
      curve(
        c,
        q([
          [-0.15, 0.01],
          [-0.11, -0.026],
          [-0.02, -0.036],
          [0.08, -0.032],
          [0.145, -0.012],
          [0.15, 0.03],
          [0, 0.05],
          [-0.13, 0.04]
        ]),
        grass
      );
      curve(
        c,
        q([
          [0.03, -0.034],
          [0.09, -0.03],
          [0.145, -0.012],
          [0.12, 0.0],
          [0.05, -0.016]
        ]),
        mix(grass, '#f4e6a0', 0.3)
      );
      for (const [x, y, k] of [
        [-0.115, -0.004, 0.009],
        [-0.1, -0.012, 0.011],
        [-0.084, -0.006, 0.009],
        [-0.03, -0.022, 0.008],
        [-0.018, -0.018, 0.009],
        [0.108, 0.0, 0.009],
        [0.12, 0.006, 0.008]
      ])
        dot(c, X + x * u, Y + y * u, k * u, k * u, wood);
      dot(c, X + u * 0.018, Y + u * 0.006, u * 0.046, u * 0.012, mix(tone(L, '#3f9f95', '#e0a487', '#4f8f95'), L.sky[1], 0.15));
      dot(c, X + u * 0.012, Y + u * 0.008, u * 0.036, u * 0.0075, mix(tone(L, '#2f8a86', '#7c8a86', '#1c5a63'), L.sky[1], 0.1));
      const hx = X - u * 0.058,
        hy = Y + u * 0.0;
      poly(
        c,
        [
          [hx - u * 0.01, hy],
          [hx - u * 0.01, hy - u * 0.011],
          [hx, hy - u * 0.02],
          [hx + u * 0.01, hy - u * 0.011],
          [hx + u * 0.01, hy]
        ],
        tone(L, '#f6ecd0', '#d9b09a', '#2c4a5c')
      );
      poly(
        c,
        [
          [hx - u * 0.013, hy - u * 0.009],
          [hx, hy - u * 0.021],
          [hx + u * 0.013, hy - u * 0.009]
        ],
        tone(L, '#c5584a', '#8f4a4d', '#1a2f45')
      );
      c.fillStyle = tone(L, '#5f93a5', '#ffd779', '#ffdc84');
      c.fillRect(hx - u * 0.004, hy - u * 0.007, u * 0.006, u * 0.005);
      const cx = X + u * 0.083,
        cy = Y + u * 0.013,
        cow = tone(L, '#ffffff', '#ffeedd', '#c3d2e2'),
        ink = tone(L, '#2b3340', '#3a2f42', '#0c1a2c');
      c.fillStyle = cow;
      c.fillRect(cx - u * 0.009, cy - u * 0.0105, u * 0.018, u * 0.0075);
      for (const x of [-0.0085, -0.005, 0.003, 0.0065]) c.fillRect(cx + x * u, cy - u * 0.004, u * 0.002, u * 0.005);
      c.fillRect(cx + u * 0.008, cy - u * 0.0135, u * 0.006, u * 0.005);
      c.fillStyle = ink;
      c.fillRect(cx - u * 0.006, cy - u * 0.0105, u * 0.005, u * 0.004);
      c.fillRect(cx + u * 0.002, cy - u * 0.008, u * 0.005, u * 0.005);
      c.fillRect(cx + u * 0.012, cy - u * 0.011, u * 0.002, u * 0.0025);
      const lip = [
        [-0.17, 0.02, 0.03],
        [-0.13, 0.038, 0.026],
        [-0.085, 0.046, 0.024],
        [-0.035, 0.055, 0.026],
        [0.02, 0.052, 0.024],
        [0.07, 0.056, 0.026],
        [0.12, 0.04, 0.026],
        [0.165, 0.018, 0.03],
        [-0.2, -0.01, 0.028],
        [0.2, -0.012, 0.026]
      ].map(p => [X + p[0] * u, Y + p[1] * u, p[2] * u]);
      billow(c, lip, lit);
      billow(c, lip, mix(lit, dim, 0.5), -u * 0.005, u * 0.008, 0.92);
      row(ch + u * 0.125, u * 0.034, 17);
      // our own mountains, coming up out of the lake
      const near = haze(0.12);
      peak(c, w * -0.04, hz + 2, u * 0.3, u * 0.2, haze(0.28));
      peak(c, w * 0.115, hz + 2, u * 0.43, u * 0.25, near);
      peak(c, w * 0.29, hz + 2, u * 0.16, u * 0.13, near);
      peak(c, w * 0.885, hz + 2, u * 0.13, u * 0.13, haze(0.28));
      peak(c, w * 1.02, hz + 2, u * 0.37, u * 0.2, near);
      // the needle
      const nx = w * 0.625,
        N = pts => pts.map(p => [nx + p[0] * u, hz + p[1] * u]);
      poly(
        c,
        N([
          [-0.05, 0.004],
          [-0.036, -0.06],
          [-0.028, -0.07],
          [-0.02, -0.15],
          [-0.013, -0.16],
          [-0.009, -0.245],
          [0.009, -0.25],
          [0.014, -0.18],
          [0.021, -0.17],
          [0.026, -0.09],
          [0.036, -0.08],
          [0.052, 0.004]
        ]),
        near.dark
      );
      poly(
        c,
        N([
          [0.001, -0.248],
          [0.009, -0.25],
          [0.014, -0.18],
          [0.021, -0.17],
          [0.026, -0.09],
          [0.036, -0.08],
          [0.052, 0.004],
          [0.012, 0.004],
          [0.016, -0.05],
          [0.004, -0.1],
          [0.008, -0.16]
        ]),
        near.lit
      );
      put(c, nx, hz - u * 0.247, u * 0.05, 0, g => goat(g, L));
    },
    water(c, w, h, hz, u, L) {
      mirror(c, w, h, hz, u, L, 0.6, 0.004);
      streaks(c, w, h, hz, u, L, 34);
      const K = rockOf(L),
        r = seeded(41);
      for (let i = 0; i < w / (u * 0.022); i++) {
        const x = (i + r()) * u * 0.022,
          e = Math.abs(x / w - 0.47),
          k = u * (0.006 + r() * 0.01) * (0.45 + e * 2.6);
        poly(
          c,
          [
            [x - k * 1.5, hz + u * 0.005],
            [x - k * 0.9, hz - k * 0.9],
            [x + k * 0.4, hz - k * 1.2],
            [x + k * 1.5, hz + u * 0.005]
          ],
          K.dark
        );
        poly(
          c,
          [
            [x, hz - k * 1.05],
            [x + k * 0.4, hz - k * 1.2],
            [x + k * 1.5, hz + u * 0.005],
            [x + k * 0.3, hz + u * 0.005]
          ],
          K.lit
        );
      }
    },
    // Wisps of cloud, coming over the edge to have a look at the water.
    extra(c, w, h, hz, u, L, t) {
      for (let i = 0; i < 4; i++) {
        const k = ((i * 0.31 + t * (0.006 + i * 0.0014)) % 1.3) - 0.15,
          x = k * w,
          y = hz + (h - hz) * (0.06 + i * 0.13),
          r = u * (0.13 + i * 0.035);
        for (const [dx, dy, q] of [
          [-0.5, 0.02, 0.5],
          [0, 0, 0.75],
          [0.55, 0.03, 0.45]
        ])
          dot(c, x + dx * r, y + dy * r, r * q, r * q * 0.13, alpha(mix(L.sky[2], '#ffffff', 0.6), 0.2));
      }
    },
    // Flat grey stones, a bit of lichen on each, warm on top by the afternoon.
    pad(c, x, y, r, o = {}) {
      const n = o.notch || 0,
        q = seeded(Math.round(Math.abs(n) * 97) + 5),
        edge = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          k = 0.9 + q() * 0.16;
        edge.push([Math.cos(a) * r * k, Math.sin(a) * r * 0.33 * k]);
      }
      const at = (dy, k = 1) => edge.map(e => [x + e[0] * k, y + e[1] * k + dy]);
      c.beginPath();
      c.ellipse(x, y + r * 0.11, r * 1.08, r * 0.37, 0, 0, TAU);
      c.fillStyle = 'rgba(6,18,38,.34)';
      c.fill();
      curve(c, at(r * 0.1), '#4d5768');
      curve(c, at(0), '#8b96a6');
      curve(
        c,
        edge.map(e => [x + e[0] * 0.8 + r * 0.1, y + e[1] * 0.72 - r * 0.03]),
        '#aab4c0'
      );
      for (let i = 0; i < 6; i++) {
        const a = q() * TAU,
          d = 0.45 + q() * 0.4,
          k = r * (0.03 + q() * 0.05);
        dot(c, x + Math.cos(a) * r * d, y + Math.sin(a) * r * 0.31 * d, k, k * 0.45, i % 3 ? '#c9b85a' : '#7f9a5c');
      }
      line(
        c,
        [
          [x - r * 0.5, y + r * 0.12],
          [x - r * 0.2, y + r * 0.06],
          [x - r * 0.05, y + r * 0.15]
        ],
        Math.max(1, r * 0.014),
        '#677284'
      );
    },
    // Boulders at either side, a cairn that says somebody was here, and small blue flowers that did not ask anybody.
    front(c, w, h, u, L, t) {
      const K = rockOf(L),
        dark = mix(L.frame, K.shade || '#3b465c', 0.35),
        mid = mix(dark, '#8b96a6', 0.22),
        stone = (x, y, a, b, k = mid) => {
          curve(
            c,
            [
              [x - a, y + b * 0.3],
              [x - a * 0.8, y - b * 0.6],
              [x - a * 0.1, y - b],
              [x + a * 0.7, y - b * 0.7],
              [x + a, y + b * 0.2],
              [x, y + b * 0.6]
            ],
            dark
          );
          curve(
            c,
            [
              [x - a * 0.2, y - b * 0.8],
              [x + a * 0.55, y - b * 0.62],
              [x + a * 0.8, y - b * 0.05],
              [x + a * 0.2, y - b * 0.2]
            ],
            k
          );
        };
      const U = u;
      stone(-u * 0.01, h + u * 0.02, u * 0.2, u * 0.16);
      stone(u * 0.17, h + u * 0.035, u * 0.11, u * 0.085);
      u = U * TE.paperPond.short(w, h, U * 0.17, 0, U * 0.17, 'thing');
      stone(w + u * 0.01, h + u * 0.02, u * 0.19, u * 0.19);
      stone(w - u * 0.19, h + u * 0.04, u * 0.1, u * 0.08);
      u = U * TE.paperPond.short(U * 0.055, h - U * 0.1, U * 0.2, 0, U * 0.05, 'thing');
      let y = h - U * 0.125,
        lean = stem(u * 0.055, y, u * 0.2, 0, 0, u * 0.034, 'stones').push; // nobody used any glue
      for (const [a, b] of [
        [0.062, 0.026],
        [0.05, 0.022],
        [0.041, 0.02],
        [0.03, 0.017],
        [0.019, 0.013]
      ]) {
        stone(u * 0.055 + (((a * 40) % 1) - 0.5) * u * 0.008 + lean * Math.pow(Math.max(0, h - u * 0.125 - y) / (u * 0.14), 1.6), y, a * u, b * u);
        y -= b * u * 1.5;
      }
      u = U;
      const r = seeded(17);
      for (let i = 0; i < 16; i++) {
        const side = i % 2,
          x = side ? w - r() * u * 0.24 : u * 0.1 + r() * u * 0.17,
          y0 = h + 4,
          [, , hh] = TE.paperPond.fit(x, y0, u * (0.05 + r() * 0.07), 0, 0, u * 0.012),
          lean = (side ? -1 : 1) * hh * 0.16,
          sw = Math.sin(t * 0.9 + i) * u * 0.004 + stem(x, y0, hh, lean, 0, u * 0.008).push;
        c.beginPath();
        c.moveTo(x, y0);
        c.quadraticCurveTo(x, y0 - hh * 0.6, x + sw + lean, y0 - hh);
        c.lineWidth = Math.max(1.4, u * 0.0045);
        c.strokeStyle = dark;
        c.lineCap = 'round';
        c.stroke();
        if (i % 3) {
          const fx = x + sw + lean,
            k = u * 0.0085;
          for (let p = 0; p < 5; p++)
            dot(c, fx + Math.cos((p / 5) * TAU) * k, y0 - hh + Math.sin((p / 5) * TAU) * k, k * 0.72, k * 0.72, mix('#4f7be0', dark, L.night * 0.5));
          dot(c, fx, y0 - hh, k * 0.5, k * 0.5, '#f4e08a');
        }
      }
    }
  };

  for (const id of ['forest', 'moat', 'frozen', 'tarn'])
    for (const hook of ['far', 'water', 'extra', 'swim', 'front', 'pad']) {
      const fn = ART[id][hook];
      if (fn)
        ART[id][hook] = (c, ...rest) => {
          c.save();
          fn(c, ...rest);
          c.restore();
        };
    }
  TE._b = { leaf, MONSTERA, BANANA, crown, giant, palm, princess, splat, castle, put, swan, rose, briar, pine, hut, goat, peak };
})(typeof window !== 'undefined' ? window : globalThis);
