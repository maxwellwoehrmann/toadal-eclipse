/* Toadal Eclipse: what is behind it.
   When your tongue reaches something for the first time you see it through a round glass (moments.js), and behind it is the
   sky that belongs at that height. Each of these is painted once, in a circle one unit wide with (0,0) in the middle, so
   everything is a share of the glass. No outlines back here: the dark lines belong to the thing itself.
   at: where the thing stands and how large it is. fly: where the one with the bent wing sits, and lick: the way your tongue goes
   up it, both on the thing itself, which is 40 units wide (see props.js). from: where your tongue comes from. Near the
   ground that is just outside the glass; from higher up you can see how far down that is, so it starts as a thread, and via is
   the way round it takes. dark: the sky is black, so the thing needs a pale edge.
   still: does not rock. on: what it rocks on, if not the ground (its own middle, or whatever it hangs from). */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, seeded, TAU } = TE.draw;

  /* ---------- a few large pieces of paper ---------- */
  function sky(c, ...cols) {
    const g = c.createLinearGradient(0, -1, 0, 1);
    cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q));
    c.fillStyle = g;
    c.fillRect(-1.1, -1.1, 2.2, 2.2);
  }
  function blob(c, col, x, y, rx, ry = rx, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
    c.fillStyle = col;
    c.fill();
  }
  function cut(c, col, pts) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  function curve(c, col, pts) {
    c.beginPath();
    smooth(c, pts);
    c.fillStyle = col;
    c.fill();
  }
  function stroke(c, col, w, pts) {
    c.beginPath();
    smooth(c, pts, false);
    c.lineWidth = w;
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = col;
    c.stroke();
  }
  // From here down, one colour.
  const ground = (c, col, y) => {
    c.fillStyle = col;
    c.fillRect(-1.1, y, 2.2, 2.2);
  };
  const hill = (c, col, x, y, w, h) => blob(c, col, x, y + h, w, h);
  // A small cloud, flat underneath.
  function puff(c, x, y, k, col = 'rgba(255,255,255,.75)') {
    c.beginPath();
    for (const p of [
      [-0.2, -0.05, 0.1],
      [-0.06, -0.12, 0.14],
      [0.12, -0.09, 0.12],
      [0.24, -0.03, 0.07]
    ]) {
      c.moveTo(x + (p[0] + p[2]) * k, y + p[1] * k);
      c.arc(x + p[0] * k, y + p[1] * k, p[2] * k, 0, TAU);
    }
    c.rect(x - 0.24 * k, y - 0.08 * k, 0.5 * k, 0.09 * k);
    c.fillStyle = col;
    c.fill();
  }
  function stars(c, n, seed, low = 1, col = '#fff6d6') {
    const r = seeded(seed);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 0.98,
        x = Math.cos(a) * d,
        y = Math.sin(a) * d,
        z = 0.006 + r() * r() * 0.012;
      if (y < low) blob(c, col, x, y, z);
    }
  }
  function glint(c, x, y, r, col = '#fffbe6') {
    c.beginPath();
    c.moveTo(x, y - r);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4,
        b = a - TAU / 8;
      c.quadraticCurveTo(x + Math.cos(b) * r * 0.14, y + Math.sin(b) * r * 0.14, x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.fillStyle = col;
    c.fill();
  }
  // A clump of grass, a blade at a time.
  function grass(c, col, x0, x1, y, h, n, seed) {
    const r = seeded(seed);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + r() * 0.8) / n) * (x1 - x0),
        w = 0.022 + r() * 0.02,
        t = h * (0.55 + r() * 0.6),
        b = (r() - 0.5) * h * 0.7;
      c.moveTo(x - w, y);
      c.quadraticCurveTo(x + b * 0.2, y - t * 0.6, x + b, y - t);
      c.quadraticCurveTo(x + w + b * 0.3, y - t * 0.5, x + w, y);
    }
    c.fillStyle = col;
    c.fill();
  }
  const pines = (c, col, y, h, n, seed) => {
    const r = seeded(seed);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const x = -1.05 + (2.1 * (i + r() * 0.6)) / n,
        t = h * (0.7 + r() * 0.5);
      c.moveTo(x, y - t);
      c.lineTo(x + t * 0.24, y + 0.02);
      c.lineTo(x - t * 0.24, y + 0.02);
    }
    c.fillStyle = col;
    c.fill();
  };
  // The Earth, from a long way up: a corner of it, or all of it, with your pond on it somewhere.
  function earth(c, x, y, r, o = {}) {
    if (o.air !== 0) {
      const a = o.air || 0.05,
        g = c.createRadialGradient(x, y, r, x, y, r + a);
      g.addColorStop(0, 'rgba(150,226,255,.95)');
      g.addColorStop(0.35, 'rgba(96,180,244,.5)');
      g.addColorStop(1, 'rgba(60,130,220,0)');
      blob(c, g, x, y, r + a);
    }
    blob(c, '#3f97dd', x, y, r);
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.clip();
    c.translate(x, y);
    c.scale(r, r);
    for (const p of o.land || [
      [-0.5, -0.62, 0.34, 0.26],
      [0.18, -0.4, 0.36, 0.3],
      [-0.3, 0.2, 0.3, 0.42],
      [0.62, 0.24, 0.28, 0.22]
    ])
      curve(c, '#6db54c', [
        [p[0] - p[2], p[1] - p[3] * 0.2],
        [p[0] - p[2] * 0.3, p[1] - p[3]],
        [p[0] + p[2] * 0.8, p[1] - p[3] * 0.6],
        [p[0] + p[2], p[1] + p[3] * 0.4],
        [p[0] + p[2] * 0.1, p[1] + p[3] * 0.5],
        [p[0] - p[2] * 0.2, p[1] + p[3]],
        [p[0] - p[2] * 0.8, p[1] + p[3] * 0.6]
      ]);
    for (const p of o.cloud || [
      [-0.62, -0.3, -0.1, -0.44],
      [0.1, 0.02, 0.62, -0.1],
      [-0.44, 0.5, 0.06, 0.6]
    ])
      stroke(c, 'rgba(255,255,255,.85)', o.white || 0.07, [
        [p[0], p[1]],
        [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2 - 0.05 / Math.max(1, r * r)],
        [p[2], p[3]]
      ]);
    // it is night over there
    if (o.night !== 0) blob(c, 'rgba(8,16,44,.42)', 0.5, 0.42, 1.06);
    c.restore();
  }
  // Fields, from above, and a pond in one of them that you know.
  function fields(c, y, pond) {
    const F = ['#a9cc6a', '#dcc766', '#86b85a', '#c6d67c', '#74a854', '#e6d583', '#98c266'],
      row = [0, 0.09, 0.24, 0.46, 0.8];
    let k = 0;
    for (let i = 0; i < 4; i++) {
      const a = y + row[i],
        b = y + row[i + 1],
        n = 9 - i * 2;
      for (let j = -n; j < n; j++) {
        const at = (u, z) => [((u + (i % 2) * 0.5) / n) * (0.9 + (z - y) * 2.4), z];
        cut(c, F[(k = (k + 3 + ((i * j) & 1)) % F.length)], [at(j, a), at(j + 1, a), at(j + 1, b + 0.01), at(j, b + 0.01)]);
      }
    }
    if (pond) blob(c, '#5fb4bd', pond[0], pond[1], pond[2], pond[2] * 0.42);
  }

  /* ---------- the way up ---------- */
  const NEAR = [-0.42, 1.2, 1],
    V = {
      daisy: {
        back(c) {
          sky(c, '#83d2e2', '#c6ecdc', '#eef6c8');
          for (const p of [
            [-0.62, -0.5, 0.2],
            [0.66, -0.32, 0.26],
            [0.3, -0.76, 0.12]
          ])
            blob(c, 'rgba(255,255,226,.35)', ...p);
          grass(c, '#a5cf78', -1.05, 1.05, 1.05, 1.5, 13, 5);
          grass(c, '#7fb95f', -1.05, 1.05, 1.05, 1.05, 14, 9);
          // somebody else who lives down here
          blob(c, '#2b2430', 0.725, 0.03, 0.035);
          blob(c, '#d8403c', 0.7, 0.09, 0.07, 0.062);
          for (const p of [
            [0.68, 0.07],
            [0.73, 0.11],
            [0.7, 0.125]
          ])
            blob(c, '#2b2430', p[0], p[1], 0.013);
          hill(c, '#5f9f4c', 0, 0.72, 1.3, 0.5);
        },
        at: [0.06, 0.2, 1.32],
        fly: [0, -14.6],
        lick: [
          [-2.6, 14],
          [-5.4, 1],
          [-1, -13]
        ]
      },
      gnome: {
        back(c) {
          sky(c, '#8fd3dc', '#dff0cf');
          puff(c, -0.55, -0.52, 0.8);
          puff(c, 0.62, -0.7, 0.55);
          for (let i = 0; i < 9; i++) blob(c, '#6fae5e', -1.05 + i * 0.26, 0.06 + (i % 2) * 0.05, 0.22);
          ground(c, '#6fae5e', 0.08);
          for (let i = 0; i < 8; i++) {
            const x = -0.98 + i * 0.27;
            cut(c, '#fbf4e0', [
              [x, -0.02],
              [x + 0.075, -0.12],
              [x + 0.15, -0.02],
              [x + 0.15, 0.6],
              [x, 0.6]
            ]);
          }
          c.fillStyle = '#e6dcc0';
          c.fillRect(-1.1, 0.09, 2.2, 0.075);
          c.fillRect(-1.1, 0.36, 2.2, 0.075);
          hill(c, '#8cc763', 0, 0.5, 1.5, 0.7);
          grass(c, '#a9d877', -0.98, -0.5, 0.86, 0.2, 5, 3);
          grass(c, '#a9d877', 0.55, 1, 0.8, 0.2, 5, 8);
        },
        at: [0.06, 0.18, 1.34],
        fly: [1, -18.4],
        lick: [
          [-9.6, 13],
          [-9.4, 0],
          [-2.4, -13.6]
        ]
      },
      cattail: {
        back(c) {
          sky(c, '#7cc6da', '#d3ecd9', '#f3efc4');
          puff(c, 0.5, -0.56, 0.9);
          hill(c, '#9cc79b', -0.5, 0, 0.8, 0.3);
          hill(c, '#86b98d', 0.62, 0.04, 0.8, 0.3);
          ground(c, '#6db8b8', 0.24);
          for (const p of [
            [-0.7, 0.36, 0.3],
            [0.5, 0.43, 0.36],
            [-0.3, 0.56, 0.22],
            [0.74, 0.62, 0.2]
          ])
            stroke(c, 'rgba(232,250,244,.6)', 0.016, [
              [p[0] - p[2] / 2, p[1]],
              [p[0] + p[2] / 2, p[1]]
            ]);
          for (const p of [
            [-0.86, 0.6, 0.02],
            [-0.7, 0.36, 0.05],
            [0.86, 0.5, -0.04],
            [0.72, 0.78, -0.02]
          ]) {
            stroke(c, '#5d9f74', 0.022, [
              [p[0], 1.05],
              [p[0] + p[2], p[1] - 0.6]
            ]);
            blob(c, '#7b6a4c', p[0] + p[2] * 0.95, p[1] - 0.52, 0.035, 0.11);
          }
          hill(c, '#4f9163', 0, 0.86, 1.2, 0.4);
        },
        at: [0.04, 0.2, 1.36],
        fly: [3.8, -18.8],
        lick: [
          [-4, 15],
          [-3, 2],
          [1.6, -14]
        ]
      },
      giraffe: {
        back(c) {
          // nobody knows where it found this either
          sky(c, '#8ccfd6', '#e9efc2', '#ffe2a0');
          blob(c, 'rgba(255,248,214,.8)', -0.56, -0.42, 0.16);
          hill(c, '#c9b98a', -0.4, 0.3, 0.9, 0.26);
          stroke(c, '#7d8248', 0.04, [
            [0.7, 0.5],
            [0.71, 0.1],
            [0.6, -0.12]
          ]);
          stroke(c, '#7d8248', 0.028, [
            [0.71, 0.14],
            [0.82, -0.1]
          ]);
          for (const p of [
            [0.72, -0.16, 0.36, 0.085],
            [0.58, -0.22, 0.2, 0.07],
            [0.86, -0.24, 0.2, 0.07]
          ])
            blob(c, '#8f9a52', ...p);
          ground(c, '#dcbf69', 0.44);
          hill(c, '#cfae58', 0.3, 0.6, 1.2, 0.5);
          grass(c, '#f0d98a', -1, -0.4, 0.9, 0.3, 7, 4);
          grass(c, '#f0d98a', 0.4, 1, 0.94, 0.34, 8, 7);
        },
        at: [0.08, 0.24, 1.36],
        fly: [-0.6, -17.4],
        lick: [
          [-11, 14],
          [-8.6, 1],
          [-3.4, -12.4]
        ]
      },
      oak: {
        back(c) {
          sky(c, '#74c0dc', '#cfeadf');
          puff(c, -0.6, -0.62, 1);
          puff(c, 0.64, -0.38, 0.7);
          hill(c, '#a9cfa4', 0.5, 0.18, 0.9, 0.4);
          hill(c, '#93c48c', -0.56, 0.24, 0.9, 0.4);
          fields(c, 0.42, null);
          // a green roof, and next to it a pond
          c.fillStyle = '#f6ecc9';
          c.fillRect(-0.75, 0.43, 0.13, 0.09);
          cut(c, '#1f5c50', [
            [-0.79, 0.44],
            [-0.685, 0.35],
            [-0.58, 0.44]
          ]);
          blob(c, '#5fb4bd', -0.5, 0.6, 0.16, 0.055);
          hill(c, '#7db65c', 0.1, 0.72, 1.2, 0.5);
        },
        at: [0.08, 0.16, 1.36],
        from: [-0.52, 0.6, 0.08],
        fly: [-0.6, -17.6],
        lick: [
          [-9, 11],
          [-13.4, 0],
          [-6, -14]
        ]
      },
      redwood: {
        back(c) {
          // everybody else in this forest is below you
          sky(c, '#a5d3d6', '#e6f0da', '#f2f2dc');
          blob(c, 'rgba(255,250,214,.7)', 0.6, -0.55, 0.2);
          pines(c, '#b4d2c2', 0.36, 0.36, 15, 3);
          ground(c, '#b4d2c2', 0.34);
          blob(c, 'rgba(244,250,238,.75)', -0.3, 0.42, 1, 0.1);
          pines(c, '#8bbaa0', 0.62, 0.42, 12, 8);
          ground(c, '#8bbaa0', 0.6);
          blob(c, 'rgba(238,247,234,.6)', 0.4, 0.68, 0.9, 0.08);
          pines(c, '#5f9a7c', 0.92, 0.42, 9, 21);
          ground(c, '#5f9a7c', 0.9);
        },
        at: [0.06, 0.12, 1.46],
        from: [0.5, 0.72, 0.05],
        via: [-0.12, 0.92],
        still: true,
        fly: [0, -18.2],
        lick: [
          [-5.4, 13],
          [-6.6, 0],
          [-1.8, -14]
        ]
      },
      eiffel: {
        back(c) {
          sky(c, '#8fb6d8', '#f3cdbd', '#fbe5bd');
          puff(c, -0.6, -0.4, 0.8, 'rgba(255,240,232,.8)');
          puff(c, 0.66, -0.6, 0.6, 'rgba(255,240,232,.8)');
          // up on its hill
          hill(c, '#a7a7bd', -0.62, 0.22, 0.5, 0.3);
          blob(c, '#c3c0d0', -0.62, 0.16, 0.075, 0.1);
          for (const x of [-0.74, -0.5]) blob(c, '#c3c0d0', x, 0.21, 0.035, 0.05);
          c.fillStyle = '#c3c0d0';
          c.fillRect(-0.78, 0.2, 0.32, 0.08);
          const r = seeded(6);
          for (const [y, col, roof, lit] of [
            [0.38, '#b9a9b4', '#8f8ca8', 0],
            [0.6, '#dcc7b2', '#76809c', 1]
          ])
            for (let x = -1.05; x < 1.05;) {
              const w = 0.15 + r() * 0.1,
                h = 0.1 + r() * 0.12;
              cut(c, roof, [
                [x, y - h],
                [x + 0.03, y - h - 0.09],
                [x + w - 0.03, y - h - 0.09],
                [x + w, y - h]
              ]);
              c.fillStyle = col;
              c.fillRect(x, y - h, w, h + 0.4);
              if (lit) {
                c.fillStyle = '#ffe9a8';
                for (let i = 0; i < 2; i++) if (r() > 0.35) c.fillRect(x + 0.03 + i * 0.07, y - h + 0.05, 0.03, 0.05);
              }
              x += w;
            }
          ground(c, '#86a978', 0.76);
        },
        at: [0.06, 0.16, 1.42],
        from: [0.56, 0.66, 0.04],
        via: [-0.1, 0.93],
        on: [0, -14],
        fly: [0, -18.6],
        lick: [
          [-9.4, 14],
          [-6, 1],
          [-2.4, -11.6]
        ]
      },
      cloud: {
        back(c) {
          sky(c, '#4fa9d6', '#a9dcec', '#e2f3ea');
          puff(c, 0.6, -0.62, 0.7);
          puff(c, -0.72, -0.28, 0.6);
          hill(c, '#a7cdbf', -0.5, 0.36, 0.8, 0.2);
          fields(c, 0.46, [0.5, 0.6, 0.075]);
          puff(c, -0.6, 0.6, 0.5, 'rgba(255,255,255,.5)');
        },
        at: [0.08, 0.02, 1.38],
        from: [0.5, 0.6, 0.03],
        via: [-0.16, 0.86],
        on: [0, 0],
        fly: [-3, -17.4],
        lick: [
          [-13, 5],
          [-13.6, -4],
          [-6, -14]
        ]
      },
      andes: {
        back(c) {
          sky(c, '#2f78b4', '#8fc8e2', '#e4f3f4');
          for (const [x, y, w, h] of [
            [-0.68, 0.7, 0.5, 0.82],
            [0.8, 0.7, 0.52, 0.72]
          ]) {
            cut(c, '#9dbdd4', [
              [x - w, y],
              [x, y - h],
              [x + w, y]
            ]);
            cut(c, '#eef7fa', [
              [x, y - h],
              [x + w * 0.42, y - h * 0.58],
              [x + w * 0.2, y - h * 0.62],
              [x + w * 0.04, y - h * 0.46],
              [x - w * 0.16, y - h * 0.62],
              [x - w * 0.36, y - h * 0.64]
            ]);
          }
          ground(c, '#dceaf0', 0.64);
          hill(c, '#c3d6e2', 0.4, 0.74, 1, 0.4);
          // very cold
          blob(c, '#6fa9c4', -0.6, 0.8, 0.24, 0.07);
          blob(c, '#d5edf4', -0.55, 0.785, 0.1, 0.02);
        },
        at: [0.1, 0.18, 1.36],
        from: [0.62, 0.72, 0.03],
        via: [-0.06, 0.95],
        fly: [-2, -18.8],
        lick: [
          [-12, 14],
          [-9.6, 0],
          [-7.4, -13.4]
        ]
      },
      plane: {
        back(c) {
          sky(c, '#1f5f9e', '#5fb0dc', '#c9e9f2');
          for (const [y, col, n, k] of [
            [0.5, '#d9ecf3', 7, 0.2],
            [0.68, '#f3fafb', 6, 0.26],
            [0.92, '#ffffff', 5, 0.3]
          ]) {
            for (let i = 0; i < n; i++)
              blob(c, col, -1 + (2.1 * (i + 0.4)) / n, y + ((i * 7) % 3) * 0.035, k * (0.8 + ((i * 5) % 3) * 0.16), k * 0.62);
            ground(c, col, y);
          }
          for (const p of [
            [-0.5, 0.72, 0.3],
            [0.55, 0.76, 0.26],
            [0.1, 0.92, 0.3]
          ])
            stroke(c, '#cfe3ec', 0.03, [
              [p[0] - p[2] / 2, p[1] + 0.03],
              [p[0], p[1]],
              [p[0] + p[2] / 2, p[1] + 0.03]
            ]);
        },
        at: [0.08, 0.02, 1.44],
        from: [0.56, 0.72, 0.03],
        via: [-0.14, 0.86],
        on: [0, 0],
        fly: [-14, -13.4],
        // up the tail. Nobody wants to block anybody's window
        lick: [
          [-6.4, 5.6],
          [-12.6, -2],
          [-14.8, -10.6]
        ]
      },
      jump: {
        back(c) {
          // where the sky goes black
          sky(c, '#050a1e', '#0e2454', '#2f74b8');
          stars(c, 22, 5, 0.1);
          earth(c, 0, 3.55, 2.95, {
            air: 0.16,
            night: 0,
            white: 0.014,
            land: [
              [-0.18, -0.93, 0.14, 0.04],
              [0.16, -0.9, 0.12, 0.05]
            ],
            cloud: [
              [-0.12, -0.9, 0.02, -0.92],
              [0.08, -0.96, 0.2, -0.95],
              [-0.26, -0.86, -0.16, -0.88]
            ]
          });
        },
        at: [0.06, 0.08, 1.4],
        dark: 1,
        from: [0.5, 0.74, 0.03],
        via: [-0.1, 0.93],
        on: [0, -18],
        fly: [0, -18.8],
        lick: [
          [-9, 6],
          [-15, -7],
          [-6, -16]
        ]
      },
      space80: {
        back(c) {
          sky(c, '#040817', '#0a1a40', '#1c4a86');
          stars(c, 34, 11, 0.3);
          earth(c, 0, 2.86, 2.2, {
            air: 0.13,
            night: 0,
            white: 0.018,
            land: [
              [-0.24, -0.9, 0.16, 0.06],
              [0.2, -0.86, 0.14, 0.07]
            ],
            cloud: [
              [-0.16, -0.88, 0.04, -0.92],
              [0.12, -0.94, 0.26, -0.91],
              [-0.36, -0.84, -0.24, -0.88]
            ]
          });
        },
        at: [0.08, 0.04, 1.4],
        dark: 1,
        from: [0.52, 0.76, 0.026],
        via: [-0.1, 0.94],
        on: [0, 0],
        spin: 0.05,
        fly: [-9.8, -18.8],
        lick: [
          [-14, 12],
          [-15.6, -2],
          [-11.6, -15]
        ]
      },
      // It looks about the same.
      space: {
        back: c => V.space80.back(c),
        at: [0.08, 0, 1.34],
        dark: 1,
        from: [0.52, 0.76, 0.024],
        via: [-0.06, 0.92],
        on: [0, 0],
        spin: 0.1,
        fly: [0, -18.6],
        lick: [
          [-11, 13],
          [-15.6, 0],
          [-7, -14]
        ]
      },
      station: {
        back(c) {
          sky(c, '#03060f', '#0a1836', '#12294f');
          stars(c, 38, 17, 0.5);
          earth(c, -0.1, 2.0, 1.5, {
            air: 0.09,
            white: 0.028,
            land: [
              [-0.28, -0.84, 0.2, 0.09],
              [0.24, -0.86, 0.17, 0.08]
            ],
            cloud: [
              [-0.1, -0.88, 0.1, -0.92],
              [0.02, -0.8, 0.2, -0.78],
              [0.36, -0.82, 0.48, -0.78],
              [-0.5, -0.78, -0.4, -0.8]
            ]
          });
        },
        at: [0.1, -0.02, 1.36],
        dark: 1,
        from: [0.56, 0.72, 0.02],
        via: [-0.14, 0.9],
        on: [0, 0],
        spin: -0.28,
        fly: [10, -15.4],
        lick: [
          [-13, 7],
          [-7, 0],
          [-1, -9]
        ]
      },
      moonwide: {
        back(c) {
          sky(c, '#04060f', '#0c1836');
          stars(c, 44, 23);
          earth(c, -0.52, 1.32, 0.84, {
            air: 0.07,
            white: 0.05,
            land: [
              [-0.3, -0.74, 0.3, 0.16],
              [0.42, -0.5, 0.24, 0.24]
            ],
            cloud: [
              [-0.02, -0.84, 0.3, -0.76],
              [0.1, -0.6, 0.44, -0.66]
            ]
          });
        },
        at: [0.12, -0.04, 1.34],
        dark: 1,
        from: [-0.02, 0.86, 0.02],
        via: [-0.4, 0.84],
        on: [0, 0],
        fly: [-3, -15.4],
        lick: [
          [-13, 9],
          [-14.6, 0],
          [-9.6, -10.6]
        ]
      },
      earth: {
        back(c) {
          sky(c, '#04060f', '#0d1734');
          stars(c, 48, 31);
          earth(c, -0.62, 0.84, 0.46, { air: 0.05 });
        },
        at: [0.12, 0, 1.36],
        dark: 1,
        from: [-0.74, 0.58, 0.016],
        via: [-0.42, 0.8],
        on: [0, 1.6],
        spin: 0.12,
        fly: [-1, -15.6],
        lick: [
          [-10, 13],
          [-13.4, 2],
          [-6.6, -10.6]
        ]
      },
      geo: {
        back(c) {
          sky(c, '#04060f', '#0d1734');
          stars(c, 48, 37);
          c.beginPath();
          c.ellipse(-0.6, 0.64, 0.98, 0.5, -0.5, 0, TAU);
          c.setLineDash([0.03, 0.05]);
          c.lineWidth = 0.012;
          c.strokeStyle = 'rgba(255,246,214,.4)';
          c.stroke();
          c.setLineDash([]);
          earth(c, -0.6, 0.64, 0.24, { air: 0.04, white: 0.1 });
        },
        at: [0.12, 0, 1.36],
        dark: 1,
        from: [-0.5, 0.62, 0.012],
        via: [-0.2, 0.82],
        on: [0, 0],
        spin: 0.3,
        fly: [8, -15.4],
        lick: [
          [-8, 14],
          [-6, 2],
          [1, -10]
        ]
      },
      round: {
        back(c) {
          // day on this side, night on that one. You have been through both
          sky(c, '#58a9d8', '#bfe3e8');
          blob(c, '#ffe9a8', -0.66, -0.34, 0.15);
          puff(c, -0.6, 0.42, 0.7);
          curve(c, '#2d4c86', [
            [0, -1.2],
            [0.3, -0.4],
            [0.12, 0.4],
            [0.34, 1.3],
            [1.4, 1.3],
            [1.4, -1.2]
          ]);
          curve(c, '#0f1f48', [
            [0.24, -1.2],
            [0.52, -0.4],
            [0.36, 0.4],
            [0.6, 1.3],
            [1.5, 1.3],
            [1.5, -1.2]
          ]);
          for (const p of [
            [0.74, -0.46, 0.05],
            [0.62, 0.62, 0.035],
            [0.88, 0.14, 0.03],
            [0.58, -0.7, 0.024]
          ])
            glint(c, ...p);
        },
        at: [0.06, 0.06, 1.42],
        from: NEAR,
        on: [0, 6],
        fly: [1.6, -18.4],
        lick: [
          [-9, 6],
          [-7, -4],
          [-2, -12.6]
        ]
      },
      half: {
        back(c) {
          // the one place on the way with nothing in it
          sky(c, '#03050d', '#0a1024');
          stars(c, 20, 43);
          earth(c, -0.74, 0.5, 0.085, { air: 0.03, white: 0.12, cloud: [] });
          blob(c, '#efe5c2', 0.8, -0.36, 0.045);
          blob(c, '#c9bd92', 0.79, -0.35, 0.014);
        },
        at: [0.08, 0.08, 1.38],
        dark: 1,
        from: [-0.72, 0.47, 0.008],
        via: [-0.5, 0.8],
        on: [0, 6],
        spin: 0.06,
        fly: [0, -18.6],
        lick: [
          [-8, 13],
          [-9.4, 1],
          [-4, -13.4]
        ]
      },

      /* ---------- after the Moon ---------- */
      sun: {
        back(c) {
          sky(c, '#3a0f12', '#7a2412', '#c9521a');
          const g = c.createRadialGradient(0.06, 0, 0.3, 0.06, 0, 1.15);
          g.addColorStop(0, 'rgba(255,214,110,.95)');
          g.addColorStop(0.5, 'rgba(250,140,44,.55)');
          g.addColorStop(1, 'rgba(200,60,20,0)');
          blob(c, g, 0.06, 0, 1.15);
          blob(c, '#5a1f14', -0.74, -0.3, 0.04);
          blob(c, '#5a1f14', 0.72, -0.56, 0.065);
          earth(c, -0.78, 0.46, 0.05, { air: 0, cloud: [], night: 0 });
        },
        at: [0.08, 0, 1.4],
        from: [-0.78, 0.44, 0.008],
        sound: 'hotlap',
        on: [0, 0],
        spin: 0.2,
        lick: [
          [-8.6, 9],
          [-10.4, 0],
          [-4.6, -9.6]
        ]
      },
      pluto: {
        back(c) {
          sky(c, '#050814', '#141f3c');
          stars(c, 46, 53);
          glint(c, -0.66, -0.4, 0.1, '#fff2c0');
          blob(c, '#8f7f86', 0.78, 0.5, 0.11);
        },
        at: [0.06, 0.02, 1.36],
        dark: 1,
        from: [-0.8, 0.44, 0.006],
        via: [-0.44, 0.76],
        on: [0, 0],
        spin: 0.12,
        lick: [
          [-9, 11],
          [-13, 0],
          [-6, -11.6]
        ]
      },
      ly: {
        back(c) {
          sky(c, '#060818', '#15204a');
          stars(c, 26, 59);
          const r = seeded(4);
          for (let i = 0; i < 16; i++) {
            const x = -1 + r() * 2,
              y = -1 + r() * 2,
              l = 0.06 + r() * 0.2;
            stroke(c, `rgba(190,220,255,${0.2 + r() * 0.35})`, 0.01, [
              [x, y],
              [x + l, y - l]
            ]);
          }
        },
        at: [0.06, 0.04, 1.4],
        dark: 1,
        from: [-0.86, 0.36, 0.006],
        on: [0, 0],
        lick: [
          [-11, 13],
          [-8, 0],
          [3, -9]
        ]
      },
      proxima: {
        back(c) {
          sky(c, '#0b0614', '#3a1026', '#5e1c2a');
          stars(c, 34, 61);
          glint(c, 0.62, -0.52, 0.15, '#fff2c8');
          glint(c, 0.8, -0.34, 0.1, '#ffd9a0');
        },
        at: [0.04, 0.06, 1.36],
        dark: 1,
        from: [-0.82, 0.4, 0.005],
        on: [0, 0],
        lick: [
          [-9, 13],
          [-10, 2],
          [-3.4, -11]
        ]
      },
      galaxy: {
        back(c) {
          sky(c, '#0b0720', '#24184c', '#120b2c');
          for (const p of [
            [-0.4, 0.4, 0.9, 0.2],
            [0.4, -0.4, 0.8, 0.16]
          ])
            blob(c, 'rgba(150,120,230,.16)', p[0], p[1], p[2], p[3], -0.7);
          stars(c, 90, 67);
        },
        at: [0.06, 0.02, 1.42],
        dark: 1,
        from: [-0.8, 0.44, 0.004],
        on: [0, 0],
        spin: 0.3,
        lick: [
          [-8, 12],
          [-12, 1],
          [-6, -11]
        ]
      },
      andromeda: {
        back(c) {
          sky(c, '#080a20', '#2b1c50', '#4a2352');
          blob(c, 'rgba(255,150,190,.12)', 0.5, 0.5, 0.7, 0.3, -0.6);
          blob(c, 'rgba(120,190,255,.12)', -0.5, -0.4, 0.7, 0.3, -0.6);
          stars(c, 64, 71);
        },
        at: [0.06, 0.02, 1.42],
        dark: 1,
        from: [-0.86, 0.3, 0.003],
        on: [0, 0],
        spin: 0.2,
        lick: [
          [-13, 9],
          [-9, 1],
          [-1, -8]
        ]
      },
      edge: {
        back(c) {
          // everything there is, and then a bit where there is nothing
          sky(c, '#05040c', '#1a1236', '#0a0718');
          const r = seeded(13),
            p = Array.from({ length: 15 }, () => [-1 + r() * 1.5, -1 + r() * 2]);
          p.forEach((a, i) => {
            for (const b of p.slice(i + 1))
              if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.62)
                stroke(c, 'rgba(170,150,255,.2)', 0.012, [
                  [a[0], a[1]],
                  [(a[0] + b[0]) / 2 + 0.03, (a[1] + b[1]) / 2 - 0.03],
                  [b[0], b[1]]
                ]);
            blob(c, '#cfc4ff', a[0], a[1], 0.014 + (i % 3) * 0.006, 0.009, i);
          });
        },
        at: [0.06, 0, 1.36],
        dark: 1,
        from: [-0.86, 0.4, 0.002],
        on: [0, 0],
        spin: 0.08,
        lick: [
          [-9, 14],
          [-13, 3],
          [-7, -8]
        ]
      }
    };

  /* ---------- from planet to planet (X.FAR) ---------- */
  // Deep space, bluer near home and darker from one to the next, a Sun that gets smaller, and the Earth, where your tongue comes from.
  // sun: where, and how large. n: how many stars. sound: it makes one of its own when it is licked (moments.js). late: it does not give until your tongue
  // has got to the top of it.
  const out = (top, low, n, sun, at, lick, spin, more = {}) => ({
    back(c) {
      sky(c, top, low);
      stars(c, n, n + 80);
      blob(c, 'rgba(255,226,150,.22)', sun[0], sun[1], sun[2] * 1.8);
      blob(c, '#ffeeb8', ...sun);
      blob(c, '#5fb4dd', -0.8, 0.4, Math.min(0.04, Math.max(0.012, sun[2] * 0.4)));
    },
    ...{ at, lick, spin, dark: 1, from: [-0.8, 0.4, 0.006], via: [-0.5, 0.72], on: [0, 0] },
    ...more
  });
  Object.assign(V, {
    webb: out('#1b3a44', '#2b5860', 20, [0.7, -0.62, 0.1], [0.04, 0.02, 1.36], [[-9, 13], [-8, 2], [-4.6, -11]], 0.05, { late: 1 }),
    eros: out('#193640', '#254c56', 26, [-0.6, -0.64, 0.086], [0.07, 0.03, 1.4], [[-13, 9], [-10.6, 1], [-7, -7.6]], 0.2, { late: 1 }),
    redcar: out('#17333d', '#224650', 28, [0.64, -0.68, 0.076], [0.07, 0.03, 1.42], [[-15, 10], [-12, 1], [-8, -4.4]], 0.07, { sound: 'horn' }),
    otter: out('#162f39', '#20424c', 24, [-0.66, -0.58, 0.07], [0.06, 0.03, 1.42], [[-3, 10], [-2, 1], [0.6, -5.6]], 0.09, { late: 1 }),
    // nothing has ever been nearer to it than this
    parasol: out('#1b3038', '#24424b', 12, [1.02, -0.74, 0.6], [0.02, 0.04, 1.36], [[-8, 11], [-1, 2], [6.6, -8.4]], 0.1),
    vesta: out('#142b35', '#1e3e48', 30, [-0.62, -0.62, 0.06], [0.05, 0.04, 1.4], [[-7, 14], [-1.4, 1], [1.8, -14.6]], 0.05, { late: 1 }),
    ceres: out('#132832', '#1c3943', 34, [0.72, -0.56, 0.05], [0.05, 0.02, 1.36], [[-8, 14], [-13.6, 4], [-12, -7]], 0.04),
    teapot: out('#12262f', '#1b363f', 30, [-0.68, -0.54, 0.046], [0.06, 0.04, 1.36], [[-4, 14], [-6.4, 5], [-2, -6]], 0.1, { late: 1, sound: 'potlid' }),
    hour: out('#11232c', '#1a333c', 26, [0.62, -0.66, 0.038], [0.05, 0.03, 1.34], [[-10, 14], [-12, 2], [-7, -9.4]], -0.07, { late: 1, sound: 'wireless' }),
    chiron: out('#10212a', '#183039', 34, [-0.6, -0.66, 0.032], [0.05, 0.02, 1.4], [[-10, 10], [-7, 0], [-1, -9.6]], 0.12),
    ringlet: out('#0f1f28', '#172e37', 32, [0.7, 0.62, 0.026], [0.05, 0.02, 1.38], [[-5, 12], [-9.4, 3], [-9.6, -6.6]], 0.06),
    snowball: out('#0f1e27', '#1a3039', 44, [-0.7, -0.52, 0.022], [0.06, 0.02, 1.44], [[-10, 13], [-10, 1], [-5.4, -11]], 0.03, { late: 1 }),
    bench: out('#0e1c24', '#142830', 9, [-0.52, -0.68, 0.019], [0.05, 0.03, 1.34], [[-13, 12], [-12.4, 4], [-8, -2]], 0.05, { late: 1 }),
    halley: out('#0e1b23', '#14262e', 40, [-0.74, -0.4, 0.017], [0.06, 0.04, 1.4], [[-13, 12], [-16.6, 4], [-13.4, -5.6]], 0.06)
  });
  TE.views = { V, NEAR, glint };
})(typeof window !== 'undefined' ? window : globalThis);
