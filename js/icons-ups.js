/* Toadal Eclipse: the icons.
   UPS has one small picture for every upgrade that does not belong to a species, drawn around (0,0) in a 40 by 40 box
   like the flies. UI has the few the interface needs. The cow, the log and the stork live here too, because each is
   both an icon and somebody in the pond: there (x,y) is the ground or the waterline and size is how tall they stand. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, mirrored, oval, line, mix, alpha, seeded, TAU } = TE.draw;
  const { LOOKS, HATS, drawToad } = TE.toads;
  const { drawFly } = TE.flies;
  const INK = '#1d2630',
    PINK = '#ff6d8a',
    EDGE = '#a82a4c',
    RED = '#d8403c',
    CREAM = '#fffdf0',
    GOLD = '#ffce3a',
    WOOD = '#b3743f',
    STEEL = '#c9d6dc';
  const SHADE = 'rgba(29,38,48,.17)',
    GLOW = 'rgba(255,255,255,.7)',
    BUZZ = '#e39a2d';

  /* ---------- scissors ---------- */
  // One cut-out shape: a flat colour, then whatever is painted on it, then the dark edge.
  function cut(c, path, fill, on, lw = 2, ink = INK) {
    c.beginPath();
    path();
    c.fillStyle = fill;
    c.fill();
    if (on) {
      c.save();
      c.clip();
      on();
      c.restore();
    }
    if (lw) {
      c.beginPath();
      path();
      c.lineWidth = lw;
      c.strokeStyle = ink;
      c.lineCap = c.lineJoin = 'round';
      c.stroke();
    }
  }
  const curve = (c, pts, fill, on, lw, ink) => cut(c, () => smooth(c, pts), fill, on, lw, ink);
  const poly = (c, pts, fill, on, lw, ink) =>
    cut(
      c,
      () => {
        pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        c.closePath();
      },
      fill,
      on,
      lw,
      ink
    );
  const disc = (c, x, y, rx, ry, fill, on, lw, ink) => cut(c, () => c.ellipse(x, y, rx, ry, 0, 0, TAU), fill, on, lw, ink);
  const box = (c, x, y, w, h, r, fill, on, lw, ink) => cut(c, () => c.roundRect(x, y, w, h, r), fill, on, lw, ink);
  const spot = (c, x, y, rx, ry, col, rot) => {
    oval(c, x, y, rx, ry, rot);
    c.fillStyle = col;
    c.fill();
  };
  const rod = (c, pts, w, col, lw = 1.2, ink = INK) => {
    line(c, pts, w + lw * 2, ink);
    line(c, pts, w, col);
  };
  const put = (c, x, y, k, rot, fn) => {
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.scale(k, k);
    fn();
    c.restore();
  };

  /* ---------- the cow ---------- */
  // She came with flies. She stands side-on, but she likes to see who it is. Coat 0 is the first cow; the rest are other cows.
  const COATS = [
    ['#fbf5e4', '#3c4350'],
    ['#fbf1dc', '#a9693a'],
    ['#b87a45', '#fbf1dc'],
    ['#e9c08a', '#fbf1dc']
  ];
  const now = (t, every, long, off = 0) => {
    const k = ((((t + off) % every) + every) % every) / long;
    return k < 1 ? Math.sin(k * Math.PI) : 0;
  }; // 0, and briefly 1, now and then
  function daisy(c, x, y, r) {
    for (const g of [1.3, 0])
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + 0.3;
        spot(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42 + g, r * 0.42 + g, g ? INK : '#fff');
      }
    spot(c, x, y, r * 0.38, r * 0.38, GOLD);
  }
  // Her face, with (0,0) between the eyes. The jaw never stops. Mostly there is a daisy in it.
  function cowHead(c, t, [coat, patch], w, flower = 1, { moo = 0, shut = 0 } = {}) {
    const pink = '#f2b0a4',
      chew = moo ? 0 : Math.sin(t * 5.2),
      lid = -5.2 + 9 * Math.max(shut, now(t, 4.7, 0.22));
    for (const d of [-1, 1]) {
      c.save();
      c.translate(d * 13, -11);
      c.rotate(d * (0.16 - 0.5 * now(t, d > 0 ? 5.1 : 6.7, 0.35, d)));
      curve(
        c,
        [
          [0, -4],
          [d * 10, -7],
          [d * 20, -1],
          [d * 11, 5],
          [0, 4]
        ],
        patch,
        () => spot(c, d * 9, 1.4, 8, 2.8, pink),
        w
      );
      c.restore();
      curve(
        c,
        [
          [d * 5, -15],
          [d * 7, -22],
          [d * 13, -28],
          [d * 12.5, -20],
          [d * 11, -13]
        ],
        '#f2e2b8',
        null,
        w
      );
    }
    disc(c, chew * 2.4, 24.5 + moo * 6, 10.5, 6 + Math.abs(chew) * 0.8 + moo * 4, pink, () => spot(c, 0, 24, 14, 12 + moo * 5, moo ? '#7d1f35' : SHADE), w);
    if (flower)
      put(c, 9 + chew * 2, 25, 1, chew * 0.16, () => {
        rod(
          c,
          [
            [-3, 0],
            [6, 2],
            [13, -3]
          ],
          1.8,
          '#5fae4a',
          w * 0.45
        );
        daisy(c, 15, -5, 7);
      });
    curve(
      c,
      mirrored([
        [0, -19],
        [10, -18],
        [17, -9],
        [15.5, 4],
        [12, 16],
        [0, 20]
      ]),
      coat,
      () => {
        c.beginPath();
        smooth(c, [
          [-22, -24],
          [-2, -24],
          [-3, -10],
          [-2, 2],
          [-9, 10],
          [-20, 4]
        ]);
        c.fillStyle = patch;
        c.fill();
      },
      w
    );
    curve(
      c,
      [
        [-9, -15],
        [-8, -22],
        [-2, -20],
        [2, -26],
        [5, -20],
        [10, -19],
        [6, -13],
        [2, -9],
        [-1, -14],
        [-5, -10]
      ],
      patch,
      null,
      w * 0.8
    );
    curve(
      c,
      mirrored([
        [0, 8],
        [10, 7.5],
        [17, 14],
        [14, 23],
        [0, 26]
      ]),
      pink,
      () => {
        spot(c, -9, 26, 15, 6, SHADE);
        spot(c, 8, 11.5, 4, 1.7, GLOW, 0.3);
      },
      w
    );
    for (const d of [-1, 1]) spot(c, d * 6.4, 15.5, 1.9, 2.6, INK, d * 0.4);
    for (const d of [-1, 1])
      disc(
        c,
        d * 8.8,
        -2.5,
        5,
        5.6,
        '#8c5a34',
        () => {
          spot(c, d * 8.8, -1, 3.3, 2.7, '#17120e');
          spot(c, d * 8.8 + 1.5, -2.2, 1.15, 1.1, '#fff');
          poly(
            c,
            [
              [d * 8.8 - 8, -12],
              [d * 8.8 + 8, -12],
              [d * 8.8 + 8, lid],
              [d * 8.8 - 8, lid]
            ],
            d < 0 ? patch : coat,
            null,
            w * 0.7
          );
        },
        w * 0.8
      );
  }
  function drawCow(c, x, y, size, t = 0, flip = false, o = {}) {
    const fur = COATS[(o.coat === undefined ? +flip : o.coat) % COATS.length],
      [coat, patch] = fur,
      w = o.line || 3,
      far = mix(coat, INK, 0.22),
      flick = o.calm ? 0 : now(t, 4.3, 0.8);
    c.save();
    c.translate(x, y);
    c.scale((size / 100) * (flip ? -1 : 1), size / 100);

    const tx = -67 - flick * 13,
      ty = -27 - flick * 46 + Math.sin(t * 1.3) * 1.5; // tail
    rod(
      c,
      [
        [-50, -70],
        [-63 - flick * 6, -60 - flick * 13],
        [tx, ty]
      ],
      4,
      coat,
      w * 0.8
    );
    put(c, tx, ty, 1, flick * 1.5 + 0.08, () =>
      curve(
        c,
        [
          [0, -3],
          [4.6, 5],
          [1, 15],
          [-4, 6]
        ],
        patch === '#fbf1dc' ? far : patch,
        null,
        w * 0.8
      )
    );
    // o.walk: how far through a step she is, in radians. Without it she stands, which is most of what she does.
    const leg = (q, col, step = 0) => {
      const a = o.walk === undefined ? 0 : Math.sin(o.walk + step) * 0.3;
      c.save();
      if (a) {
        c.translate(q, -44);
        c.rotate(a);
        c.translate(-q, 44 - Math.max(0, Math.cos(o.walk + step)) * 4);
      }
      poly(
        c,
        [
          [q - 9, -44],
          [q + 9, -44],
          [q + 6, -15],
          [q + 7.5, -1.5],
          [q - 7.5, -1.5],
          [q - 6, -15]
        ],
        col,
        () => {
          c.fillStyle = '#4b4038';
          c.fillRect(q - 12, -10, 24, 12);
        },
        w
      );
      c.restore();
    };
    leg(-27, far, 3.1);
    leg(16, far, 1.2);
    curve(
      c,
      [
        [-30, -36],
        [-8, -36],
        [-7, -24],
        [-18, -16.5],
        [-29, -23]
      ],
      '#f2b0a4',
      () => spot(c, -28, -20, 14, 8, SHADE),
      w
    );
    leg(-44, coat);
    leg(33, coat, 4.4);
    curve(
      c,
      [
        [-56, -58],
        [-48, -77],
        [-24, -78],
        [6, -75],
        [32, -79],
        [47, -63],
        [43, -41],
        [25, -28],
        [-8, -24],
        [-37, -27],
        [-54, -39]
      ],
      coat,
      () => {
        for (const q of [
          [
            [-46, -90],
            [-16, -90],
            [-12, -66],
            [-23, -50],
            [-39, -54],
            [-47, -68]
          ],
          [
            [6, -90],
            [31, -90],
            [28, -64],
            [15, -48],
            [4, -56],
            [2, -70]
          ],
          [
            [-62, -48],
            [-50, -46],
            [-43, -34],
            [-53, -24],
            [-66, -32]
          ]
        ]) {
          c.beginPath();
          smooth(c, q);
          c.fillStyle = patch;
          c.fill();
        }
        spot(c, -26, -20, 58, 15, SHADE);
      },
      w
    );
    // two or three flies, round and round; the far side of the lap goes behind her head
    const laps = o.flies === undefined ? 3 : o.flies,
      buzz = front => {
        for (let i = 0; i < laps; i++) {
          const a = t * (1.5 + i * 0.23) + i * 2.1;
          if (Math.sin(a) > 0 === front) drawFly(c, 'fly', 50 + Math.cos(a) * 36, -97 + Math.sin(a) * 9 - i * 4, 15, t + i, Math.cos(a) * -0.3);
        }
      };
    buzz(false);
    put(c, 51, -68, 1, Math.sin(t * 0.9) * 0.035 + 0.04 - (o.head || 0), () => cowHead(c, t, fur, w, 1, o));
    buzz(true);
    c.restore();
  }

  /* ---------- the kings ---------- */
  const crown = (c, x, y, k, rot = 0) => put(c, x, y, k, rot, () => HATS.crown(c));
  // Where something stands in the pond: rings going out, and a bright line where the water touches it.
  function rings(c, x, y, r, t) {
    for (const i of [0, 0.5]) {
      const k = (((t * 0.28 + i) % 1) + 1) % 1;
      c.beginPath();
      c.ellipse(x, y, r * (0.95 + k * 0.5), r * (0.95 + k * 0.5) * 0.17, 0, 0, TAU);
      c.lineWidth = 1.6;
      c.strokeStyle = `rgba(236,255,240,${0.5 * (1 - k)})`;
      c.stroke();
    }
  }
  // King Log. He does nothing. He does it every day.
  function drawLog(c, x, y, size, t = 0, o = {}) {
    const w = o.line || 3,
      bob = o.dry ? 0 : Math.sin(t * 1.1) * 1.3,
      bark = '#94683f',
      dark = '#6d4829';
    c.save();
    c.translate(x, y);
    c.scale(size / 100, size / 100);
    if (!o.dry) {
      spot(c, -4, 3, 98, 14, 'rgba(3,30,32,.3)');
      rings(c, -2, 3, 92, t);
    }
    c.save();
    if (!o.dry) {
      c.beginPath();
      c.moveTo(-140, -160);
      c.lineTo(140, -160);
      c.lineTo(140, 1);
      c.quadraticCurveTo(0, 9, -140, 1);
      c.clip();
    }
    c.translate(0, bob);
    if (!o.dry) c.rotate(Math.sin(t * 0.8) * 0.012);
    rod(
      c,
      [
        [-50, -50],
        [-55, -64],
        [-64, -70]
      ],
      7,
      bark,
      w * 0.8
    );
    curve(
      c,
      [
        [-63, -71],
        [-72, -83],
        [-88, -82],
        [-83, -71],
        [-72, -66]
      ],
      '#6fae4a',
      () =>
        line(
          c,
          [
            [-60, -70],
            [-86, -80]
          ],
          1.8,
          '#3f7a34'
        ),
      w * 0.8
    );
    cut(
      c,
      () => {
        c.moveTo(-68, -56);
        c.quadraticCurveTo(-20, -60, 14, -56);
        c.quadraticCurveTo(44, -53, 68, -57);
        c.lineTo(68, 8);
        c.quadraticCurveTo(0, 14, -68, 8);
        c.bezierCurveTo(-88, 2, -88, -50, -68, -56);
        c.closePath();
      },
      bark,
      () => {
        spot(c, -24, 8, 96, 22, dark);
        for (const q of [
          [-34, -41, 12],
          [-58, -27, -18],
          [2, -27, 42],
          [-76, -14, -50]
        ])
          line(
            c,
            [
              [q[0], q[1]],
              [(q[0] + q[2]) / 2, q[1] + 2.4],
              [q[2], q[1] - 0.5]
            ],
            2.8,
            dark
          );
        curve(
          c,
          [
            [-90, -64],
            [-36, -64],
            [-38, -48],
            [-47, -43],
            [-56, -49],
            [-66, -38],
            [-78, -42]
          ],
          '#7fae52',
          null,
          0
        );
      },
      w
    );
    cut(
      c,
      () => c.ellipse(68, -24.5, 15, 32.5, 0, 0, TAU),
      '#ecca94',
      () => {
        spot(c, 62, 4, 16, 22, 'rgba(120,72,30,.22)');
        for (const q of [0.94, 0.56, 0.2]) {
          c.beginPath();
          c.ellipse(68, -24.5, 11 * q, 25 * q, 0, 0, TAU);
          c.lineWidth = 2.2;
          c.strokeStyle = '#bd8c52';
          c.stroke();
        }
      },
      w
    );
    if (!o.bare) crown(c, 14, -56, 0.88, -0.1);
    c.restore();
    if (!o.dry)
      for (const q of [
        [-88, 0, 92],
        [-60, 4.5, 40]
      ])
        line(
          c,
          [
            [q[0], q[1]],
            [(q[0] + q[2]) / 2, q[1] + 3.6],
            [q[2], q[1]]
          ],
          q[1] ? 1.4 : 2.4,
          q[1] ? 'rgba(236,255,240,.35)' : 'rgba(236,255,240,.75)'
        );
    c.restore();
  }
  // King Stork. Very tall, very well dressed, looking down at everybody and choosing.
  function drawStork(c, x, y, size, t = 0, o = {}) {
    const w = o.line || 2.6,
      white = '#fdfaf0',
      red = '#ee5d3c',
      deep = '#c4462c',
      hx = 20 + Math.sin(t * 0.6) * 1.4,
      hy = -82 + Math.sin(t * 0.9) * 0.6;
    c.save();
    c.translate(x, y);
    c.scale((size / 100) * (o.flip ? -1 : 1), size / 100);
    if (!o.dry) for (const q of [-7, 4]) rings(c, q, 0, 9, t + q);
    for (const [q, col] of [
      [
        [
          [2, -42],
          [2.5, -21],
          [4, 0]
        ],
        deep
      ],
      [
        [
          [-7, -42],
          [-8.5, -21],
          [-7, 1]
        ],
        red
      ]
    ]) {
      rod(c, q, 2.4, col, w * 0.62);
      spot(c, q[1][0], q[1][1], 2.3, 2.3, col);
    }
    // neck, head and body share one outline, so all the dark goes down first
    const neck = [
        [2, -50],
        [14, -59],
        [10, -71],
        [hx - 3, hy + 2]
      ],
      body = [
        [11, -54],
        [4, -62],
        [-8, -62],
        [-20, -54],
        [-28, -45],
        [-18, -40],
        [-4, -37],
        [7, -42]
      ];
    line(c, neck, 7 + w * 2, INK);
    c.beginPath();
    smooth(c, body);
    c.lineWidth = w * 2;
    c.strokeStyle = INK;
    c.stroke();
    spot(c, hx, hy, 8.4 + w, 7.6 + w, INK, 0.3);
    c.beginPath();
    smooth(c, body);
    c.fillStyle = white;
    c.fill();
    line(c, neck, 7, white);
    spot(c, hx, hy, 8.4, 7.6, white, 0.3);
    curve(
      c,
      [
        [1, -55],
        [-6, -63.5],
        [-20, -61],
        [-38, -49],
        [-55, -35],
        [-42, -36],
        [-38, -31],
        [-27, -34],
        [-12, -41],
        [-1, -47]
      ],
      white,
      () => {
        c.beginPath();
        smooth(c, [
          [-16, -54],
          [-30, -64],
          [-66, -42],
          [-46, -22],
          [-18, -31],
          [-10, -42]
        ]);
        c.fillStyle = '#2f3742';
        c.fill();
      },
      w * 0.9
    );
    c.save();
    c.translate(hx, hy);
    c.rotate(0.1 + Math.sin(t * 0.5) * 0.07 - (o.up || 0)); // up: he throws his head back, to clatter
    if (o.beak)
      put(c, 5, 2, 1, o.beak * 0.24, () =>
        poly(
          c,
          [
            [-1, -1],
            [35, 15],
            [34, 17],
            [-1, 4]
          ],
          deep,
          null,
          w * 0.8
        )
      );
    poly(
      c,
      [
        [6.5, -4.6],
        [42, 17],
        [41, 19.4],
        [4.5, 5.4]
      ],
      red,
      () =>
        line(
          c,
          [
            [3, 4.4],
            [42, 21]
          ],
          4,
          deep
        ),
      w * 0.8
    );
    if (now(t, 5.3, 0.22) > 0.4)
      line(
        c,
        [
          [-1.5, -0.4],
          [4, 0.8]
        ],
        1.6,
        INK
      );
    else {
      spot(c, 2.2, -0.4, 4, 2.7, INK, 0.32);
      spot(c, 1.5, -1.2, 1, 1, '#fff');
    }
    crown(c, -2, -6.4, 0.29, -0.18);
    c.restore();
    c.restore();
  }

  /* ---------- borrowed toads ---------- */
  const HEAD = [
    [0, -86],
    [22, -86],
    [42, -76],
    [52, -60],
    [47, -44],
    [27, -35],
    [0, -33]
  ]; // the ordinary head, as in toads.js
  const sharp = c => {
    const m = c.getTransform();
    return Math.hypot(m.a, m.b) || 2;
  }; // device pixels per unit just now, so nobody comes out blurred
  const toad = (c, id, x, y, size, pose) => drawToad(c, id, x, y, size, pose, sharp(c));
  const bug = (c, x, y, size, rot = 0, flap = 0.4) => drawFly(c, 'fly', x, y, size, 0, rot, flap);
  // Only the head of a toad, cut out along the jaw. (x,y) is the bottom of its chin.
  function head(c, id, x, y, size, pose = {}, lw = 1.7) {
    const L = LOOKS[id],
      k = size / 100,
      E = L.eye,
      half = L.head || HEAD,
      path = () => {
        smooth(c, mirrored(half));
        for (const d of [-1, 1]) {
          c.moveTo(d * E.x + E.r + 2.8, E.y + 1);
          c.ellipse(d * E.x, E.y + 1, E.r + 2.8, E.r + 2, 0, 0, TAU);
        }
      };
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.translate(0, -half[half.length - 1][1]);
    c.beginPath();
    path();
    c.lineWidth = (lw * 2) / k;
    c.lineJoin = 'round';
    c.strokeStyle = L.ink;
    c.stroke();
    c.beginPath();
    path();
    c.clip();
    for (const d of pose.cross ? [-1, 1] : [0]) {
      c.save();
      if (d) {
        c.beginPath();
        c.rect(d < 0 ? -90 : 0, -130, 90, 130);
        c.clip();
      }
      drawToad(c, id, 0, 0, 100, d ? { ...pose, look: { x: -d, y: pose.look ? pose.look.y : 0 } } : pose, sharp(c));
      c.restore();
    }
    c.restore();
  }
  // The tongue. Same as the one in the pond: dark edge, wet streak, sticky round tip.
  function tongue(c, pts, w = 3.2, o = {}) {
    const e = pts[pts.length - 1],
      path = () => {
        c.beginPath();
        if (o.zig) pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        else smooth(c, pts, false);
      };
    c.lineCap = c.lineJoin = 'round';
    for (const [k, col] of [
      [1.85, EDGE],
      [1.1, PINK],
      [0.3, 'rgba(255,214,222,.8)']
    ]) {
      path();
      c.lineWidth = w * k;
      c.strokeStyle = col;
      c.stroke();
    }
    if (!o.bare) {
      spot(c, e[0], e[1], w * 1.45, w * 1.45, EDGE);
      spot(c, e[0], e[1], w * 1.05, w * 1.05, PINK);
      spot(c, e[0] + w * 0.3, e[1] - w * 0.35, w * 0.36, w * 0.3, 'rgba(255,230,235,.95)');
    }
  }
  const buzz = (c, pts, w = 1.8) => line(c, pts, w, BUZZ); // little marks for sound, bumps and speed: this colour shows on both cards
  function egg(c, x, y, r, lw = 1.4) {
    disc(c, x, y, r, r, '#d3efe6', () => spot(c, x - r * 0.5, y + r * 0.5, r * 1.1, r * 0.9, 'rgba(60,140,130,.25)'), lw);
    spot(c, x - r * 0.06, y + r * 0.06, r * 0.42, r * 0.42, INK);
    spot(c, x + r * 0.42, y - r * 0.46, r * 0.24, r * 0.18, '#fff', -0.6);
  }

  const plate = (c, x, y, r) =>
    disc(c, x, y, r, r, CREAM, () => {
      spot(c, x - r * 0.6, y + r * 0.6, r * 0.86, r * 0.64, SHADE);
      c.beginPath();
      c.arc(x, y, r * 0.72, 0, TAU);
      c.lineWidth = 1.5;
      c.strokeStyle = '#7fb6cf';
      c.stroke();
    });
  // One wing, for when that is all that is left. d is the side it came from.
  const wing = (c, x, y, len, a, d = 1) =>
    put(c, x, y, len / 19, a, () => {
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(d * 5.7, -11, d * 20, -10.4, d * 19, -1.1);
      c.bezierCurveTo(d * 18, 4.6, d * 6.6, 4.4, 0, 0);
      c.closePath();
      c.fillStyle = '#e3f4fb';
      c.fill();
      c.lineWidth = (1.5 * 19) / len;
      c.lineJoin = c.lineCap = 'round';
      c.strokeStyle = '#45525f';
      c.stroke();
      c.beginPath();
      c.moveTo(d * 3, -1);
      c.quadraticCurveTo(d * 9.5, -5.5, d * 15.5, -4.6);
      c.lineWidth = 19 / len;
      c.strokeStyle = 'rgba(29,38,48,.45)';
      c.stroke();
    });
  const leg = (c, pts, w, L) => rod(c, pts, w, L.skin, 1.2, L.ink);

  /* ---------- upgrades ---------- */
  const UPS = {
    reflex1(c) {
      // the doctor's little hammer
      put(c, 0.8, -1, 0.95, 0, () => {
        head(c, 'you', -6, 17, 27, { open: 0.6, look: { x: 0.3, y: -0.9 }, awake: 1 });
        tongue(
          c,
          [
            [-6, 11],
            [3.5, 13.5],
            [11, 10],
            [12, 2]
          ],
          2.6
        );
        bug(c, 12, -1.5, 14, 0.1);
        put(c, -6, -4.5, 1, -0.13, () => {
          curve(
            c,
            [
              [-6, -5],
              [-3, -8.5],
              [3, -8.5],
              [6, -5],
              [3.6, 1.5],
              [1.7, 7],
              [-1.7, 7],
              [-3.6, 1.5]
            ],
            '#f5873b',
            () => {
              spot(c, -5, 0, 3.4, 10, SHADE, -0.2);
              spot(c, 2.6, -5.8, 1.6, 1.1, GLOW, 0.3);
            }
          );
          rod(
            c,
            [
              [-7.5, -2.5],
              [22, -2.5]
            ],
            1.7,
            STEEL,
            1.1
          );
          rod(
            c,
            [
              [14, -2.5],
              [22, -2.5]
            ],
            2.8,
            '#5b6b76',
            1.1
          );
        });
      });
    },
    spit1(c) {
      spot(c, -10, -5.8, 2.6, 4.4, INK);
      spot(c, -10, -6.4, 1.3, 3, '#a9deeb');
      tongue(
        c,
        [
          [-14.5, -12.5],
          [-6, -14.7],
          [4, -9.7]
        ],
        4.6
      );
      curve(
        c,
        [
          [-1.5, -11],
          [4, -16.5],
          [10, -11],
          [8.4, -4],
          [8, 1],
          [12.5, 7],
          [13.5, 12],
          [9, 17.6],
          [2, 18.6],
          [-6, 15.6],
          [-7, 10],
          [-1, 4],
          [1, -2]
        ],
        '#bfe9f4',
        () => {
          spot(c, 4, -10.2, 4.6, 4.6, 'rgba(255,109,138,.55)');
          spot(c, -6, 15, 9, 10, 'rgba(70,160,190,.35)', 0.3);
          spot(c, 9, 8, 1.5, 3.2, '#fff', -0.4);
        }
      );
      bug(c, 3, 10.5, 12.5, 0.2, 0);
    },
    aim1(c) {
      // it counts
      disc(c, 3.5, -3.5, 15, 15, RED, () => {
        spot(c, 3.5, -3.5, 11, 11, CREAM);
        spot(c, 3.5, -3.5, 7, 7, RED);
        spot(c, -7, 7, 11, 11, SHADE);
      });
      bug(c, 3.5, -3.5, 16);
      tongue(
        c,
        [
          [-16.5, 16.5],
          [-13, 10.5],
          [-6.5, 6.5]
        ],
        3.4
      );
    },
    hold(c) {
      put(c, 2.5, -2, 1, 0.72, () => {
        rod(
          c,
          [
            [0, 2],
            [0, -20]
          ],
          3.2,
          WOOD
        );
        curve(
          c,
          [
            [-4.5, 1],
            [4.5, 1],
            [9, 9],
            [11, 17],
            [4, 19.5],
            [-4, 19.5],
            [-11, 17],
            [-9, 9]
          ],
          PINK,
          () => {
            for (const x of [-4.6, 0, 4.6])
              line(
                c,
                [
                  [x * 0.4, 4],
                  [x, 11],
                  [x * 1.3, 17]
                ],
                1.2,
                EDGE
              );
            spot(c, 7, 9, 1.3, 3, 'rgba(255,230,235,.9)', -0.3);
          },
          2,
          EDGE
        );
        box(c, -5.5, -2.5, 11, 5, 2, GOLD);
      });
      bug(c, -12.5, -9, 13, -0.5);
      bug(c, 9.5, 14, 13, 0.4);
    },
    reflex2(c) {
      // somebody said it
      c.save();
      c.beginPath();
      c.rect(-20, -8, 40, 23);
      c.clip();
      head(c, 'you', 5, 21, 27, { look: { x: -0.4, y: -1 }, awake: 1 });
      c.restore();
      box(c, -19, 13, 38, 6, 1.5, WOOD, () => spot(c, -10, 19, 24, 3, SHADE));
      cut(
        c,
        () => {
          c.moveTo(-14, -19);
          c.lineTo(14, -19);
          c.quadraticCurveTo(19, -19, 19, -14);
          c.lineTo(19, -8);
          c.quadraticCurveTo(19, -3, 14, -3);
          c.lineTo(-6, -3);
          c.lineTo(-15, 4.5);
          c.lineTo(-12.5, -3);
          c.lineTo(-14, -3);
          c.quadraticCurveTo(-19, -3, -19, -8);
          c.lineTo(-19, -14);
          c.quadraticCurveTo(-19, -19, -14, -19);
          c.closePath();
        },
        CREAM
      );
      bug(c, 0, -11.5, 15);
    },
    eyes(c) {
      // push
      head(c, 'you', -1.5, 13, 32, { blink: 1 });
      wing(c, 9, 3.4, 9.8, 0.9);
      wing(c, 9, 2.4, 9.8, 0.1);
      for (const d of [-1, 1])
        line(
          c,
          [
            [-1.5 + d * 11.6, -6.6],
            [-1.5 + d * 6.4, -3.7],
            [-1.5 + d * 11.6, -0.8]
          ],
          1.9,
          LOOKS.you.ink
        );
    },
    still(c) {
      line(
        c,
        [
          [7, 7],
          [16, 16]
        ],
        7.6,
        INK
      );
      line(
        c,
        [
          [8.5, 8.5],
          [16, 16]
        ],
        4,
        WOOD
      );
      spot(c, -4, -4, 15.7, 15.7, INK);
      spot(c, -4, -4, 13.8, 13.8, GOLD);
      disc(c, -4, -4, 11, 11, '#d8f0f2', () => {
        bug(c, -4, -3, 23);
        line(
          c,
          [
            [-12.5, -7],
            [-10.7, -10.7],
            [-7, -13]
          ],
          2.2,
          'rgba(255,255,255,.95)'
        );
      });
    },
    bounce1(c) {
      // the second fly had just started to relax
      rod(
        c,
        [
          [9.5, -6],
          [16, 17.5]
        ],
        1.6,
        STEEL,
        1
      );
      tongue(
        c,
        [
          [-17, 16.5],
          [-10.5, -8],
          [4, 8]
        ],
        2.7,
        { zig: 1 }
      );
      bug(c, -10.5, -11, 15);
      put(c, 9.5, -5.5, 0.9, -0.27, () =>
        cut(
          c,
          () => {
            c.moveTo(-10, 0);
            c.bezierCurveTo(-9, -13, 9, -13, 10, 0);
            c.quadraticCurveTo(6.7, -3, 3.3, 0);
            c.quadraticCurveTo(0, -3, -3.3, 0);
            c.quadraticCurveTo(-6.7, -3, -10, 0);
            c.closePath();
          },
          RED,
          () =>
            curve(
              c,
              [
                [0, -12],
                [4.5, -6],
                [3.3, 2],
                [-3.3, 2],
                [-4.5, -6]
              ],
              CREAM,
              null,
              0
            ),
          2.2
        )
      );
      bug(c, 4, 9, 15);
    },
    share1(c) {
      // everyone chews at once
      const eat = (id, x, y, k) => {
        head(c, id, x, y, k, { blink: 1 }, 1.5);
        wing(c, x + k * 0.24, y - k * 0.2, k * 0.36, 0.75);
        wing(c, x + k * 0.24, y - k * 0.24, k * 0.36, 0);
      };
      eat('common', -3.5, 6, 28);
      eat('you', 6.3, 16.5, 21);
      eat('peeper', -10.2, 17.5, 15);
    },
    bar(c) {
      // a wide button, and what goes up when you press it
      for (const [x, y, r] of [
        [-9.5, 8.6, 4.6],
        [9.5, 8.6, 4.6],
        [-4.2, 6.4, 4.4],
        [4.4, 6.6, 4.2]
      ])
        disc(c, x, y, r, r * 0.86, '#dfe9e6', () => spot(c, x - 1, y + r * 0.6, r, r * 0.5, SHADE), 1.4);
      tongue(
        c,
        [
          [0, 11],
          [0.4, 2],
          [-0.3, -7.5]
        ],
        4
      );
      bug(c, 0, -11, 16.5);
      box(c, -17.5, 9.5, 35, 9.5, 2.6, '#8d98a2');
      box(c, -16, 8, 32, 7.6, 2.4, CREAM, () => spot(c, -4, 16, 18, 2.6, SHADE), 1.6);
    },
    streak1(c) {
      // all but the wings
      plate(c, 0, 0, 12.5);
      wing(c, 0.6, 4.5, 9.5, 0.95, -1);
      wing(c, -0.2, 4.5, 9.5, -0.75);
      rod(
        c,
        [
          [-16.5, -9],
          [-16.5, 16]
        ],
        1.8,
        STEEL
      );
      box(c, -19, -17, 5, 11, 2, STEEL);
      for (const x of [-17.3, -15.7])
        line(
          c,
          [
            [x, -17],
            [x, -11]
          ],
          0.9,
          INK
        );
      rod(
        c,
        [
          [16.3, 0],
          [16.3, 16]
        ],
        1.8,
        STEEL
      );
      curve(
        c,
        [
          [15.4, -17],
          [18.6, -12],
          [19, -2],
          [18, 3],
          [15, 3]
        ],
        STEEL,
        () => spot(c, 18.5, -9, 1.2, 5, '#f2f7f9')
      );
    },
    blink(c) {
      box(c, -3, -19, 6, 6, 1.5, STEEL);
      put(c, 11.5, -9, 1, 0.8, () => box(c, -2.5, -3, 5, 5, 1.2, STEEL));
      disc(c, 0, 3.5, 15.5, 15.5, STEEL, () => {
        spot(c, -10, 13, 13, 12, SHADE);
        spot(c, 9, -7, 5, 2, GLOW, 0.8);
      });
      disc(c, 0, 3.5, 11, 11, '#f2b233', () => {
        spot(c, 0, 9, 11, 7, 'rgba(255,255,255,.25)');
        spot(c, 0, 6, 6.6, 4.2, '#17120e');
        spot(c, 3.2, 3.4, 2.3, 2, '#fff');
        poly(
          c,
          [
            [-14, -12],
            [14, -12],
            [14, 0.8],
            [0, 2.2],
            [-14, 0.8]
          ],
          LOOKS.you.skin,
          () => spot(c, 5, -5, 5, 2.5, LOOKS.you.light, 0.3)
        );
      });
    },
    bounce2(c) {
      // off the wing, off the wing, down the hatch
      put(c, 0, 0, 0.94, -0.12, () => {
        box(c, -19, -14, 38, 28, 4, WOOD, () => spot(c, -8, 14, 28, 5, SHADE));
        box(c, -14.5, -9.5, 29, 19, 1.5, '#48b57c', () => spot(c, -14, 10, 22, 7, SHADE), 1.6);
        for (const q of [
          [-14, -9],
          [0, -10],
          [14, -9],
          [-14, 9],
          [0, 10],
          [14, 9]
        ])
          spot(c, q[0], q[1], 2.7, 2.7, INK);
        tongue(
          c,
          [
            [-13, 8],
            [-6, -7.5],
            [4, 7.5],
            [12, -6]
          ],
          2.4,
          { zig: 1 }
        );
        bug(c, 12, -7, 14);
      });
    },
    reflex3(c) {
      // you wake up full
      toad(c, 'you', -0.5, 18.2, 25, { blink: 1, open: 0.45 });
      tongue(
        c,
        [
          [-0.5, 5],
          [7.5, 6.5],
          [13.5, 0.5],
          [12, -7]
        ],
        2.3
      );
      bug(c, 12, -11, 13, 0.2);
      curve(
        c,
        [
          [-9, -7.5],
          [-7.5, -14.5],
          [-1.5, -18],
          [5.5, -13.5],
          [8, -6.5]
        ],
        '#5c8fd6',
        () => {
          for (const x of [-6.5, -1, 4.5])
            line(
              c,
              [
                [x - 1, -20],
                [x + 1, -5]
              ],
              2,
              '#e9f2ff'
            );
        },
        1.8
      );
      curve(
        c,
        [
          [-3.5, -17.5],
          [-10.5, -17.5],
          [-16, -10.5],
          [-16.5, -4.5],
          [-12, -8.5],
          [-7.5, -11.5]
        ],
        '#5c8fd6',
        null,
        1.8
      );
      disc(c, -16, -3, 2.8, 2.8, CREAM, null, 1.6);
      box(c, -10.5, -8.5, 20, 4.5, 2.2, CREAM, null, 1.8);
    },
    heart(c) {
      // on its way past
      curve(
        c,
        [
          [-3, -5.5],
          [3, -11],
          [10, -10],
          [13, -3],
          [9.5, 6],
          [-3, 18],
          [-15, 6],
          [-18.7, -3],
          [-16, -10],
          [-9, -11]
        ],
        RED,
        () => {
          spot(c, -15, 8, 8, 14, SHADE, -0.6);
          spot(c, 6.5, -4.5, 3, 1.8, GLOW, 0.5);
        }
      );
      bug(c, 11, -11, 15, 0.5);
      buzz(c, [
        [2.6, -17.5],
        [3.6, -14.5]
      ]);
      buzz(c, [
        [17.5, -0.5],
        [15.2, -2.6]
      ]);
    },
    share2(c) {
      // you carve
      wing(c, -8, 1, 12, 0.5, -1);
      wing(c, 8, 1, 12, -0.5);
      disc(c, 0, 13, 19, 5.5, STEEL, () => {
        spot(c, -8, 18, 16, 4, SHADE);
        spot(c, 2, 11.5, 14, 3, '#eaf2f4');
      });
      curve(
        c,
        [
          [-12, 11],
          [-12, 3],
          [-7.5, -5],
          [0, -8],
          [7.5, -5],
          [12, 3],
          [12, 11],
          [0, 14.5]
        ],
        '#e2943f',
        () => {
          for (let x = -24; x < 30; x += 6.5)
            for (const d of [-1, 1])
              line(
                c,
                [
                  [x, -10],
                  [x + d * 16, 16]
                ],
                1.2,
                '#b0611f'
              );
          spot(c, -10, 10, 10, 10, SHADE);
          spot(c, 4.5, -4, 3, 1.5, 'rgba(255,240,200,.95)', 0.5);
        }
      );
      for (const x of [-9, 9.5])
        curve(
          c,
          [
            [x - 5, 13.5],
            [x - 2.6, 10.6],
            [x, 11.6],
            [x + 2.6, 10.6],
            [x + 5, 13.5],
            [x, 16]
          ],
          '#7cc255',
          null,
          1.5
        );
      put(c, 8, -5, 1, 0.62, () => {
        rod(
          c,
          [
            [0.3, -6],
            [0.3, -12]
          ],
          2.4,
          '#7a4a2e'
        );
        curve(
          c,
          [
            [-2, -5],
            [2.6, -5],
            [2.6, 5],
            [0, 10],
            [-2, 5]
          ],
          '#eef4f6',
          () => spot(c, -2, 0, 1.4, 9, 'rgba(120,150,165,.5)'),
          1.7
        );
      });
    },
    V_served(c) {
      put(c, -5, 4, 1, -0.62, () => {
        rod(
          c,
          [
            [0, 4],
            [0, -8]
          ],
          2,
          STEEL
        );
        for (const d of [-1, 1])
          rod(
            c,
            [
              [0, -8],
              [d * 2.6, -11],
              [d * 2.6, -20]
            ],
            1.2,
            STEEL,
            1
          );
        rod(
          c,
          [
            [0, -8],
            [2.6, -11],
            [2.6, -20]
          ],
          1.2,
          STEEL,
          0
        );
      });
      put(c, 5, 4, 1, 0.62, () =>
        curve(
          c,
          [
            [-2, 4],
            [-2.4, -14],
            [-1, -21],
            [2.6, -14],
            [3, 4]
          ],
          '#e6eef1',
          () => spot(c, 2.4, -10, 1.2, 9, '#fff'),
          1.8
        )
      );
      disc(c, 0, 12, 19, 6.4, STEEL, () => {
        spot(c, -8, 17, 16, 4, SHADE);
        spot(c, 2, 10.5, 14, 3.6, '#eaf2f4');
      });
      bug(c, 0, 1, 29);
      for (const [x, y, k] of [
        [-10, 11, 1],
        [9.5, 11.5, 1],
        [0, 13, 1.1]
      ])
        curve(
          c,
          [
            [x - 5 * k, y],
            [x - 2.6 * k, y - 3.4],
            [x, y - 2.2],
            [x + 2.6 * k, y - 3.4],
            [x + 5 * k, y],
            [x, y + 2.4]
          ],
          '#7cc255',
          null,
          1.5
        );
    },
    bounce3(c) {
      // a five-pointed one. It still happened
      const at = (i, r) => {
        const a = -Math.PI / 2 + (i * TAU) / 5;
        return [Math.cos(a) * r, 1.5 + Math.sin(a) * r];
      };
      tongue(
        c,
        [3, 0, 2, 4, 1, 3].map(i => at(i, 14)),
        2.6,
        { zig: 1, bare: 1 }
      );
      for (let i = 0; i < 5; i++) {
        const q = at(i, 14.5);
        bug(c, q[0], q[1], 10.5);
      }
    },
    aim2(c) {
      // it has never helped socially
      rod(
        c,
        [
          [0, -17.5],
          [0, -12]
        ],
        2.4,
        STEEL
      );
      line(
        c,
        [
          [0, 2],
          [0, 9]
        ],
        1.4,
        INK
      );
      box(c, -19, -14, 38, 17, 6.5, '#56646f', () => spot(c, -10, 4, 22, 4, SHADE));
      box(
        c,
        -16,
        -11,
        32,
        11,
        4,
        '#c5e7ee',
        () => {
          head(c, 'you', 0, 10, 24, { look: { x: 0.7, y: 0.5 } }, 1);
          line(
            c,
            [
              [10, -12],
              [6, -1]
            ],
            2.2,
            'rgba(255,255,255,.55)'
          );
        },
        1.8
      );
      poly(
        c,
        [
          [0, 6.5],
          [4.5, 11],
          [2.6, 11],
          [6.5, 16],
          [1.2, 16],
          [1.2, 19],
          [-1.2, 19],
          [-1.2, 16],
          [-6.5, 16],
          [-2.6, 11],
          [-4.5, 11]
        ],
        '#5cb54a',
        null,
        1.6
      );
    },
    share3(c) {
      // the doctor used the word clutch
      for (const q of [
        [5, -14.5, 4],
        [12.5, -13, 4],
        [3.5, -6.5, 4.6],
        [15, -5.5, 3.8],
        [9.5, -6.5, 4.6]
      ])
        egg(c, q[0], q[1], q[2], 1.2);
      cut(
        c,
        () => {
          c.moveTo(-16, -3);
          c.lineTo(17, -3);
          c.quadraticCurveTo(16, 10, 0.5, 10);
          c.quadraticCurveTo(-15, 10, -16, -3);
          c.closePath();
        },
        '#7cc3dd',
        () => spot(c, -9, 9, 14, 6, SHADE)
      );
      cut(
        c,
        () => {
          c.moveTo(-16, -3);
          c.quadraticCurveTo(-16.5, -18.5, -1, -18.5);
          c.lineTo(0, -3);
          c.closePath();
        },
        '#7cc3dd',
        () => {
          spot(c, -15, -6, 6, 10, SHADE);
          spot(c, -4, -14, 2, 1.5, GLOW, 0.5);
        }
      );
      for (const x of [-9, 10]) disc(c, x, 14, 4.6, 4.6, STEEL, () => spot(c, x, 14, 1.5, 1.5, INK));
    },
    tesla(c) {
      cut(
        c,
        () => {
          c.moveTo(-13, -1);
          c.lineTo(-13, 6);
          c.arc(0, 6, 13, Math.PI, 0, true);
          c.lineTo(13, -1);
          c.lineTo(5.5, -1);
          c.lineTo(5.5, 6);
          c.arc(0, 6, 5.5, 0, Math.PI, false);
          c.lineTo(-5.5, -1);
          c.closePath();
        },
        RED,
        () => {
          c.fillStyle = '#e6eef1';
          c.fillRect(-14, -2, 28, 6.4);
          spot(c, -10, 14, 8, 9, SHADE);
          line(
            c,
            [
              [-14, 4.4],
              [14, 4.4]
            ],
            1.6,
            INK
          );
        }
      );
      put(c, 0, -5, 1, 0.16, () => toad(c, 'you', 0, 0, 13.5, { look: { x: 0, y: 0.8 }, awake: 1 }));
    },

    croak1(c) {
      // finally enough of you to be a nuisance
      for (const d of [-1, 1]) {
        buzz(c, [
          [d * 14, -11],
          [d * 15.6, -6.5],
          [d * 15.2, -2]
        ]);
        buzz(c, [
          [d * 16, -16],
          [d * 19, -8.5],
          [d * 18.5, -1.5]
        ]);
      }
      toad(c, 'bullfrog', 0, 7.5, 23, { puff: 1 });
      toad(c, 'peeper', -9, 18.6, 15.5, { puff: 1, blink: 1 });
      toad(c, 'redeye', 9.5, 18.6, 15.5, { puff: 1 });
    },
    croak2(c) {
      // like a professional
      const L = LOOKS.you,
        skin = (p, col = L.skin) => curve(c, p, col, null, 1.7, L.ink);
      for (const d of [-1, 1]) {
        skin(
          [
            [d * 3, 15],
            [d * 11, 14.5],
            [d * 14.5, 18.5],
            [d * 3, 18.8]
          ],
          L.dark
        );
        skin([
          [d * 12, -3],
          [d * 17, -5.5],
          [d * 18.7, -2.5],
          [d * 14, 2]
        ]);
      }
      disc(c, 0, 4, 15, 14, L.skin, null, 1.7, L.ink);
      disc(
        c,
        0,
        6,
        12,
        11.7,
        L.belly,
        () => {
          spot(c, -7, 13, 10, 9, SHADE);
          spot(c, 5, 0.5, 3.6, 2.2, '#fff', -0.4);
        },
        0
      );
      head(c, 'you', 0, -6, 17, { blink: 1 });
    },
    croak3(c) {
      // you have always been able to
      head(c, 'you', 0, 17, 35, { cross: 1, look: { x: 0, y: 0.6 }, awake: 1 });
      put(c, 0, 3, 1, 0.1, () => {
        for (const d of [-1, 1])
          poly(
            c,
            [
              [d * 0.3, 4],
              [d * 3.6, 3],
              [d * 4, -4],
              [d * 7.5, -19],
              [d * 3, -20],
              [d * 0.5, -6]
            ],
            '#efc88c',
            () => spot(c, d * 4 - 3, -8, 2, 14, SHADE),
            1.7
          );
        spot(c, 0, -5, 3.4, 3.4, INK);
        spot(c, 0, -5, 1.9, 1.9, STEEL);
      });
    },
    croak4(c) {
      // dressed for a storm
      toad(c, 'spadefoot', 0, 18.3, 25.5, { look: { x: 0.3, y: -0.6 } });
      curve(
        c,
        [
          [-9, -5],
          [-8, -14],
          [0, -18.5],
          [8, -14],
          [9, -5]
        ],
        '#ffc93a',
        () => {
          spot(c, -8, -9, 5, 9, SHADE);
          spot(c, 4, -14, 2, 1.5, GLOW, 0.6);
        }
      );
      curve(
        c,
        [
          [-16, -2.5],
          [-9, -8],
          [0, -9.5],
          [9, -8],
          [16, -2.5],
          [8, -4],
          [0, -5],
          [-8, -4]
        ],
        '#ffc93a',
        () => spot(c, -12, -3, 9, 3, SHADE)
      );
    },

    light(c) {
      // nobody ever found out
      spot(c, 0, 1, 19, 19, 'rgba(255,230,135,.3)');
      spot(c, 0, 2, 14, 14, 'rgba(255,230,135,.38)');
      c.beginPath();
      c.arc(0, -15.8, 2.4, 0, TAU);
      c.lineWidth = 1.8;
      c.strokeStyle = INK;
      c.stroke();
      poly(
        c,
        [
          [-8.5, -7],
          [8.5, -7],
          [6.5, 11],
          [-6.5, 11]
        ],
        '#ffd95e',
        () => spot(c, 0, 3, 3.6, 6.5, '#fffbe0')
      );
      poly(
        c,
        [
          [-11.5, -7],
          [-5, -14],
          [5, -14],
          [11.5, -7]
        ],
        '#6d8490',
        () => spot(c, -9, -8, 8, 5, SHADE)
      );
      box(c, -8, 10.5, 16, 4.5, 1.5, '#6d8490');
      bug(c, -13, -3, 13, 0.3);
      bug(c, 13, 5, 13, -0.3);
    },
    cow(c, t) {
      drawCow(c, -1.3, 17.5, 25, t, false, { calm: 1, flies: 0, line: 5 });
      bug(c, 2, -13, 12, 0.1);
      bug(c, 13.5, -14, 10, -0.2);
    },
    cow2(c, t) {
      // the first one was lonely
      for (const d of [1, -1])
        put(c, d * 6.4, -0.5, 0.405, 0, () => {
          c.scale(-d, 1);
          cowHead(c, d < 0 ? t : t + 2, COATS[d < 0 ? 0 : 1], 4.2, 0);
        });
      rod(
        c,
        [
          [-3.4, 9.6],
          [0, 11],
          [3.4, 9.6]
        ],
        1,
        '#5fae4a',
        0.8
      );
      daisy(c, 0, 9, 4);
    },
    cow3(c, t) {
      // the cow situation
      for (const [x, y, k, coat] of [
        [-10.8, -10, 0.265, 1],
        [10.8, -10, 0.265, 2],
        [0, -11, 0.265, 3],
        [-7.9, 5.6, 0.355, 0],
        [7.9, 5.6, 0.355, 1]
      ])
        put(c, x, y, k, 0, () => cowHead(c, t + x, COATS[coat], 1.4 / k, x === -7.9));
    },
    pads(c) {
      // elbow room
      const rim = y => () => {
        c.moveTo(4, y + 1);
        c.ellipse(0, y, 18.8, 8.8, 0, 0.5, 0.16 + TAU);
        c.closePath();
      };
      cut(c, rim(9), '#2f7a3f');
      cut(c, rim(6.5), '#7cc255', () => {
        spot(c, -14, 12, 18, 7, SHADE);
        for (let i = 0; i < 9; i++) {
          const a = 0.75 + i * 0.62;
          line(
            c,
            [
              [1, 6.5],
              [Math.cos(a) * 17, 6.5 + Math.sin(a) * 7.6]
            ],
            0.9,
            'rgba(240,255,200,.55)'
          );
        }
      });
      toad(c, 'common', -1, 6.5, 15);
    },
    log(c, t) {
      drawLog(c, 0.7, 11, 22.3, t, { dry: 1, line: 6 });
    },
    stork(c) {
      // very decisive
      const L = LOOKS.bullfrog,
        white = '#fdfaf0',
        neck = [
          [-12, 14],
          [-12.5, 9],
          [-7, 4],
          [-5.5, -3]
        ],
        chest = [
          [-18.6, 18.4],
          [-18.2, 11.5],
          [-12, 7.5],
          [-6, 9],
          [-2.6, 13],
          [-2.6, 18.4]
        ],
        bust = () => {
          c.beginPath();
          smooth(c, chest, false);
          c.closePath();
        };
      line(c, neck, 11.6, INK);
      bust();
      c.lineWidth = 3.4;
      c.strokeStyle = INK;
      c.stroke();
      spot(c, -5, -3, 9.2, 8.6, INK, 0.3);
      bust();
      c.fillStyle = white;
      c.fill();
      line(c, neck, 8, white);
      spot(c, -5, -3, 7.2, 6.6, white, 0.3);
      c.save();
      bust();
      c.clip();
      spot(c, -19, 19, 9, 8, '#2f3742');
      c.restore();
      poly(
        c,
        [
          [-1, 1],
          [0.5, 5.5],
          [15, 14],
          [16, 12]
        ],
        '#c4462c',
        null,
        1.8
      );
      for (const q of [
        [
          [8, 5],
          [4.5, 10],
          [8, 13.5]
        ],
        [
          [12.5, 8],
          [10.5, 13],
          [14, 15.5]
        ]
      ]) {
        leg(c, q, 2.4, L);
        const e = q[2];
        curve(
          c,
          [
            [e[0] - 1.5, e[1] - 1],
            [e[0] + 1, e[1] - 1],
            [e[0] + 3, e[1] + 3],
            [e[0], e[1] + 2.4],
            [e[0] - 2.6, e[1] + 3]
          ],
          L.skin,
          null,
          1.2,
          L.ink
        );
      }
      poly(
        c,
        [
          [1, -7.5],
          [18.7, 8.8],
          [17.2, 10.8],
          [-1, 1.5]
        ],
        '#ee5d3c',
        () =>
          line(
            c,
            [
              [-1, 1],
              [18, 12]
            ],
            3,
            '#c4462c'
          ),
        1.8
      );
      spot(c, -2.8, -3.4, 3.3, 2.4, INK, 0.3);
      spot(c, -3.3, -4.1, 0.95, 0.95, '#fff');
      crown(c, -7, -8.8, 0.27, -0.16);
    },
    sandwich(c) {
      // egg
      put(c, 0, 4, 1, -0.13, () => {
        poly(
          c,
          [
            [-17, 10],
            [17, 10],
            [17, 5],
            [-17, 5]
          ],
          '#fbeecb'
        );
        for (const x of [-10.5, 0, 10.5]) disc(c, x, 4, 6, 3.3, '#fffdf4', () => spot(c, x, 4.5, 3, 2, '#ffbe2e'), 1.6);
        poly(
          c,
          [
            [-17, -3],
            [5, -15],
            [17, -3],
            [17, 2],
            [-17, 2]
          ],
          '#fbeecb',
          () => {
            poly(
              c,
              [
                [-22, -3],
                [5, -17],
                [22, -3]
              ],
              '#f3d9a2',
              null,
              0
            );
            line(
              c,
              [
                [-18, -3.4],
                [18, -3.4]
              ],
              1.2,
              'rgba(160,110,50,.35)'
            );
            c.beginPath();
            c.moveTo(-17, -3);
            c.lineTo(5, -15);
            c.lineTo(17, -3);
            c.lineWidth = 5.4;
            c.strokeStyle = '#c4854a';
            c.stroke();
          }
        );
      });
      bug(c, 6.5, -9.5, 14, 0.2);
    }
  };

  /* ---------- the interface ---------- */
  const FAINT = 'rgba(128,150,130,.75)'; // for things you have not got: shows on both cards
  const UI = {
    // The face of the Big Croak button, in a -36..36 box. ready goes from 0 (just croaked) to 1 (full of it).
    croak(c, ready = 1, t = 0) {
      const L = LOOKS.you,
        k = Math.max(0, Math.min(1, +ready)),
        full = k >= 1 ? 1 + Math.sin(t * 5) * 0.035 : 1,
        rx = (9 + 11.5 * k) * full,
        ry = (5 + 11 * k) * full,
        y = 6 + 9.5 * k;
      disc(
        c,
        0,
        0,
        34,
        34,
        '#2b6b60',
        () => {
          spot(c, -12, 18, 34, 30, 'rgba(4,32,37,.28)');
          c.beginPath();
          c.arc(0, 0, 31, 0, TAU);
          c.lineWidth = 3;
          c.strokeStyle = mix('#5d9a86', GOLD, k);
          c.stroke();
        },
        2.6
      );
      head(c, 'you', 0, 7, 50, { awake: k >= 1, blink: (1 - k) * 0.55, look: { x: 0, y: k >= 1 ? -0.3 : 0.2 } }, 2.2);
      cut(
        c,
        () => c.ellipse(0, y, rx, ry, 0, 0, TAU),
        L.throat,
        () => {
          spot(c, -rx * 0.6, y + ry * 0.6, rx * 0.9, ry * 0.8, SHADE);
          spot(c, rx * 0.36, y - ry * 0.4, rx * 0.3, ry * 0.24, GLOW, -0.4);
        },
        2.2,
        L.ink
      );
    },
    spawn(c) {
      disc(c, 0, 0, 17.5, 17.5, '#c9ece2', () => {
        spot(c, -9, 10, 17, 14, 'rgba(60,140,130,.28)');
        spot(c, 2, -1, 12, 12, 'rgba(255,255,255,.35)');
      });
      cut(
        c,
        () => {
          c.moveTo(-4, -5);
          c.bezierCurveTo(0.5, -5.3, 3, -1.8, 3.6, 1.2);
          c.bezierCurveTo(6.4, 0.6, 7.6, -3, 6.6, -8.5);
          c.bezierCurveTo(12, -5, 13, 3, 8.4, 6.8);
          c.bezierCurveTo(6, 8.8, 3, 8.8, 1.4, 8);
          c.bezierCurveTo(-3, 11, -11.4, 8.6, -11.4, 2.2);
          c.bezierCurveTo(-11.4, -2, -8, -4.8, -4, -5);
          c.closePath();
        },
        '#55652f',
        () => {
          spot(c, -8, 9, 9, 5, 'rgba(20,30,16,.4)');
          spot(c, -1.5, -2.6, 2.6, 1.3, 'rgba(255,255,255,.4)', 0.5);
        },
        1.8
      );
      spot(c, -6.4, 0.6, 2.6, 2.6, '#fff');
      spot(c, -6.8, 1, 1.4, 1.4, INK);
      spot(c, 8.5, -10.5, 3.6, 2.1, '#fff', 0.7);
    },
    star(c, on) {
      const path = () => {
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * TAU) / 10,
            r = i % 2 ? 8.8 : 17;
          c.lineTo(Math.cos(a) * r, 1.5 + Math.sin(a) * r);
        }
        c.closePath();
      };
      if (!on) {
        c.beginPath();
        path();
        c.lineWidth = 2.4;
        c.lineJoin = 'round';
        c.strokeStyle = FAINT;
        c.stroke();
        return;
      }
      cut(
        c,
        path,
        GOLD,
        () => {
          spot(c, -9, 12, 12, 13, 'rgba(200,110,10,.38)', -0.4);
          spot(c, 4.5, -4, 3.4, 1.9, 'rgba(255,255,255,.85)', 0.5);
        },
        2.4
      );
    },
    wart(c, on) {
      const L = LOOKS.you,
        edge = [
          [-1, -15.2],
          [7, -13.2],
          [13, -8.8],
          [14.6, 0],
          [13.4, 8.4],
          [6, 13],
          [-2, 15],
          [-9.8, 12.2],
          [-13.8, 5.4],
          [-15, -3],
          [-9.4, -10.4]
        ];
      if (!on) {
        c.beginPath();
        smooth(c, edge);
        c.lineWidth = 2.4;
        c.strokeStyle = FAINT;
        c.stroke();
        return;
      }
      curve(
        c,
        edge,
        L.skin,
        () => {
          spot(c, -7, 7, 14, 11, L.wart, -0.4);
          spot(c, -9, 11, 10, 6, L.dark, -0.5);
          spot(c, 4.5, -5, 7, 5, L.light, 0.5);
          spot(c, 6, -7, 2.8, 1.7, '#f6fad6', 0.5);
          for (const q of [
            [-8, -3, 1.4],
            [-3.5, 3.5, 1.7],
            [5.5, 6, 1.3]
          ])
            spot(c, q[0], q[1], q[2], q[2] * 0.8, L.dark);
        },
        2.2,
        L.ink
      );
    },
    card(c) {
      put(c, 0, 0, 0.98, -0.1, () => {
        box(c, -18, -12.5, 36, 25, 2, CREAM, () => spot(c, -14, 13, 26, 5, SHADE));
        line(
          c,
          [
            [-0.5, -8],
            [-0.5, 7.5]
          ],
          1,
          '#a9b3a4'
        );
        for (const [x, y, w] of [
          [-14.5, -7, 10],
          [-14.5, -3, 10],
          [-14.5, 1, 6],
          [3.5, 3, 11],
          [3.5, 7, 8]
        ])
          line(
            c,
            [
              [x, y],
              [x + w, y]
            ],
            1.5,
            '#8d9a90'
          );
        box(c, 6, -10, 9.5, 10, 0.8, '#3f7fb5', () => spot(c, 11.5, -5.5, 2.6, 2.6, '#fff1bd'), 1.3);
      });
    },
    book(c) {
      put(c, 0, -0.2, 0.94, 0.08, () => {
        box(c, -13, -16, 27, 34, 2.5, CREAM, () => {
          for (const y of [15.2, 13])
            line(
              c,
              [
                [-13, y],
                [14, y]
              ],
              0.9,
              '#b9b39a'
            );
        });
        poly(
          c,
          [
            [6, 12],
            [10, 12],
            [10, 19.5],
            [8, 17.5],
            [6, 19.5]
          ],
          RED,
          null,
          1.3
        );
        box(c, -14, -18.5, 28, 30.5, 2.5, '#58a34b', () => {
          c.fillStyle = 'rgba(20,60,40,.35)';
          c.fillRect(-15, -20, 6, 40);
          spot(c, 9, -16, 7, 2, 'rgba(255,255,255,.3)', 0.2);
        });
        disc(c, 2.5, -3.5, 8, 8.5, CREAM, null, 1.5);
        bug(c, 2.5, -3.5, 13);
      });
    },
    lock(c) {
      // something is in there. It is not saying
      disc(c, 0, 0, 17.5, 17.5, '#a9beb2', () => {
        spot(c, -9, 10, 17, 14, 'rgba(40,70,64,.25)');
        for (const r of [9.5, 7.5, 5]) spot(c, 5 - r * 0.5, 3, r * 1.15, r, 'rgba(29,48,44,.13)', 0.4);
        curve(
          c,
          [
            [-20, -6],
            [-10, -10],
            [-2, -5],
            [8, -9],
            [20, -4],
            [20, -2],
            [8, -4],
            [-2, 0],
            [-10, -5],
            [-20, -1]
          ],
          'rgba(255,255,255,.28)',
          null,
          0
        );
        spot(c, 8.5, -10, 3.6, 2.1, 'rgba(255,255,255,.6)', 0.7);
      });
    }
  };

  // Every icon tidies up after itself.
  for (const set of [UPS, UI])
    for (const id in set) {
      const f = set[id];
      set[id] = (c, ...a) => {
        c.save();
        f(c, ...a);
        c.restore();
      };
    }
  for (const id in UPS) {
    const f = UPS[id];
    UPS[id] = (c, t = 0) => f(c, t);
  }
  TE.icons = Object.assign(TE.icons || {}, { UPS, UI, drawCow, drawLog, drawStork });
})(typeof window !== 'undefined' ? window : globalThis);
