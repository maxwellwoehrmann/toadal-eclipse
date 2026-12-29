/* Toadal Eclipse: the pictures in the Gene Pool.
   One for every gene in data.js, around (0,0) and about 40 units across, like the flies. In the game each one sits
   inside an egg on dark water at about 40 pixels, so: a heavy dark edge, light colours, one idea per picture. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, mirrored, oval, line, alpha, TAU } = TE.draw;
  const INK = '#1d2630',
    GOLD = '#ffce3a',
    GOLD2 = '#d88f12',
    PINK = '#ff6d8a',
    PINK2 = '#cf3f63',
    SKIN = '#93a544',
    SKIN2 = '#66782b';
  const HEAD = [
    [0, -86],
    [22, -86],
    [42, -76],
    [52, -60],
    [47, -44],
    [27, -35],
    [0, -33]
  ]; // the ordinary head in toads.js

  /* ---------- tools ---------- */

  // One sticker shape: dark edge, flat colour, and a darker sliver on the lower left where the light does not reach.
  // shape is a list of points for a smooth curve, or a function that adds to the path.
  // hole, if there is one, adds a circle drawn backwards, and the water shows through it.
  function cut(c, shape, fill, dark, lw = 2, k = 2, hole) {
    const path = typeof shape === 'function' ? shape : () => smooth(c, shape);
    c.beginPath();
    path();
    if (hole) hole();
    c.lineWidth = lw * 2;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = dark || fill;
    c.fill();
    if (!dark) return;
    const m = c.getTransform(),
      s = (Math.hypot(m.a, m.b) * k) / (m.a * m.d - m.b * m.c); // up and right on the screen, however we are turned
    c.save();
    c.clip();
    c.translate((m.d + m.c) * s, (-m.b - m.a) * s);
    c.beginPath();
    path();
    c.fillStyle = fill;
    c.fill();
    c.restore();
  }
  function inside(c, shape, fn) {
    c.save();
    c.beginPath();
    typeof shape === 'function' ? shape() : smooth(c, shape);
    c.clip();
    fn();
    c.restore();
  }
  function disc(c, x, y, rx, ry = rx, rot = 0) {
    c.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx);
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
  }
  function poly(c, pts) {
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  }
  function dot(c, x, y, rx, ry, col, rot = 0) {
    oval(c, x, y, rx, ry, rot);
    c.fillStyle = col;
    c.fill();
  }
  function rod(c, pts, w, col, lw = 2) {
    line(c, pts, w + lw * 2, INK);
    line(c, pts, w, col);
  }
  // Points close together along the same curve that smooth() draws.
  function trace(pts) {
    const out = [],
      P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++)
      for (let k = 0, [a, b, d, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], n = Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) * 2.5); k < n; k++) {
        const u = k / n;
        out.push(
          [0, 1]
            .map(j => b[j] + (u * (d[j] - a[j] + u * (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j] + u * (3 * b[j] - a[j] - 3 * d[j] + e[j])))) / 2)
            .concat(i + u)
        );
      }
    out.push(P(pts.length).concat(pts.length - 1));
    return out;
  }
  // Soft tubes that taper, joined into one shape. Each road is [points, radius at the root, radius at the tip], and
  // optionally which stretch of it to draw, counted in points: where a road crosses itself, the upper part goes on again.
  function tube(c, roads, fill, dark, lw = 2) {
    const runs = roads.map(([pts, a, b, from = 0, to = 99]) =>
      trace(pts)
        .filter(p => p[2] >= from && p[2] <= to)
        .map(p => [p[0], p[1], a + ((b - a) * p[2]) / (pts.length - 1)])
    );
    const lay = (grow, up, col) => {
      c.beginPath();
      for (const run of runs) for (const [x, y, r] of run) disc(c, x + r * up, y - r * up, r * (1 - up) + grow);
      c.fillStyle = col;
      c.fill();
    };
    if (lw) lay(lw, 0, INK);
    lay(0, 0, dark);
    lay(0, 0.2, fill);
  }
  const tongue = (c, ...roads) => tube(c, roads, PINK, PINK2);
  function shine(c, x, y, rx, ry, rot = 0, a = 0.6) {
    dot(c, x, y, rx, ry, alpha('#ffffff', a), rot);
  }

  // The eye of a toad, as in toads.js but bolder. lid: 0 wide awake, 1 shut.
  function eye(c, x, y, r, o = {}) {
    const px = x + (o.lx || 0) * r * 0.34,
      py = y + (o.ly || 0) * r * 0.3;
    dot(c, x, y, r + 0.7, r + 0.7, o.ink || '#33401a');
    c.save();
    oval(c, x, y, r, r);
    c.clip();
    c.fillStyle = o.iris || '#f2b233';
    c.fillRect(x - r, y - r, r * 2, r * 2);
    dot(c, x, y + r * 0.55, r * 1.05, r * 0.75, 'rgba(255,255,255,.25)');
    dot(c, px, py, r * 0.58, r * 0.42, '#17120e');
    dot(c, px + r * 0.28, py - r * 0.3, r * 0.24, r * 0.22, '#fff');
    if (o.lid) {
      const y1 = y - r + r * 2 * o.lid;
      c.beginPath();
      c.moveTo(x - r - 2, y - r - 2);
      c.lineTo(x + r + 2, y - r - 2);
      c.lineTo(x + r + 2, y1);
      c.quadraticCurveTo(x, y1 + r * 0.2, x - r - 2, y1);
      c.closePath();
      c.fillStyle = o.skin || SKIN;
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = o.ink || '#33401a';
      c.stroke();
    }
    c.restore();
  }

  // How many real pixels one unit is just now, so that toads come out sharp at any size.
  function sharp(c) {
    const m = c.getTransform();
    return Math.hypot(m.a, m.b);
  }
  // Shut eyes need a line across them, or at this size they are only bumps. In the toad's own units.
  function asleep(c, L, pose) {
    if (pose.blink)
      for (const d of [-1, 1]) {
        const x = d * L.eye.x,
          y = L.eye.y + 1,
          r = L.eye.r * 0.62;
        line(
          c,
          [
            [x - r, y],
            [x, y + r * 0.7],
            [x + r, y]
          ],
          3.6,
          L.ink
        );
      }
  }
  // Only the head of a toad from toads.js, with a heavier edge. (x,y) is the middle of the face; s is .35 for a big one.
  function head(c, id, x, y, s, pose) {
    const L = TE.toads.LOOKS[id],
      e = L.eye,
      k = sharp(c) * s;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.translate(0, 66);
    c.beginPath();
    smooth(c, mirrored(L.head || HEAD));
    for (const d of [-1, 1]) disc(c, d * e.x, e.y + 1, e.r + 2.8, e.r + 2);
    c.lineWidth = 4 / s;
    c.strokeStyle = INK;
    c.stroke();
    c.clip();
    TE.toads.drawToad(c, id, 0, 0, 100, pose, k);
    asleep(c, L, pose);
    c.restore();
  }
  // A whole toad from toads.js with the same heavy edge: its silhouette in ink, nudged all the way round, then the toad.
  let spare = null;
  function toad(c, id, x, y, size, pose) {
    const k = sharp(c),
      W = size * 2.4,
      H = size * 2,
      w = Math.ceil(W * k),
      h = Math.ceil(H * k),
      X = x - W / 2,
      Y = y - H * 0.7;
    spare = spare || document.createElement('canvas');
    if (spare.width < w || spare.height < h) {
      spare.width = Math.max(w, spare.width);
      spare.height = Math.max(h, spare.height);
    }
    const g = spare.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, spare.width, spare.height);
    g.scale(k, k);
    TE.toads.drawToad(g, id, W / 2, H * 0.7, size, pose, k);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = INK;
    g.fillRect(0, 0, W + 1, H + 1);
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 16; i++) c.drawImage(spare, 0, 0, w, h, X + Math.cos((i / 16) * TAU) * 1.3, Y + Math.sin((i / 16) * TAU) * 1.3, w / k, h / k);
    TE.toads.drawToad(c, id, x, y, size, pose, k);
    c.save();
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    asleep(c, TE.toads.LOOKS[id], pose);
    c.restore();
  }

  // Only the shape of one of them, in one colour, with the same edge.
  function shade(c, id, x, y, size, col) {
    const k = sharp(c),
      W = size * 2.4,
      H = size * 2,
      shape = fill => {
        const cv = document.createElement('canvas'),
          g = cv.getContext('2d');
        cv.width = Math.ceil(W * k);
        cv.height = Math.ceil(H * k);
        g.scale(k, k);
        TE.toads.drawToad(g, id, W / 2, H * 0.7, size, {}, k);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = fill;
        g.fillRect(0, 0, W + 1, H + 1);
        return cv;
      },
      put = (cv, a, b) => c.drawImage(cv, x - W / 2 + a, y - H * 0.7 + b, cv.width / k, cv.height / k),
      edge = shape(INK);
    for (let i = 0; i < 16; i++) put(edge, Math.cos((i / 16) * TAU) * 1.3, Math.sin((i / 16) * TAU) * 1.3);
    put(shape(col), 0, 0);
  }
  // Somebody very young, in an egg. w: what the tail is doing.
  function spawnling(c, x, y, k, w = 0) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.beginPath();
    c.moveTo(1, -2.6);
    c.bezierCurveTo(6, -4.4 + w, 7.6, -0.4 + w, 8.6, -3.4 + w);
    c.bezierCurveTo(8.8, 2 + w, 5, 3.6 + w * 0.5, 1, 2.4);
    c.closePath();
    c.fillStyle = '#4a5a28';
    c.fill();
    dot(c, -1.6, 0, 4.7, 3.7, '#33401a', 0.08);
    dot(c, -3.6, -1, 1.15, 1.15, '#e3f7ee');
    c.restore();
  }

  /* ---------- hats to stack: (0,0) is the middle of the brim ---------- */
  const STACK = {
    cowboy(c, lw) {
      cut(
        c,
        [
          [-7, 0],
          [-7.4, -7],
          [-4, -10.4],
          [0, -8.8],
          [4, -10.4],
          [7.4, -7],
          [7, 0]
        ],
        '#d69c58',
        '#a06a32',
        lw,
        1.4
      );
      line(
        c,
        [
          [-6.6, -2.6],
          [0, -1.6],
          [6.6, -2.6]
        ],
        2.2,
        '#7a3b2a'
      );
      cut(
        c,
        [
          [-15, -4],
          [-9, 0.2],
          [0, 1],
          [9, 0.2],
          [15, -4],
          [11, 3],
          [0, 4.6],
          [-11, 3]
        ],
        '#d69c58',
        '#a06a32',
        lw,
        1.2
      );
    },
    crown(c, lw) {
      cut(
        c,
        () =>
          poly(c, [
            [-7, 1],
            [-8.6, -7.4],
            [-4, -3.6],
            [0, -9.4],
            [4, -3.6],
            [8.6, -7.4],
            [7, 1]
          ]),
        GOLD,
        GOLD2,
        lw,
        1.3
      );
      for (const p of [
        [-8.6, -8, '#e3395a'],
        [0, -10, '#3fb6d8'],
        [8.6, -8, '#e3395a']
      ])
        cut(c, () => disc(c, p[0], p[1], 1.4), p[2], null, lw * 0.7);
    },
    top(c, lw) {
      const tube = () =>
        poly(c, [
          [-6.4, 0],
          [-7.2, -12],
          [7.2, -12],
          [6.4, 0]
        ]);
      cut(c, tube, '#7a6a9c', '#4f4470', lw, 1.3);
      inside(c, tube, () => {
        c.fillStyle = '#e2485f';
        c.fillRect(-9, -5.4, 18, 3.6);
      });
      cut(c, () => disc(c, 0, 0, 11.4, 2), '#7a6a9c', '#4f4470', lw, 0.8);
    },
    party(c, lw, top = '#ffe27a') {
      cut(
        c,
        () =>
          poly(c, [
            [-5, 1],
            [0, -13],
            [5, 1]
          ]),
        '#ff7d9b',
        '#cf3f63',
        lw,
        1.2
      );
      for (const p of [
        [-1.6, -1.6],
        [2.2, -3.4],
        [0, -7]
      ])
        dot(c, p[0], p[1], 1.1, 1.1, '#ffe27a');
      cut(c, () => disc(c, 0, -13.6, 2), top, null, lw);
    }
  };
  const TALL = { cowboy: 7.4, top: 10.6, crown: 5.2, party: 13.6 };
  function stack(c, y, s, names, top) {
    c.save();
    c.translate(0, y);
    c.scale(s, s);
    names.forEach((n, i) => {
      c.rotate([0, 0.07, -0.1, 0.09][i]);
      STACK[n](c, 2 / s, top);
      c.translate(0, -TALL[n]);
    });
    c.restore();
  }

  /* ---------- the genes ---------- */
  const GENES = {
    // A tadpole who has done all this before.
    memory(c, t) {
      const w = Math.sin(t * 2.6) * 1.4,
        body = () => {
          disc(c, -6, 5.4, 12, 11.4);
          for (const x of [-12, 0]) disc(c, x, -4.6, 5.8);
        };
      tube(
        c,
        [
          [
            [
              [-2, 9],
              [8, 10],
              [13.4, 4],
              [13, -5],
              [16 + w, -15]
            ],
            6.6,
            1.2
          ]
        ],
        '#d3de86',
        SKIN
      );
      line(
        c,
        [
          [4, 9.4],
          [9, 8.6],
          [12.6, 3.4],
          [12.8, -3]
        ],
        2.2,
        '#7b8c36'
      );
      cut(c, body, SKIN, SKIN2);
      inside(c, body, () => dot(c, -5, 17.4, 11.4, 6.4, '#f6ebbd'));
      for (const x of [-14, 3]) dot(c, x, 4.6, 2, 1.3, '#d99a5c');
      for (const x of [-12, 0]) eye(c, x, -4.6, 4.3, { lid: 0.36, ly: 0.2 });
      line(
        c,
        [
          [-12.4, 4.8],
          [-9.8, 7],
          [-6, 7.8],
          [-2.2, 7],
          [0.4, 4.8]
        ],
        1.6,
        '#33401a'
      );
    },
    bones(c) {
      c.rotate(-0.72);
      cut(
        c,
        () => {
          c.roundRect(-13, -4, 26, 8, 2);
          for (const x of [-13.4, 13.4]) for (const y of [-4.4, 4.4]) disc(c, x, y, 5.2);
        },
        '#fff3d6',
        '#d3bd90'
      );
      line(
        c,
        [
          [-6, -1.6],
          [6, -1.6]
        ],
        1.8,
        '#ffffff'
      );
    },
    lunch(c, t) {
      cut(c, () => disc(c, 0, 10, 18, 7.4), '#f6f8f4', '#b4c8cc', 2, 1.6);
      dot(c, 0, 9.6, 12, 4.2, '#cfdee0');
      c.translate(0, -4.6);
      c.scale(0.84, 0.84);
      TE.flies.FLIES.fly(c, 0.25, t);
    },
    toadbuy(c) {
      toad(c, 'common', -1, 16.6, 25.4, { look: { x: 0.9, y: -0.3 } });
      c.beginPath();
      c.roundRect(8.6, 1.4, 6.4, 6, 2);
      c.lineWidth = 2.2;
      c.strokeStyle = INK;
      c.stroke();
      const box = () => c.roundRect(3.4, 5, 15.2, 12.2, 2.2);
      cut(c, box, '#e2574c', '#a5332f');
      inside(c, box, () => {
        c.fillStyle = GOLD;
        c.fillRect(6.2, 4, 2.4, 14);
        c.fillRect(13.8, 4, 2.4, 14);
      });
    },
    // Half you, half peeper.
    bodies(c) {
      const half = (id, x, y) => {
        c.save();
        c.beginPath();
        c.rect(x, -24, 24, 48);
        c.clip();
        toad(c, id, 0, y, 27, { look: { x: 0.1, y: -0.2 } });
        c.restore();
      };
      half('you', -24, 16);
      half('peeper', 0, 16);
      c.fillStyle = INK;
      c.fillRect(-1, -8, 2, 25);
    },
    // Gently used.
    lily(c) {
      const pad = () => {
          c.moveTo(2, -1.2);
          c.arc(0, 0, 17.6, -0.34, -0.86 + TAU);
          c.closePath();
        },
        hole = () => {
          c.moveTo(12.6, 8.6);
          c.arc(7.6, 8.6, 5, 0, TAU, true);
        };
      cut(c, pad, '#7cc152', '#3f8d45', 2, 2, hole);
      inside(
        c,
        () => {
          pad();
          hole();
        },
        () => {
          for (let i = 0; i < 7; i++) {
            const a = 0.1 + i * 0.78;
            line(
              c,
              [
                [Math.cos(a) * 3, Math.sin(a) * 3],
                [Math.cos(a) * 17, Math.sin(a) * 17]
              ],
              1.2,
              '#b9e58a'
            );
          }
        }
      );
      c.translate(-6, 4.4);
      c.rotate(-0.24);
      cut(c, () => c.roundRect(-5, -5, 10, 10, 1), '#ffd76b', '#e0a63a', 1.3, 1.4);
      for (const k of [-3, 0, 3])
        for (const e of [-5, 5]) {
          line(
            c,
            [
              [k, e - 1.6],
              [k, e + 1.6]
            ],
            1.2,
            '#fffdf0'
          );
          line(
            c,
            [
              [e - 1.6, k],
              [e + 1.6, k]
            ],
            1.2,
            '#fffdf0'
          );
        }
    },
    // Asleep under it. Not bothered.
    coldstone(c) {
      c.beginPath();
      poly(c, [
        [-6, 16.8],
        [-2, 3],
        [16.6, -1],
        [16.4, 16.8]
      ]);
      c.fillStyle = c.strokeStyle = INK;
      c.lineWidth = 3;
      c.fill();
      c.stroke();
      head(c, 'common', 7, 10.4, 0.2, { blink: 1 });
      cut(
        c,
        () =>
          poly(c, [
            [-13, 17],
            [-18, 13],
            [-16.6, 3],
            [-18.4, -4],
            [-11.4, -11],
            [-7, -17.4],
            [5, -18],
            [11.4, -13],
            [18.2, -9.6],
            [17.4, -0.6],
            [7, 0.4],
            [-3, 4.8],
            [-6.6, 17]
          ]),
        '#a9b3ae',
        '#78837e'
      );
      c.beginPath();
      poly(c, [
        [5, -18],
        [11.4, -13],
        [18.2, -9.6],
        [17.9, -5],
        [9, -7.6],
        [3, -12]
      ]);
      c.fillStyle = '#ccd5d0';
      c.fill();
      line(
        c,
        [
          [-13, 5.6],
          [-9.6, 7.4],
          [-10, 11.4]
        ],
        1.4,
        '#59625f'
      );
      cut(
        c,
        [
          [-17.4, -4.6],
          [-11.4, -11],
          [-7.4, -16.8],
          [2, -17.4],
          [2.4, -12.4],
          [-1.4, -12.8],
          [-3.4, -6.4],
          [-7, -8.6],
          [-10, -2.4],
          [-13.4, -4]
        ],
        '#9bd45c',
        '#6aa53f',
        1.4,
        1.2
      );
    },
    // Purses in Japan have a little frog in them, so that the money comes back.
    kaeru(c) {
      cut(c, () => disc(c, 0, -2, 16, 6), GOLD, GOLD2, 2, 1);
      dot(c, 0, -1.6, 13, 4, '#5a1626');
      head(c, 'glass', 0, -6, 0.225, { look: { x: 0, y: -0.4 } });
      cut(
        c,
        [
          [-15.6, -1],
          [-18, 8],
          [-13, 16.4],
          [0, 18.4],
          [13, 16.4],
          [18, 8],
          [15.6, -1],
          [8, 2],
          [0, 3],
          [-8, 2]
        ],
        '#e2485f',
        '#a02b45'
      );
      rod(
        c,
        [
          [-15.8, -1.4],
          [-8, 1.6],
          [0, 2.6],
          [8, 1.6],
          [15.8, -1.4]
        ],
        2.4,
        GOLD,
        1.4
      );
      for (const d of [-1, 1]) cut(c, () => disc(c, d * 2.6, 4.6, 2.1), GOLD, GOLD2, 1.4, 0.7);
      for (const p of [
        [-9, 11],
        [0, 13.4],
        [9, 11]
      ])
        dot(c, p[0], p[1], 1.5, 1.5, '#ffb3bf');
    },
    // She says she is fine.
    born(c) {
      dot(c, 0, -4, 6, 5, INK);
      for (const [x, y, u] of [
        [0, -11.4, 0],
        [-10.8, -3.4, 0.5],
        [10.8, -3.4, -0.5]
      ])
        head(c, 'common', x, y, 0.144, { awake: 1, look: { x: u, y: u ? 0 : -1 } });
      toad(c, 'cane', 0, 18, 20.8, { look: { x: 0, y: -1 } });
    },
    // A price tag that knows somebody.
    rock(c) {
      rod(
        c,
        [
          [1, -10],
          [7, -17],
          [14, -17],
          [16, -11]
        ],
        1.6,
        '#fffaf0',
        1.3
      );
      c.rotate(0.12);
      cut(
        c,
        () => {
          c.moveTo(-13, 16);
          c.lineTo(-13, -4);
          c.quadraticCurveTo(-12.6, -6.4, -10, -9);
          c.lineTo(-5, -14);
          c.quadraticCurveTo(0, -17, 5, -14);
          c.lineTo(10, -9);
          c.quadraticCurveTo(12.6, -6.4, 13, -4);
          c.lineTo(13, 16);
          c.quadraticCurveTo(13, 18, 11, 18);
          c.lineTo(-11, 18);
          c.quadraticCurveTo(-13, 18, -13, 16);
          c.closePath();
        },
        '#ffe08a',
        '#dca640',
        2,
        2,
        () => {
          c.moveTo(3.4, -9.6);
          c.arc(0, -9.6, 3.4, 0, TAU, true);
        }
      );
      head(c, 'you', 0, 6, 0.2, { look: { x: 0.5, y: 0 }, awake: 1 });
      dot(c, 5.4, 2.3, 3.4, 3.4, '#a4b454');
      line(
        c,
        [
          [2.6, 2.4],
          [5.4, 4],
          [8.2, 2.4]
        ],
        1.1,
        '#33401a'
      );
    },
    // Your mother swept.
    wrist(c, t) {
      const P = [
          [-17.6, 16],
          [-9, 14.4],
          [1, 8],
          [6.4, -2],
          [2, -11.6],
          [-6, -11.6],
          [-8, -3],
          [-1, 4],
          [10, 2.6]
        ],
        road = (from, to) => [P, 1.3, 3.8, from, to];
      tongue(c, road());
      tongue(c, road(6.6));
      tube(c, [road(5.8, 7.2)], PINK, PINK2, 0);
      c.translate(10.8, -0.4);
      c.scale(0.4, 0.4);
      TE.flies.FLIES.fly(c, 0.3, t);
    },
    // There was a snake in the family.
    fork(c) {
      head(c, 'you', -2.6, -6.4, 0.3, { look: { x: -1, y: 0.1 }, open: 0.3 });
      tongue(
        c,
        [
          [
            [-2.6, -2.4],
            [-2, 4],
            [2, 9],
            [7, 10.6]
          ],
          2.6,
          2.4
        ],
        [
          [
            [7, 10.6],
            [12.4, 11],
            [17, 7]
          ],
          2.3,
          0.8
        ],
        [
          [
            [7, 10.6],
            [10, 13.6],
            [10.4, 18]
          ],
          2.3,
          0.8
        ]
      );
    },
    // Lick on the two and the four.
    rhythm(c, t) {
      c.rotate(Math.sin(t * 5) * 0.06);
      cut(
        c,
        () => {
          c.moveTo(4.4, 8);
          c.lineTo(4.4, -18);
          c.lineTo(8, -18);
          c.bezierCurveTo(8.6, -12, 18, -10, 17.6, -1.4);
          c.quadraticCurveTo(17.4, 2, 15, 4.4);
          c.bezierCurveTo(16, -2.4, 11.6, -5, 8, -6);
          c.lineTo(8, 8);
          c.closePath();
        },
        '#bfe35f',
        '#7fae3e',
        2,
        1.2
      );
      const note = () => {
        disc(c, -4, 9.6, 12, 8.2, -0.2);
        disc(c, -9.8, 1.4, 5.8);
        disc(c, 1.6, 0, 5.8);
      };
      cut(c, note, '#bfe35f', '#7fae3e');
      eye(c, -9.8, 1.4, 4.3, { lx: 0.5, ly: -0.4 });
      eye(c, 1.6, 0, 4.3, { lx: 0.5, ly: -0.4 });
      line(
        c,
        [
          [-10.4, 9.8],
          [-8, 12.2],
          [-4, 12.8],
          [0.4, 11.6],
          [3, 8.6]
        ],
        1.6,
        '#33401a'
      );
    },
    // Elbows off the lily.
    table(c) {
      const pad = () => {
          c.moveTo(1, -0.8);
          c.arc(0, 0, 9.4, -0.3, -0.9 + TAU);
          c.closePath();
        },
        S = '#eef4f5',
        S2 = '#a9bcc4';
      cut(c, pad, '#7cc152', '#3f8d45', 2, 1.6);
      for (let i = 0; i < 5; i++) {
        const a = 0.3 + i * 1.02;
        line(
          c,
          [
            [Math.cos(a) * 2, Math.sin(a) * 2],
            [Math.cos(a) * 7.6, Math.sin(a) * 7.6]
          ],
          1.1,
          '#b9e58a'
        );
      }
      cut(
        c,
        () => {
          c.roundRect(-18.8, -17, 8.6, 15, [1.2, 1.2, 4.3, 4.3]);
          c.roundRect(-16.2, -6, 3.4, 24, 1.7);
        },
        S,
        S2,
        1.8,
        1
      );
      for (const x of [-16, -13])
        line(
          c,
          [
            [x, -18],
            [x, -9]
          ],
          1.5,
          INK
        );
      cut(
        c,
        () => {
          c.moveTo(13, 17);
          c.lineTo(13, -16);
          c.quadraticCurveTo(18.4, -13, 18.4, -3);
          c.quadraticCurveTo(18.4, 1, 16.4, 2);
          c.lineTo(16.4, 17);
          c.quadraticCurveTo(14.7, 19, 13, 17);
          c.closePath();
        },
        S,
        S2,
        1.8,
        1
      );
    },
    // Hold still.
    elastic(c) {
      const w = d => [
        [d * 13, -15],
        [d * 12.4, -5],
        [d * 6, 4],
        [0, 7]
      ];
      tube(
        c,
        [
          [w(-1), 2.4, 2.9],
          [w(1), 2.4, 2.9],
          [
            [
              [0, 6],
              [0, 16]
            ],
            2.9,
            2.9
          ]
        ],
        '#dca560',
        '#a06a32'
      );
      tongue(
        c,
        [
          [
            [-13, -11.4],
            [-6, -6],
            [0, -3]
          ],
          1.5,
          2.4
        ],
        [
          [
            [13, -11.4],
            [6, -6],
            [0, -3]
          ],
          1.5,
          2.4
        ]
      );
      cut(c, () => disc(c, 0, -2.8, 5, 4), PINK, PINK2, 2, 1.2);
      for (const d of [-1, 1])
        rod(
          c,
          [
            [d * 10.6, -11.4],
            [d * 15.2, -12.2]
          ],
          2.4,
          PINK,
          1.6
        );
    },
    // It wakes you up sometimes. It is pointing at the sky.
    stretchbuy(c) {
      cut(c, () => disc(c, 11.6, -11.4, 6.6), '#fff6d2', '#d9c88f', 2, 1.4);
      c.beginPath();
      smooth(c, [
        [8.2, -8.6],
        [8.2, -11.8],
        [9.8, -13.6],
        [11.4, -12.8],
        [13, -13.6],
        [14.4, -11.6],
        [14.2, -8.6],
        [11.2, -7.4]
      ]);
      c.fillStyle = '#e2d3a0';
      c.fill();
      head(c, 'you', -2.4, 9.8, 0.3, { blink: 1, open: 0.3 });
      tongue(c, [
        [
          [-2.4, 13.8],
          [-3.6, 6],
          [-6.4, -2],
          [-6, -9],
          [-1.6, -12.6]
        ],
        1.9,
        2.9
      ]);
    },
    // You have been reading.
    upbuy(c) {
      head(c, 'you', 0, -5, 0.32, { look: { x: 0, y: 1 }, awake: 1 });
      cut(
        c,
        () => {
          c.moveTo(-17, 0);
          c.quadraticCurveTo(-8, -4, 0, 0);
          c.quadraticCurveTo(8, -4, 17, 0);
          c.lineTo(17, 5);
          c.lineTo(-17, 5);
          c.closePath();
        },
        '#fffaf0',
        null,
        1.8
      );
      cut(
        c,
        () => {
          c.moveTo(-18, 2.6);
          c.quadraticCurveTo(-8, -0.4, 0, 3.6);
          c.quadraticCurveTo(8, -0.4, 18, 2.6);
          c.lineTo(18, 17);
          c.quadraticCurveTo(8, 14, 0, 18);
          c.quadraticCurveTo(-8, 14, -18, 17);
          c.closePath();
        },
        '#e2574c',
        '#a5332f'
      );
      line(
        c,
        [
          [0, 3.6],
          [0, 17]
        ],
        1.8,
        INK
      );
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 10,
          r = i % 2 ? 2 : 4.6;
        c.lineTo(9 + Math.cos(a) * r, 8.8 + Math.sin(a) * r);
      }
      c.closePath();
      c.fillStyle = '#ffd84a';
      c.fill();
    },
    // Spawn, as everywhere in the game: a pale ring with a dark speck in it. Nobody has counted.
    eggs(c) {
      const E = [
          [-4.4, -11.6],
          [6.6, -11],
          [-11.6, -2],
          [0, -1.4],
          [11.8, -1.2],
          [-6.4, 8.8],
          [5.4, 9.6]
        ],
        all = () => E.forEach(p => disc(c, p[0], p[1], 6.8));
      cut(c, all, '#84c2b4', '#5d9f92');
      E.forEach(([x, y], i) => {
        c.beginPath();
        c.arc(x, y, 6, 0, TAU);
        c.fillStyle = 'rgba(230,250,240,.28)';
        c.fill();
        c.lineWidth = 1.5;
        c.strokeStyle = '#e6faf0';
        c.stroke();
        dot(c, x, y, 2.9, 2.3, INK, i * 1.3 + 0.5);
        shine(c, x + 2.7, y - 2.9, 1.3, 0.8, 0.7, 1);
      });
    },
    // Boing. One wire: grey where it goes round the back.
    springy(c, t) {
      const p = 8.6 + Math.sin(t * 6) * 0.3,
        y = i => 16.2 - i * p,
        R = 9.4,
        near = i => [
          [-R, y(i)],
          [-R * 0.5, y(i) + 1.5],
          [R * 0.4, y(i) - 0.6],
          [R, y(i) - p * 0.5]
        ],
        far = i => [
          [R, y(i) - p * 0.5],
          [R * 0.5, y(i) - p * 0.5 - 2.6],
          [-R * 0.5, y(i) - p * 0.84 - 1],
          [-R, y(i) - p]
        ];
      for (const [grow, a, b] of [
        [3.4, INK, INK],
        [0, '#93a8b5', '#e8f1f4']
      ]) {
        for (const i of [0, 1]) line(c, far(i), 2.6 + grow, a);
        for (const i of [0, 1, 2]) line(c, near(i), 2.8 + grow, b);
      }
      head(c, 'peeper', 0, y(2) - 8.6, 0.22, { look: { x: 0, y: -0.8 } });
    },
    hat1(c) {
      head(c, 'you', 0, 6.4, 0.335, { look: { x: 0, y: -1 }, awake: 1 });
      cut(
        c,
        [
          [-14, -6],
          [-9, -12],
          [1, -14.6],
          [11, -11.6],
          [17.4, -5.4],
          [8, -4.6],
          [-3, -3.4]
        ],
        '#5fb044',
        '#38802f'
      );
      line(
        c,
        [
          [-12, -6.6],
          [0, -9],
          [14.6, -6.4]
        ],
        1.6,
        '#b5e283'
      );
      line(
        c,
        [
          [-14, -6.4],
          [-17.4, -10]
        ],
        2.6,
        INK
      );
    },
    // A frog's foot. One toe in particular.
    ponds(c, t) {
      c.translate(-1.6, 1);
      c.rotate(-0.24);
      const A = [-1.3, -0.66, 0, 0.66, 1.3],
        R = [14.6, 19.6, 22.4, 19.6, 14.6],
        at = (a, r) => [Math.sin(a) * r, 8.4 - Math.cos(a) * r],
        tips = A.map((a, i) => at(a, R[i])),
        [x, y] = tips[3],
        GREEN = ['#9ccc4e', '#6f9f37'];
      cut(
        c,
        () => {
          c.moveTo(-3.2, 17);
          c.quadraticCurveTo(-3.4, 8, tips[0][0], tips[0][1]);
          for (let i = 1; i < 5; i++) {
            const q = at((A[i - 1] + A[i]) / 2, R[i] * 0.52);
            c.quadraticCurveTo(q[0], q[1], tips[i][0], tips[i][1]);
          }
          c.quadraticCurveTo(3.4, 8, 3.2, 17);
          c.quadraticCurveTo(0, 19.4, -3.2, 17);
          c.closePath();
        },
        '#eef2a6',
        '#c9d46a',
        2,
        1.4
      );
      tube(c, tips.map(p => [[at(0, -3), p], 2.3, 1.3]).concat([[[at(0, 0), [0, 14.8]], 3.2, 3.4]]), ...GREEN, 0);
      tips.forEach((p, i) =>
        i === 3 ? cut(c, () => disc(c, p[0], p[1], 3.8), '#ff6a55', '#c93b45', 1.8, 1) : cut(c, () => disc(c, p[0], p[1], 2.8), ...GREEN, 1.8, 0.9)
      );
      const w = Math.sin(t * 9) * 0.4;
      for (const a of [-1.6, -0.65, 0.3])
        rod(
          c,
          [6.6, 8.4].map(r => [x + Math.cos(a) * (r + w), y + Math.sin(a) * (r + w)]),
          1.6,
          '#ffb3a6',
          1.2
        );
    },
    hat2(c) {
      stack(c, 12, 1.3, ['cowboy', 'party']);
    },
    hat3(c) {
      stack(c, 14.6, 1.16, ['cowboy', 'crown', 'party']);
    },
    // Aircraft have been informed.
    hat4(c, t) {
      stack(c, 15, 0.83, ['cowboy', 'top', 'crown', 'party'], Math.sin(t * 4) > -0.2 ? '#ff5470' : '#8d2c3e');
    },
    // It is you. You are the smell.
    luck(c, t) {
      toad(c, 'you', 0, 18, 23, { blink: 1 });
      for (const [x, k] of [
        [-8.4, 0],
        [0, 2],
        [8.4, 4]
      ]) {
        const w = Math.sin(t * 2 + k) * 0.7;
        tube(
          c,
          [
            [
              [
                [x + 0.8, -7.6],
                [x - 1.4 + w, -11],
                [x + 1.2 - w, -14.6],
                [x, -18.2]
              ],
              1.5,
              0.9
            ]
          ],
          '#e2f56f',
          '#b3cc3e',
          1.6
        );
      }
    },
    // Stayed for the smell.
    linger(c, t) {
      for (const x of [-13, 13])
        line(
          c,
          [
            [x, 14],
            [x, 18]
          ],
          4,
          INK
        );
      cut(c, () => c.roundRect(-12, -17, 24, 30, 8), '#e0607a', '#a23553');
      cut(c, () => c.roundRect(-11, 5, 22, 10, 2.4), '#ef8094', '#c04a66');
      for (const x of [-18.4, 9.4]) cut(c, () => c.roundRect(x, -3, 9, 18.6, 4.4), '#e0607a', '#a23553');
      c.translate(0, -1.4);
      c.scale(0.6, 0.6);
      TE.flies.FLIES.gold(c, 0.3, t);
    },
    sweet(c) {
      const tooth = mirrored([
        [0, -12],
        [6, -15.4],
        [13, -14],
        [16.4, -6],
        [13.4, 3],
        [11.4, 12],
        [8, 17.6],
        [4.4, 13],
        [2.6, 6.4],
        [0, 4.4]
      ]);
      cut(c, tooth, '#fffaf4', '#d8c9cf');
      inside(c, tooth, () => {
        for (let i = -3; i < 4; i++)
          line(
            c,
            [
              [-20, i * 10 + 10],
              [-4, i * 10 + 1],
              [6, i * 10 - 7],
              [20, i * 10 - 20]
            ],
            4,
            '#ef4a68'
          );
      });
      shine(c, 9.4, -9, 2.6, 1.7, 0.7, 0.9);
    },
    night(c) {
      const moon = () => disc(c, 0, 0, 17);
      cut(c, moon, '#fdf3cf', '#d6c48c');
      dot(c, 6, -12, 2.6, 2, '#e6d7a6', 0.3);
      dot(c, -6, 12.4, 2.4, 1.8, '#d9c893', 0.3);
      c.rotate(-0.1);
      inside(c, moon, () =>
        line(
          c,
          [
            [-19, -3.4],
            [0, -0.6],
            [19, -3.4]
          ],
          3.6,
          INK
        )
      );
      cut(
        c,
        mirrored([
          [0, -3.6],
          [6, -6.4],
          [11.4, -5],
          [12.8, 0],
          [8.6, 4.8],
          [3.2, 4.4],
          [0, 1.6]
        ]),
        '#7a6fe0',
        '#4d43a8',
        2,
        1.4
      );
      for (const d of [-1, 1]) {
        c.beginPath();
        c.arc(d * 6.8, -2.2, 3.2, 0.35, Math.PI - 0.35);
        c.lineWidth = 1.7;
        c.strokeStyle = '#fff6d2';
        c.stroke();
      }
      line(
        c,
        [
          [-3, 10.4],
          [0, 11.6],
          [3, 10.4]
        ],
        1.8,
        INK
      );
    },
    // In Vietnam the toad is the uncle of Heaven. He went up there once and complained.
    uncle(c) {
      const M = c.getTransform();
      c.save();
      c.translate(11.4, 12);
      c.rotate(-0.34);
      rod(
        c,
        [
          [0, 3],
          [0, -22]
        ],
        1.8,
        '#f3e2bd',
        1.5
      );
      const top = () => {
        c.moveTo(-14.6, -20);
        c.bezierCurveTo(-13, -34.6, 13, -34.6, 14.6, -20);
        for (const x of [9.7, 4.9, 0, -4.9, -9.7, -14.6]) c.quadraticCurveTo(x + 2.45, -23, x, -20);
        c.closePath();
      };
      cut(c, top, '#ef4a68', '#ad2c4b');
      for (const d of [-1, 1])
        line(
          c,
          [
            [0, -30.4],
            [d * 3.6, -27],
            [d * 4.9, -21.4]
          ],
          1.1,
          '#ad2c4b'
        );
      line(
        c,
        [
          [0, -31.4],
          [0, -33]
        ],
        2.4,
        INK
      );
      c.restore();
      toad(c, 'common', -3, 18, 20.6, { look: { x: 0.6, y: -1 }, awake: 1 });
      c.translate(-3, 18);
      c.scale(0.206, 0.206);
      c.beginPath();
      poly(c, [
        [-27, -32],
        [-36, -23],
        [-29, -11],
        [-17, -7],
        [-14, 0],
        [14, 0],
        [17, -7],
        [29, -11],
        [36, -23],
        [27, -32],
        [13, -31],
        [0, -15],
        [-13, -31]
      ]);
      c.fillStyle = '#5f73dd';
      c.fill();
      c.beginPath();
      poly(c, [
        [-27, -32],
        [-36, -23],
        [-29, -11],
        [-17, -7],
        [-14, 0],
        [-4, 0],
        [-9, -18],
        [-18, -31]
      ]);
      c.fillStyle = '#4353ae';
      c.fill();
      line(
        c,
        [
          [-13, -32],
          [0, -15],
          [0, 0]
        ],
        3,
        INK
      );
      line(
        c,
        [
          [13, -32],
          [0, -15]
        ],
        3,
        INK
      );
      for (const y of [-11, -4]) dot(c, 5.4, y, 2.7, 2.7, GOLD);
      c.setTransform(M);
      tube(
        c,
        [
          [
            [
              [4.6, 10.4],
              [7.8, 10.2],
              [9.6, 7.4]
            ],
            1.6,
            2
          ]
        ],
        '#a57f4d',
        '#74542f',
        1.3
      );
    },
    croakbuy(c) {
      const bubble = () => {
        disc(c, -8.6, -10.6, 6.6);
        disc(c, 8.6, -10.6, 6.6);
        disc(c, 0, 1, 18, 12.6);
        c.moveTo(-3, 9);
        c.lineTo(-14, 18.6);
        c.lineTo(-13, 6);
        c.closePath();
      };
      cut(c, bubble, '#fffdf0', '#bfd6cc');
      eye(c, -8.6, -10.4, 4.4, { lid: 0.2, skin: '#fffdf0' });
      eye(c, 8.6, -10.4, 4.4, { lid: 0.2, skin: '#fffdf0' });
      const m = () => disc(c, 0, 3.4, 10, 6);
      cut(c, m, '#7d1f35', null, 1.8);
      inside(c, m, () => dot(c, 0, 9, 7, 5, PINK));
    },
    // Koax koax.
    loud(c) {
      toad(c, 'peeper', 0, 18, 23, { puff: 1, look: { x: 0, y: -0.6 } });
      for (const d of [-1, 1])
        for (const r of [16.6, 21]) {
          c.beginPath();
          for (let a = 0.5; a < 1.02; a += 0.05) c.lineTo(d * Math.cos(a) * r, 2.4 - Math.sin(a) * r);
          c.lineWidth = 4.8;
          c.strokeStyle = INK;
          c.stroke();
          c.lineWidth = 2;
          c.strokeStyle = '#ffe27a';
          c.stroke();
        }
    },
    // You come out of the egg licking.
    head(c, t) {
      cut(c, () => disc(c, -4.4, 4.4, 14), '#e3f7ee', '#9ccfbf');
      shine(c, -1, -6.4, 2.6, 1.1, 0.2, 1);
      head(c, 'you', -5.4, 5.4, 0.21, { awake: 1, open: 0.5, look: { x: 1, y: -1 } });
      tongue(c, [
        [
          [-4.8, 8.4],
          [3.6, 8.2],
          [10.6, 1],
          [12.8, -10]
        ],
        1.6,
        2.6
      ]);
      c.translate(12.6, -11.6);
      c.scale(0.36, 0.36);
      TE.flies.FLIES.fly(c, 0.3, t);
    },
    // Still sitting very still.
    ancestors(c) {
      cut(
        c,
        () =>
          poly(c, [
            [-17.6, -9],
            [-10, -17.6],
            [6, -18],
            [16, -12.6],
            [18, 3],
            [14.6, 14],
            [4, 18],
            [-10, 17],
            [-18, 8]
          ]),
        '#c3b295',
        '#8c7b60'
      );
      c.beginPath();
      poly(c, [
        [6, -18],
        [16, -12.6],
        [18, 3],
        [12.6, -8]
      ]);
      c.fillStyle = '#d8cab0';
      c.fill();
      const B = '#fff8e2',
        D = '#6a5842',
        skull = () => {
          disc(c, 0, -7.4, 9.4, 4.4);
          for (const d of [-1, 1]) disc(c, d * 5.6, -11, 4.2, 4);
        },
        bones = [
          [
            [0, -5],
            [0, 8]
          ]
        ];
      for (const d of [-1, 1]) {
        bones.push(
          [
            [0, -1.4],
            [d * 5, -1.4],
            [d * 8.6, 2],
            [d * 13, -0.4]
          ],
          [
            [0, 3.4],
            [d * 3, 7.6]
          ],
          [
            [d * 3, 7.6],
            [d * 12.6, 5.6]
          ],
          [
            [d * 12.6, 5.6],
            [d * 6.4, 11.4]
          ]
        );
        for (const k of [-1, 0, 1])
          bones.push([
            [d * 6.4, 11.4],
            [d * 13, 13.4 + k * 1.8]
          ]);
      }
      for (const p of bones) line(c, p, 4, D);
      c.beginPath();
      skull();
      c.lineWidth = 2.6;
      c.strokeStyle = D;
      c.stroke();
      for (const p of bones) line(c, p, 1.9, B);
      c.beginPath();
      skull();
      c.fillStyle = B;
      c.fill();
      for (const d of [-1, 1]) dot(c, d * 5.6, -11, 2.7, 2.5, D);
      line(
        c,
        [
          [-6.4, -6.4],
          [0, -4.8],
          [6.4, -6.4]
        ],
        1.1,
        D
      );
    },
    // She says you can borrow them.
    gills(c) {
      const fronds = [];
      for (const d of [-1, 1])
        for (const [a, l] of [
          [-1.08, 16],
          [-0.46, 16.4],
          [0.14, 14.6]
        ])
          fronds.push([d, d * 6, 0, d * (6 + Math.cos(a) * l * 0.7), Math.sin(a) * l]);
      for (const pass of [0, 1, 2])
        for (const [d, x, y, X, Y] of fronds) {
          const at = k => [x + (X - x) * k, y + (Y - y) * k - Math.sin(k * 3.1) * 2],
            nx = Y - y,
            ny = x - X,
            n = Math.hypot(nx, ny);
          if (pass < 2)
            for (const k of [0.45, 0.65, 0.85])
              for (const s of [-1, 1]) {
                const p = at(k),
                  q = at(k + 0.22);
                line(c, [p, [q[0] + ((s * nx) / n) * 3, q[1] + ((s * ny) / n) * 3]], pass ? 2 : 5.6, pass ? '#e0567a' : INK);
              }
          line(c, [at(0), at(0.5), at(1)], pass ? (pass > 1 ? 2.2 : 0.01) : 6, pass ? '#ffd0d8' : INK);
        }
      head(c, 'you', 0, 4.4, 0.27, { look: { x: 0.6, y: -0.4 } });
    },
    // It turns out to be a fish's tooth. You are keeping it.
    jewel(c) {
      head(c, 'common', 0, 3.4, 0.345, { look: { x: 0, y: -1 }, awake: 1 });
      c.translate(0, 0.8);
      cut(
        c,
        () =>
          poly(c, [
            [-4.4, -12.6],
            [4.4, -12.6],
            [7.4, -8.4],
            [0, -0.4],
            [-7.4, -8.4]
          ]),
        '#ff4a5e',
        '#b81e3e',
        2,
        1.6
      );
      for (const [q, col] of [
        [
          [
            [-4.4, -12.6],
            [4.4, -12.6],
            [2.6, -8.4],
            [-2.6, -8.4]
          ],
          '#ff8b98'
        ],
        [
          [
            [4.4, -12.6],
            [7.4, -8.4],
            [2.6, -8.4]
          ],
          '#ffd3d9'
        ]
      ]) {
        c.beginPath();
        poly(c, q);
        c.fillStyle = col;
        c.fill();
      }
    },
    // It keeps looking at you.
    moonlust(c) {
      cut(c, () => disc(c, 0, 0.4, 18, 15.4), SKIN, SKIN2);
      for (const [x, y, r] of [
        [13, -6.4, 1.5],
        [10.4, -10, 1.1],
        [-13.6, 8, 1.4]
      ])
        dot(c, x, y, r, r * 0.86, '#7b8c36');
      const lids = [
        [-15.4, 1.6],
        [-8, -7.8],
        [0, -10.8],
        [8, -7.8],
        [15.4, 1.6],
        [8, 9.4],
        [0, 11.8],
        [-8, 9.4]
      ];
      inside(c, lids, () => {
        c.fillStyle = '#fbf0c8';
        c.fillRect(-20, -20, 40, 40);
        dot(c, 0, 0.5, 12.6, 12.6, '#33401a');
        dot(c, 0, 0.5, 11.8, 11.8, '#f2b233');
        dot(c, 0, 0.5, 9.6, 9.6, '#141822');
        dot(c, -0.4, 1.1, 6.4, 6.4, '#fff6d2');
        c.beginPath();
        smooth(c, [
          [-4.2, 3.4],
          [-4.2, 0.2],
          [-2.7, -1.9],
          [-0.4, -1],
          [1.9, -1.9],
          [3.4, 0.2],
          [3.4, 3.4],
          [-0.4, 4.7]
        ]);
        c.fillStyle = '#d9c88f';
        c.fill();
        shine(c, 6.2, -4.6, 2, 1.7, 0.6, 1);
      });
      c.beginPath();
      smooth(c, lids);
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
    },

    /* ---------- for whoever has eaten the Moon ---------- */
    // Half of him has been done. It is very thin.
    gilt(c) {
      head(c, 'common', 0, 3, 0.36, { look: { x: 0.2, y: 0 }, awake: 1 });
      c.save();
      c.beginPath();
      poly(c, [[1, -22], [-1.4, -8], [2.4, -4], [-2, 1], [2, 6], [-1, 11], [1, 24], [24, 24], [24, -22]]);
      c.clip();
      head(c, 'golden', 0, 3, 0.36, { look: { x: 0.2, y: 0 }, awake: 1 });
      c.restore();
      for (const [x, y, r] of [[4, -16, 3.4], [-5, -14.6, 2.6], [-11.4, -10.4, 2]])
        cut(c, () => poly(c, [[x - r, y - r * 0.7], [x + r * 0.8, y - r], [x + r, y + r * 0.6], [x - r * 0.6, y + r]]), GOLD, GOLD2, 1.4, 1);
    },
    // You would not call yourself a fussy eater. Nobody would.
    palate(c) {
      const mouth = [[-15, -1], [0, -4], [15, -1], [13.6, 10], [0, 16], [-13.6, 10], [-15, -1]];
      cut(c, [[-18, -10], [-9, -17], [0, -13.6], [9, -17], [18, -10], [18.6, 5], [11, 17], [0, 18.6], [-11, 17], [-18.6, 5], [-18, -10]], SKIN, SKIN2);
      for (const d of [-1, 1]) eye(c, d * 9, -9.6, 4.6, { lx: -d * 0.4, ly: 0.8, lid: 0.3 });
      inside(c, mouth, () => {
        c.fillStyle = '#3b1420';
        c.fillRect(-20, -10, 40, 30);
        dot(c, 0, 16, 11, 6, PINK);
        dot(c, 0, 5.4, 7.6, 7.6, '#fff0bf');
        dot(c, -2.8, 8, 1.6, 1.3, '#e2cd95');
        for (const d of [-1, 1]) dot(c, d * 2.8, 4, 1.2, 0.8, '#4a3820');
      });
      c.beginPath();
      smooth(c, mouth);
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
    },
    // Small things have started going round you. One of them is a duck.
    pull(c) {
      const half = (a, b) => {
        for (const [w, col] of [[6, INK], [2.6, '#cfe8df']]) {
          c.beginPath();
          c.ellipse(0, 2, 18.4, 8, -0.22, a, b);
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
      };
      half(Math.PI, TAU);
      head(c, 'you', 0, -1, 0.27, { awake: 1, look: { x: 0.4, y: 0.3 } });
      half(0, Math.PI);
      cut(c, [[1, 9], [6, 11], [10, 9.4], [14, 11], [12, 16], [5, 16.4], [1, 9]], '#f4eedb', '#cfc49b', 1.8, 1.4);
      cut(c, () => disc(c, 12.4, 7, 3.4), '#3f8f63', '#2c6a49', 1.6, 1.2);
      cut(c, () => poly(c, [[15.4, 6], [19.4, 7.4], [15.4, 8.8]]), '#f2b233', 0, 1.2);
      dot(c, 13.2, 6.2, 0.8, 0.8, INK);
    },
    // You have a face that things drift towards.
    comeround(c) {
      const horse = () => {
        c.moveTo(-16.6, -13);
        c.lineTo(-16.6, 2);
        c.arc(0, 2, 16.6, Math.PI, 0, true);
        c.lineTo(16.6, -13);
        c.lineTo(8, -13);
        c.lineTo(8, 2);
        c.arc(0, 2, 8, 0, Math.PI);
        c.lineTo(-8, -13);
        c.closePath();
      };
      cut(c, horse, '#d8452c', '#9c2c1b');
      inside(c, horse, () => {
        c.fillStyle = '#f4eedb';
        c.fillRect(-20, -14, 40, 6.4);
        c.fillStyle = INK;
        c.fillRect(-20, -8, 40, 1.4);
      });
      for (const d of [-1, 1]) eye(c, d * 5, 12.6, 3, { lid: 0.34, skin: '#d8452c', ink: '#5d1a10', ly: 0.3 });
      cut(c, () => disc(c, 0, -10.6, 6), '#a9bccb', '#7f95a6', 1.8, 1.6);
      for (const d of [-1, 1]) dot(c, d * 2, -10, 0.9, 1, INK);
    },
    // It knows the way.
    wayback(c) {
      rod(c, [[0, -18], [0, 18]], 3, '#8a5a2b');
      cut(c, () => poly(c, [[-13, -15], [11, -15], [17.4, -10.4], [11, -6], [-13, -6]]), '#e0b06a', '#b27f3f');
      cut(c, () => poly(c, [[13, -2.6], [-11, -2.6], [-17.4, 2], [-11, 6.4], [13, 6.4]]), '#e0b06a', '#b27f3f');
      line(c, [[-8, -10.4], [9, -10.4]], 1.6, '#8a5a2b');
      line(c, [[-9, 2], [8, 2]], 1.6, '#8a5a2b');
      tongue(c, [[[-18, 18], [-10, 13], [0, 11], [9, 12], [11, 16], [3, 16.6]], 3, 3.4]);
    },

    /* ---------- boxes, eggs and armies ---------- */
    // Somebody upstream is very careless. There is somebody in it.
    boxes(c, t) {
      const wood = () => c.roundRect(-15, -5, 30, 21, 1.6),
        lid = () => c.roundRect(-17.4, -3.4, 34.8, 6.4, 1.4);
      cut(c, wood, '#dba25c', '#a86f35', 2, 1.8);
      inside(c, wood, () => {
        c.fillStyle = '#241a14';
        c.fillRect(-20, -6, 40, 9.6);
        for (const x of [-5.4, 5.4]) line(c, [[x, 4], [x, 18]], 1.6, '#8a5a2b');
      });
      for (const x of [-4.2, 4.2]) eye(c, x, -0.6, 3.5, { ink: '#241a14', lx: 0.4, ly: -0.5 });
      c.save();
      c.translate(-15, -4.6);
      c.rotate(-0.24 + Math.sin(t * 2.2) * 0.03);
      c.translate(15, 0);
      cut(c, lid, '#e8b673', '#b37a3d', 2, 1.4);
      for (const x of [-13.4, 13.4]) dot(c, x, -0.4, 1, 1, '#7a4c22');
      c.restore();
      // and a label on a string
      line(c, [[11, 5], [13.4, 8.4], [12, 11]], 1.6, INK);
      c.translate(11.4, 13.4);
      c.rotate(0.34);
      cut(c, () => poly(c, [[0, -4.4], [4.6, -1.8], [4.6, 7], [-4.6, 7], [-4.6, -1.8]]), '#fff6dc', '#d8c69a', 1.6, 1);
      dot(c, 0, -1.8, 1, 1, INK);
      for (const y of [1.4, 4]) line(c, [[-2.4, y], [2.4, y]], 1, '#8a7d62');
    },
    // You do not have that kind of ear.
    shake(c, t) {
      c.save();
      c.rotate(0.2 + Math.sin(t * 9) * 0.05);
      const box = () => c.roundRect(-11, -11, 22, 22, 2);
      cut(c, box, '#dba25c', '#a86f35');
      inside(c, box, () => {
        for (const x of [-4, 4]) line(c, [[x, -12], [x, 12]], 1.5, '#8a5a2b');
        c.fillStyle = '#e9bd7c';
        c.fillRect(-12, -2.6, 24, 5.2);
        c.fillStyle = '#8a5a2b';
        c.fillRect(-12, 2.6, 24, 1.2);
      });
      for (const x of [-8.6, 8.6]) dot(c, x, 0, 1, 1, '#7a4c22');
      c.restore();
      for (const d of [-1, 1])
        for (const r of [16.4, 20.6]) {
          const a = r > 18 ? 0.34 : 0.44;
          for (const [w, col] of [[5, INK], [2.1, '#fff6d6']]) {
            c.beginPath();
            c.arc(0, 0, r, (d > 0 ? 0 : Math.PI) - a + 0.2, (d > 0 ? 0 : Math.PI) + a + 0.2);
            c.lineWidth = w;
            c.strokeStyle = col;
            c.stroke();
          }
        }
    },
    // Twenty minutes, and nobody needs to know.
    naps(c, t) {
      const shape = () => {
        c.moveTo(-9.4, -14);
        c.lineTo(9.4, -14);
        c.bezierCurveTo(9.6, -5, 2, -4, 2, 0);
        c.bezierCurveTo(2, 4, 9.6, 5, 9.4, 14);
        c.lineTo(-9.4, 14);
        c.bezierCurveTo(-9.6, 5, -2, 4, -2, 0);
        c.bezierCurveTo(-2, -4, -9.6, -5, -9.4, -14);
        c.closePath();
      };
      c.save();
      c.translate(-4, 1);
      c.rotate(0.14);
      cut(c, shape, '#eefaf4', '#b4d6cb', 2, 1.6);
      inside(c, shape, () => {
        c.fillStyle = GOLD;
        c.beginPath();
        c.moveTo(-12, -7.4);
        c.quadraticCurveTo(0, -5, 12, -7.4);
        c.lineTo(0, 1.4);
        c.closePath();
        c.fill();
        c.fillRect(-0.8, -1, 1.6, 12);
        c.beginPath();
        c.moveTo(-12, 16);
        c.lineTo(-9, 12.4);
        c.quadraticCurveTo(0, 2.6, 9, 12.4);
        c.lineTo(12, 16);
        c.closePath();
        c.fill();
      });
      for (const y of [-15.6, 15.6]) cut(c, () => c.roundRect(-12, y - 2.3, 24, 4.6, 2), '#c98a4a', '#935f2c', 1.8, 0.9);
      c.restore();
      // it is asleep
      for (const [x, y, s] of [[11.4, 1.6, 0.9], [15.8, -7.4, 1.2]]) {
        const k = s * (1 + Math.sin(t * 2 + x) * 0.06),
          z = [[x - 2.9 * k, y - 3 * k], [x + 2.9 * k, y - 3 * k], [x - 2.9 * k, y + 3 * k], [x + 2.9 * k, y + 3 * k]];
        for (const [w, col] of [[5, INK], [2.2, '#fff6d6']]) {
          c.beginPath();
          z.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke();
        }
      }
    },
    // You meant to do that. The hand of it is a tongue.
    timing(c, t) {
      c.translate(-2, 1);
      cut(c, () => c.roundRect(-3, -19.4, 6, 6, 1.6), '#c9d6da', '#8fa3ab', 1.8, 0.9);
      cut(c, () => disc(c, 0, 2, 15.8), '#c9d6da', '#8fa3ab');
      dot(c, 0, 2, 12.8, 12.8, '#fffaf0');
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          r = i % 3 ? 10.8 : 9.2;
        line(c, [[Math.sin(a) * r, 2 - Math.cos(a) * r], [Math.sin(a) * 11.8, 2 - Math.cos(a) * 11.8]], i % 3 ? 1 : 1.7, '#59625f');
      }
      tongue(c, [[[-0.6, 2.6], [2.6, -0.8], [6, -3.4], [10.4, -6.6]], 1.9, 3]);
      dot(c, -0.4, 2.4, 2.7, 2.7, INK);
      c.translate(14, -10);
      c.scale(0.42, 0.42);
      TE.flies.FLIES.fly(c, 0.3, t);
    },
    // Somebody has knitted it something.
    warm(c, t) {
      cut(c, () => disc(c, 0, 4.8, 13.6, 12.8), '#e3f7ee', '#9ccfbf');
      spawnling(c, -1, 8.2, 1.2, Math.sin(t * 2.4) * 0.5);
      shine(c, 8, 2.6, 1.2, 2, -0.5, 0.9);
      const hat = () => {
        c.moveTo(-13.8, -3.6);
        c.bezierCurveTo(-12.4, -17.4, 12.4, -17.4, 13.8, -3.6);
        c.quadraticCurveTo(0, 0.6, -13.8, -3.6);
        c.closePath();
      };
      cut(c, hat, '#e2574c', '#a5332f');
      inside(c, hat, () => {
        c.beginPath();
        c.moveTo(-16, -8.6);
        c.quadraticCurveTo(0, -5, 16, -8.6);
        c.lineWidth = 3.4;
        c.strokeStyle = '#fff3d6';
        c.stroke();
        for (let i = -4; i < 5; i++) line(c, [[i * 3, -8.4 + Math.abs(i) * -0.3], [i * 3, -5.4 + Math.abs(i) * -0.3]], 0.9, '#d9c49a');
      });
      rod(c, [[-13.4, -3.4], [-7, -1.7], [0, -1.1], [7, -1.7], [13.4, -3.4]], 3.2, '#ef7a68', 1.6);
      cut(c, () => disc(c, 0, -15.8, 3.9), '#fff3d6', '#d8c69a', 1.8, 1);
    },
    // The same view. Slightly damper.
    nests(c, t) {
      const leaf = (x, y, s, turn) => {
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        const bowl = () => {
          c.moveTo(-14, -1);
          c.quadraticCurveTo(-13, 9.6, 0, 9.8);
          c.quadraticCurveTo(13, 9.6, 14, -1);
          c.quadraticCurveTo(0, 5, -14, -1);
          c.closePath();
        };
        cut(c, () => disc(c, 0, -1, 14, 4.4), '#3f8d45', '#2f6f38', 2 / s, 1);
        cut(c, () => disc(c, 0, -5, 8.6, 8.4), '#e3f7ee', '#9ccfbf', 1.8 / s, 1.4);
        c.save();
        c.translate(0, -4.6);
        c.scale(turn, 1);
        spawnling(c, 0, 0, 0.78, Math.sin(t * 2 + x) * 0.5);
        c.restore();
        shine(c, 4.4, -9, 1.7, 0.9, 0.7, 1);
        cut(c, bowl, '#8fd058', '#4f9a3f', 2 / s, 1.6);
        for (const d of [-0.62, 0, 0.62]) line(c, [[d * 8, 4.4 - Math.abs(d) * 1.4], [d * 13, 8.4 - Math.abs(d) * 3]], 1.1, '#c5ec95');
        c.restore();
      };
      leaf(7, -6, 0.74, -1);
      leaf(-3.4, 7, 1, 1);
    },
    // There is a committee now.
    seats(c) {
      const S = '#aebcc4',
        S2 = '#74858f',
        G1 = '#5fae5a',
        G2 = '#357a41';
      for (const [x, y] of [[-10.6, 16], [10.6, 16], [0, 17.8]]) {
        rod(c, [[0, 11.4], [x, y - 1.8]], 2.6, S, 1.6);
        cut(c, () => disc(c, x, y, 2.3), S2, null, 1.5);
      }
      rod(c, [[0, 4], [0, 12]], 3, S, 1.7);
      for (const d of [-1, 1]) {
        rod(c, [[d * 11, 3.4], [d * 13.4, -1.6]], 2, S, 1.5);
        rod(c, [[d * 13.8, -3], [d * 10.4, -3.2]], 3, G2, 1.6);
      }
      const back = () => c.roundRect(-9.6, -18.4, 19.2, 18.4, 6);
      cut(c, back, G1, G2, 2, 1.8);
      inside(c, back, () => {
        for (const x of [-3.4, 3.4]) line(c, [[x, -20], [x, 2]], 1.1, G2);
      });
      cut(c, () => c.roundRect(-11.8, -0.6, 23.6, 7.4, 3.4), '#7cc56c', G2, 2, 1.4);
    },
    // It is meant for you.
    calls(c) {
      c.rotate(-0.07);
      const paper = () => c.roundRect(-13.6, -18.6, 27.2, 37.2, 1.4),
        RED = '#e2574c',
        PALE = '#fff3d6';
      cut(c, paper, '#fbf1d2', '#d3bf8d', 2, 1.6);
      inside(c, paper, () => {
        c.fillStyle = RED;
        c.fillRect(-16, 9.6, 32, 12);
        // YOU
        line(c, [[-10, 11.4], [-7.4, 14], [-7.4, 16.6]], 1.9, PALE);
        line(c, [[-4.8, 11.4], [-7.4, 14]], 1.9, PALE);
        line(c, [[5, 11.4], [5, 15.2], [7.4, 16.6], [9.8, 15.2], [9.8, 11.4]], 1.9, PALE);
        c.beginPath();
        c.ellipse(0, 14, 2.6, 2.6, 0, 0, TAU);
        c.lineWidth = 1.9;
        c.strokeStyle = PALE;
        c.stroke();
      });
      head(c, 'you', 0, -7, 0.25, { look: { x: 0, y: 0 }, awake: 1 });
      // and the finger, which follows you round the room
      const fist = () => {
        disc(c, 0.6, 5.4, 7, 4.6);
        disc(c, -5.4, 3.2, 2.4, 3.2, -0.4);
      };
      cut(c, fist, SKIN, SKIN2, 1.8, 1.2);
      for (const x of [3.4, 5.6]) line(c, [[x, 3], [x + 0.4, 7.2]], 1.2, SKIN2);
      cut(c, () => disc(c, -1, 4.6, 4.3, 4.1), '#c3d472', '#8a9c3c', 1.9, 1);
      for (const r of [1.3, 2.6]) {
        c.beginPath();
        c.arc(-1, 5, r, 3.5, 5.9);
        c.lineWidth = 0.7;
        c.strokeStyle = '#8a9c3c';
        c.stroke();
      }
    },
    // Those in favour.
    quorum(c, t) {
      const arm = (x, tall, turn, k, fill, dark) => {
        c.save();
        c.translate(x, 17);
        c.rotate(turn);
        c.scale(k, k);
        const top = -tall,
          tips = [[-6.8, top - 1], [-2.7, top - 6], [2.7, top - 6], [6.8, top - 1]],
          roads = [[[[0, 0], [0, top + 4]], 3.6, 3]].concat(tips.map(p => [[[0, top + 3], p], 2.1, 1.5]));
        tube(c, roads, fill, dark, 2 / k);
        for (const p of tips) cut(c, () => disc(c, p[0], p[1], 2.7), fill, dark, 1.7 / k, 0.8);
        c.restore();
      };
      const w = i => Math.sin(t * 2.6 + i * 2) * 0.03;
      arm(-6.6, 19, -0.36 + w(0), 0.84, '#e0a366', '#a86c36');
      arm(6.8, 20, 0.36 + w(1), 0.84, '#6d9ce6', '#3f63b4');
      arm(0, 26, w(2), 0.98, '#9ccc4e', '#6f9f37');
    },
    // It has shrunk. Its shadow has not been told.
    stays(c) {
      const e = TE.toads.LOOKS.redeye.eye,
        z = 27;
      shade(c, 'redeye', -2, 15, z, '#8d7bb0');
      for (const d of [-1, 1]) dot(c, -2 + (d * e.x * z) / 100, 15 + (e.y * z) / 100, (e.r * z) / 130, (e.r * z) / 130, '#6a5a90');
      toad(c, 'redeye', 8.6, 18, 11.4, { look: { x: -0.2, y: -0.4 }, awake: 1 });
    }
  };

  // Every picture tidies up after itself, and can be called without a time.
  TE.icons = TE.icons || {};
  TE.icons.GENES = Object.fromEntries(
    Object.entries(GENES).map(([id, draw]) => [
      id,
      (c, t = 0) => {
        c.save();
        c.lineJoin = c.lineCap = 'round';
        draw(c, t);
        c.restore();
      }
    ])
  );
})(typeof window !== 'undefined' ? window : globalThis);
