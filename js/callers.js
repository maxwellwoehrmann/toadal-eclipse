/* Toadal Eclipse: the callers, as drawings. js/guests.js says who they are and when they come.
   From down here people are mostly legs, so that is how they are drawn. Pink still means tongue. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    { smooth, oval, mix, TAU } = TE.draw,
    INK = '#1d2630',
    lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- scissors ---------- */
  let dusk = 0;
  const dyed = {},
    tint = col => (dusk && col[0] === '#' ? dyed[col + dusk] || (dyed[col + dusk] = mix(col, '#0a2f3d', dusk)) : col); // night falls on them as well
  const line = (c, pts, w, col) => TE.draw.line(c, pts, w, tint(col));
  function cut(c, pts, fill, on, w = 2.4, open) {
    const go = () => {
      c.beginPath();
      typeof pts === 'function' ? pts() : smooth(c, pts);
    };
    go();
    c.fillStyle = tint(fill);
    c.fill();
    if (on) {
      c.save();
      c.clip();
      on();
      c.restore();
    }
    if (w) {
      go();
      c.lineWidth = w;
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = open || INK;
      c.stroke();
    }
  }
  const dot = (c, x, y, rx, ry, col, rot) => {
      oval(c, x, y, rx, ry, rot);
      c.fillStyle = tint(col);
      c.fill();
    },
    flat = (c, pts, col) => {
      c.beginPath();
      smooth(c, pts);
      c.fillStyle = tint(col);
      c.fill();
    };
  const rod = (c, pts, w, col, k = 2.4) => {
    line(c, pts, w + k * 2, INK);
    line(c, pts, w, col);
  };
  // Where something meets the water.
  function wet(c, x, y, r, t) {
    for (const i of [0, 0.5]) {
      const k = (t * 0.45 + i) % 1;
      c.beginPath();
      c.ellipse(x, y, r * (0.8 + k * 0.8), r * (0.8 + k * 0.8) * 0.2, 0, 0, TAU);
      c.lineWidth = 2;
      c.strokeStyle = `rgba(236,255,240,${0.55 * (1 - k)})`;
      c.stroke();
    }
  }

  /* ---------- the ones with four legs, or two and a beak ---------- */
  // Her head, side on. (0,0) is the middle of it, the nose points left, and the rest of her goes off to the right. gaze: -1..1, up and down.
  function fox(c, t, { dip = 0, look = 0, blink = 0, ear = 0, lap = 0 }) {
    const fur = '#e07a36',
      deep = '#b4562a',
      cream = '#fff3dc',
      sock = '#33262c';
    cut(
      c,
      [
        [14, -30],
        [60, -46],
        [130, -40],
        [190, -20],
        [200, 90],
        [120, 96],
        [66, 74],
        [34, 44],
        [8, 24]
      ],
      fur,
      () => {
        flat(
          c,
          [
            [4, 20],
            [40, 34],
            [70, 60],
            [130, 78],
            [220, 84],
            [220, 130],
            [40, 130],
            [0, 60]
          ],
          cream
        );
        flat(
          c,
          [
            [60, -50],
            [130, -44],
            [200, -26],
            [200, -4],
            [120, -22],
            [66, -32]
          ],
          deep
        );
      },
      2.6
    );
    c.save();
    c.translate(6, -22);
    c.rotate(-0.16 + ear * 0.3);
    cut(
      c,
      [
        [-13, 4],
        [-9, -20],
        [2, -42],
        [10, -22],
        [14, 4]
      ],
      deep,
      () =>
        flat(
          c,
          [
            [-6, -22],
            [2, -44],
            [12, -20],
            [4, -26]
          ],
          sock
        ),
      2.4
    );
    c.restore(); // the far ear
    cut(
      c,
      [
        [-66, 9],
        [-60, 3],
        [-40, -3],
        [-25, -13],
        [-12, -27],
        [6, -33],
        [26, -26],
        [38, -8],
        [40, 14],
        [30, 20],
        [33, 30],
        [18, 27],
        [14, 36],
        [0, 26],
        [-16, 24],
        [-42, 22],
        [-60, 19]
      ],
      fur,
      () => {
        flat(
          c,
          [
            [-70, 11],
            [-46, 7],
            [-26, 8],
            [-10, 4],
            [4, 12],
            [20, 8],
            [44, 20],
            [30, 44],
            [-20, 40],
            [-70, 26]
          ],
          cream
        );
        flat(
          c,
          [
            [-24, -13],
            [-12, -28],
            [10, -36],
            [30, -28],
            [12, -26],
            [-6, -18]
          ],
          mix(fur, '#ffffff', 0.2)
        );
        line(
          c,
          [
            [-37, 5],
            [-29, 0],
            [-23, -4]
          ],
          5,
          deep
        );
      },
      2.6
    );
    c.save();
    c.translate(20, -20);
    c.rotate(0.12 - ear * 0.4);
    cut(
      c,
      [
        [-15, 5],
        [-10, -22],
        [3, -48],
        [13, -24],
        [16, 5]
      ],
      fur,
      () => {
        flat(
          c,
          [
            [-8, 6],
            [-5, -18],
            [3, -36],
            [8, -18],
            [9, 6]
          ],
          '#f6cfae'
        );
        flat(
          c,
          [
            [-7, -28],
            [3, -52],
            [14, -26],
            [5, -33]
          ],
          sock
        );
      },
      2.6
    );
    c.restore();
    if (blink)
      line(
        c,
        [
          [-22, -3],
          [-15, 0],
          [-7, -4]
        ],
        2.8,
        INK
      );
    else {
      {
        const n = dusk;
        dusk = 0;
        cut(
          c,
          [
            [-24, -2],
            [-15, -9],
            [-5, -7],
            [-10, 0],
            [-17, 2]
          ],
          n ? '#ffe98a' : '#ffd25a',
          () => dot(c, -15 + look * 2.6, -3.6, n ? 3 : 2.3, 4.6, INK, 0.15),
          2.4
        );
        dusk = n;
      }
      dot(c, -13.4 + look * 2, -5.6, 1.1, 1.1, '#fff');
    }
    line(
      c,
      [
        [-60, 16],
        [-46, 17.5],
        [-32, 15],
        [-26, 11]
      ],
      2,
      INK
    );
    dot(c, -65, 8.4, 6.2, 5, INK, -0.2);
    dot(c, -66, 6.4, 2, 1.2, 'rgba(255,255,255,.55)');
    for (const [y, k] of [
      [11, -5],
      [14, 0],
      [17, 5]
    ])
      line(
        c,
        [
          [-44, y],
          [-30, y + k * 0.5],
          [-14, y + k * 1.4]
        ],
        0.8,
        'rgba(29,38,48,.45)'
      );
    if (lap > 0) {
      const l = Math.abs(Math.sin(t * 9)) * lap;
      rod(
        c,
        [
          [-57, 18],
          [-63, 22 + l * 5],
          [-68 + l * 3, 27 + l * 9]
        ],
        5.4,
        '#ff6d8a',
        1.6
      );
    }
  }
  // A long way up, and then a long way down again. (0,0) is where her feet are in the water; she faces left. stoop: 0 looking about, 1 looking at something.
  function heron(c, t, { look = 0, blink = 0, stoop = 0 }) {
    const grey = '#93a6b5',
      pale = '#cfdae0',
      dark = '#33404f',
      leg = '#c49a4a',
      nx = lerp(-46, -92, stoop),
      ny = lerp(-236, -150, stoop),
      far = mix(leg, INK, 0.25);
    for (const [x, y, k] of [
      [27, -4, -1],
      [0, 0, 1]
    ]) {
      rod(
        c,
        [
          [x, y],
          [x + 3 * k + 1, y - 66],
          [x + 9, y - 130]
        ],
        6,
        k < 0 ? far : leg,
        2.4
      );
      dot(c, x + 3 * k + 1, y - 66, 6.4, 6.4, INK);
      dot(c, x + 3 * k + 1, y - 66, 4.4, 4.4, k < 0 ? far : leg);
    }
    // neck and body share one edge, so all the ink goes down first
    const body = [
        [-30, -160],
        [-12, -192],
        [30, -206],
        [84, -196],
        [126, -168],
        [164, -132],
        [112, -136],
        [70, -124],
        [20, -120],
        [-16, -134]
      ],
      neck = [
        [-8, -158],
        [lerp(-24, -20, stoop), lerp(-176, -182, stoop)],
        [lerp(-22, -34, stoop), lerp(-198, -204, stoop)],
        [lerp(-2, -58, stoop), lerp(-216, -196, stoop)],
        [lerp(-14, -74, stoop), lerp(-236, -172, stoop)],
        [nx + 6, ny + 2]
      ];
    c.beginPath();
    smooth(c, body);
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.stroke();
    line(c, neck, 27, INK);
    line(c, [neck[0], neck[1]], 36, INK);
    c.save();
    c.beginPath();
    smooth(c, body);
    c.fillStyle = tint(grey);
    c.fill();
    c.clip();
    flat(
      c,
      [
        [-50, -190],
        [-8, -178],
        [8, -158],
        [30, -142],
        [90, -130],
        [30, -100],
        [-50, -110]
      ],
      pale
    );
    flat(
      c,
      [
        [34, -196],
        [90, -190],
        [170, -132],
        [104, -148],
        [58, -166]
      ],
      dark
    );
    c.restore();
    line(c, [neck[0], neck[1]], 30, pale);
    line(c, neck, 21, pale);
    line(
      c,
      neck.map(p => [p[0] - 5, p[1] + 2]),
      6,
      '#f8faf6'
    );
    c.setLineDash([0.1, 8]);
    line(
      c,
      neck.slice(0, 5).map(p => [p[0] - 6, p[1] + 2]),
      3.4,
      dark
    );
    c.setLineDash([]);
    for (const [x, y] of [
      [-20, -146],
      [-10, -138],
      [0, -146]
    ])
      line(
        c,
        [
          [x, y],
          [x - 5, y + 12],
          [x - 6, y + 20]
        ],
        3,
        '#f8faf6'
      );
    c.save();
    c.translate(nx, ny);
    c.rotate(lerp(0.02, -0.42, stoop));
    line(
      c,
      [
        [6, -8],
        [28, -9],
        [50, 0]
      ],
      4.6,
      dark
    );
    cut(
      c,
      [
        [-12, -4],
        [-40, 1],
        [-80, 9],
        [-44, 9.8],
        [-12, 8]
      ],
      '#e3a33a',
      () => {
        c.fillStyle = 'rgba(160,96,20,.42)';
        c.fillRect(-90, 5, 90, 10);
      },
      2.6
    );
    cut(
      c,
      [
        [-15, 1],
        [-11, -10],
        [3, -14.5],
        [16, -8],
        [16, 6],
        [2, 12],
        [-12, 8]
      ],
      '#f8faf6',
      () =>
        flat(
          c,
          [
            [-10, -8],
            [4, -15],
            [22, -8],
            [18, 0],
            [6, -6]
          ],
          dark
        ),
      2.8
    );
    if (blink)
      line(
        c,
        [
          [-10, 0],
          [-5, 1.6],
          [0, 0]
        ],
        2.6,
        INK
      );
    else {
      dot(c, -5, -0.8, 5.6, 5.6, INK);
      dot(c, -5, -0.8, 4.2, 4.2, '#ffd83c');
      dot(c, -5.4 + look * 1.6, -0.8, 2, 2, INK);
    }
    c.restore();
  }
  // (0,0) is the waterline. She faces left. small: one of the four behind her.
  function duck(c, t, { small = 0, back = 0 }) {
    const body = small ? '#f3cf62' : '#a9825a',
      deep = small ? '#c99a3a' : '#7d5b3c',
      bill = small ? '#d98a3e' : '#e08b34',
      bob = Math.sin(t * 3) * 1.2;
    c.save();
    c.translate(0, bob);
    c.save();
    c.beginPath();
    c.rect(-120, -120, 240, 123 - bob);
    c.clip();
    if (small) {
      cut(
        c,
        [
          [-24, -12],
          [-14, -21],
          [6, -20],
          [22, -17],
          [29, -23],
          [27, -7],
          [18, 6],
          [-14, 6]
        ],
        body,
        () => {
          flat(
            c,
            [
              [-6, -16],
              [12, -17],
              [22, -8],
              [6, -6]
            ],
            deep
          );
          dot(c, 0, 8, 34, 7, 'rgba(120,80,20,.25)');
        }
      );
    } else {
      cut(
        c,
        [
          [-36, -14],
          [-22, -25],
          [6, -26],
          [34, -24],
          [54, -36],
          [50, -16],
          [36, 2],
          [0, 9],
          [-32, 4]
        ],
        body,
        () => {
          for (const [x, y] of [
            [-20, -10],
            [-8, -16],
            [-6, -4],
            [38, -18],
            [32, -8],
            [-26, -2]
          ])
            line(
              c,
              [
                [x - 4, y],
                [x, y + 2.6],
                [x + 5, y]
              ],
              2,
              deep
            );
          dot(c, 0, 9, 60, 8, 'rgba(60,36,16,.25)');
        }
      );
      cut(
        c,
        [
          [-12, -20],
          [10, -24],
          [34, -17],
          [42, -9],
          [18, -5],
          [-6, -9]
        ],
        mix(body, '#ffffff', 0.12),
        () => {
          flat(
            c,
            [
              [14, -16],
              [36, -14],
              [36, -5],
              [14, -7]
            ],
            '#4d62b8'
          );
          line(
            c,
            [
              [13, -18],
              [13, -6]
            ],
            2,
            '#fff'
          );
        },
        2.2
      );
    }
    const hx = small ? -20 : -34,
      hy = small ? -29 : -43,
      r = small ? 13.5 : 14.5;
    if (!small) {
      line(
        c,
        [
          [-28, -18],
          [-34, -36]
        ],
        21,
        INK
      );
      line(
        c,
        [
          [-28, -18],
          [-34, -36]
        ],
        16,
        body
      );
    }
    c.save();
    c.translate(hx, hy);
    if (back) c.scale(-1, 1);
    cut(
      c,
      [
        [-r * 0.8, 1],
        [-r * 1.75, r * 0.22],
        [-r * 1.8, r * 0.5],
        [-r * 0.7, r * 0.62]
      ],
      bill,
      null,
      2.2
    );
    cut(
      c,
      () => c.ellipse(0, 0, r, r * 0.94, 0, 0, TAU),
      body,
      () => {
        flat(
          c,
          [
            [-r, -r],
            [r * 1.1, -r * 1.1],
            [r * 1.1, r * 0.1],
            [0, -r * 0.5]
          ],
          deep
        );
        if (!small)
          line(
            c,
            [
              [-r, -1],
              [0, -1.5],
              [r, 1]
            ],
            2.4,
            deep
          );
      }
    );
    if (small)
      line(
        c,
        [
          [2, -r],
          [5, -r - 6]
        ],
        2.4,
        INK
      );
    dot(c, -r * 0.32, -r * 0.12, 2.7, 3.1, INK);
    dot(c, -r * 0.4, -r * 0.24, 1, 1, '#fff');
    c.restore();
    c.restore();
    c.beginPath();
    c.ellipse(-4, 3 - bob, small ? 30 : 54, small ? 4 : 6, 0, 0, Math.PI);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(236,255,240,.7)';
    c.stroke();
    c.restore();
    for (const d of [1, 1.7])
      line(
        c,
        [
          [(small ? 28 : 50) * d, 2],
          [(small ? 44 : 78) * d, 4 + d * 3]
        ],
        1.8,
        `rgba(236,255,240,${0.5 / d})`
      );
  }
  // Mostly pins. (0,0) is the waterline and it faces right. rest: it has got its chin on the edge of something.
  function hedgehog(c, t, { rest = 0, blink = 0 }) {
    const pin = '#6b5344',
      tip = '#e9d6b4',
      skin = '#d9b48c',
      bob = Math.sin(t * (rest ? 1.6 : 4)) * (rest ? 0.7 : 1.6);
    c.save();
    c.translate(0, bob);
    c.save();
    c.beginPath();
    c.rect(-90, -90, 200, 94 - bob);
    c.clip();
    c.beginPath();
    for (let i = 0; i <= 26; i++) {
      const a = Math.PI * (1.06 - (i / 26) * 1.0),
        r = i % 2 ? 41 : 32,
        x = -8 + Math.cos(a) * r * 1.12,
        y = 4 - Math.sin(a) * r * 1.02;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.lineTo(34, 14);
    c.lineTo(-52, 14);
    c.closePath();
    c.fillStyle = tint(pin);
    c.fill();
    c.lineWidth = 2.6;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.stroke();
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 9 - k; i++) {
        const a = Math.PI * (0.95 - ((i + k * 0.5) / (9 - k)) * 0.84),
          r = 29 - k * 8.5,
          x = -8 + Math.cos(a) * r * 1.1,
          y = 4 - Math.sin(a) * r;
        line(
          c,
          [
            [x, y],
            [x + Math.cos(a) * 5.4 - 1.4, y - Math.sin(a) * 6.4]
          ],
          2,
          tip
        );
      }
    c.save();
    c.translate(24, -8);
    c.rotate(rest * -0.2);
    cut(
      c,
      () => c.ellipse(-1, -14, 6.4, 7, -0.3, 0, TAU),
      skin,
      () => dot(c, 0, -13, 3.4, 4, '#b98a62'),
      2.2
    );
    cut(
      c,
      [
        [-9, -12],
        [4, -13],
        [16, -4],
        [31, -1.6],
        [32, 3.4],
        [16, 9],
        [-2, 11],
        [-11, 2]
      ],
      skin,
      () =>
        flat(
          c,
          [
            [-12, 4],
            [10, 5],
            [34, 2],
            [20, 16],
            [-12, 16]
          ],
          '#f0d9b6'
        ),
      2.4
    );
    dot(c, 32, 0.6, 3.8, 3.3, INK);
    if (blink)
      line(
        c,
        [
          [7, -4],
          [10.6, -2.6],
          [14, -4]
        ],
        2.2,
        INK
      );
    else {
      dot(c, 10.6, -4, 2.9, 3.2, INK);
      dot(c, 11.6, -5.2, 1, 1, '#fff');
    }
    line(
      c,
      [
        [29, 4.6],
        [22, 6.4],
        [17, 5]
      ],
      1.6,
      INK
    );
    c.restore();
    if (rest)
      for (const x of [30, 41]) {
        cut(
          c,
          [
            [x - 5, 4],
            [x - 4, -3],
            [x + 2, -4.6],
            [x + 5, 0],
            [x + 3, 6]
          ],
          skin,
          null,
          2
        );
      }
    c.restore();
    c.beginPath();
    c.ellipse(-6, 4 - bob, 46, 5, 0, 0, Math.PI);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(236,255,240,.7)';
    c.stroke();
    c.restore();
    if (!rest)
      for (const d of [1, 1.5])
        line(
          c,
          [
            [-50 * d, 3],
            [-74 * d, 6 + d * 3]
          ],
          1.8,
          `rgba(236,255,240,${0.5 / d})`
        );
  }

  /* ---------- people ---------- */
  // A pair of legs, going up out of sight. (0,0) is between the heels, toes to the front, 100 is about a shoe and a half. step: which one is off the ground.
  const SHOES = {
    slipper: (c, k) => {
      cut(
        c,
        [
          [-21, 0],
          [-23, -16],
          [-14, -29],
          [4, -31],
          [18, -24],
          [24, -10],
          [22, 1],
          [0, 5]
        ],
        k.shoe,
        () => {
          for (let i = -4; i < 5; i++) {
            line(
              c,
              [
                [i * 9, -40],
                [i * 9 + 3, 10]
              ],
              2.2,
              k.trim
            );
            line(
              c,
              [
                [-30, -20 + i * 8],
                [30, -17 + i * 8]
              ],
              2.2,
              k.trim
            );
          }
          dot(c, 0, 6, 34, 6, 'rgba(29,38,48,.3)');
        }
      );
      cut(
        c,
        [
          [-14, -23],
          [0, -20],
          [14, -24],
          [17, -31],
          [0, -36],
          [-17, -31]
        ],
        '#f3e4c8',
        null,
        2.4
      );
    },
    boot: (c, k, d) => {
      cut(
        c,
        [
          [-15, -66],
          [16, -66],
          [17, -30],
          [26, -14],
          [25, 1],
          [0, 5],
          [-20, 2],
          [-21, -14],
          [-15, -30]
        ],
        k.shoe,
        () => {
          line(
            c,
            [
              [-30, -3],
              [2, 1],
              [32, -3]
            ],
            9,
            k.sole || mix(k.shoe, INK, 0.4)
          );
          line(
            c,
            [
              [10, -54],
              [11, -34],
              [18, -18]
            ],
            4.6,
            'rgba(255,255,255,.4)'
          );
          c.fillStyle = tint(k.trim);
          c.fillRect(-30, -70, 60, 10);
        }
      );
      if (k.tag) {
        c.save();
        c.scale(d, 1);
        cut(c, () => c.roundRect(-9, -52, 18, 20, 3), '#fdfbf2', null, 2);
        c.fillStyle = tint('#c5324f');
        c.font = '400 17px "Bagel Fat One","Baloo 2",sans-serif';
        c.textAlign = 'center';
        c.fillText(k.tag, 0, -36);
        c.restore();
      }
    },
    sock: (c, k) => {
      cut(
        c,
        [
          [-13, -58],
          [13, -58],
          [13, -24],
          [22, -12],
          [20, 1],
          [0, 4],
          [-17, 1],
          [-17, -12],
          [-12, -24]
        ],
        '#f3ead2',
        () => {
          for (const y of [-52, -42, -32])
            line(
              c,
              [
                [-20, y],
                [20, y]
              ],
              4.4,
              '#d8706a'
            );
          flat(
            c,
            [
              [-20, -4],
              [0, 0],
              [24, -6],
              [24, 10],
              [-20, 10]
            ],
            '#d8706a'
          );
        }
      );
      dot(c, 9, -9, 4, 3.2, INK);
      dot(c, 9, -9, 2.9, 2.2, '#efb894');
    },
    brogue: (c, k) => {
      cut(
        c,
        [
          [-18, 0],
          [-19, -16],
          [-13, -27],
          [12, -28],
          [18, -15],
          [23, -4],
          [20, 3],
          [0, 5]
        ],
        k.trim,
        () => {
          flat(
            c,
            [
              [-24, 0],
              [-14, -11],
              [2, -13],
              [17, -10],
              [28, 2],
              [0, 12]
            ],
            k.shoe
          );
          dot(c, 0, -28, 13, 8, k.shoe);
        }
      );
      for (const y of [-19, -15])
        line(
          c,
          [
            [-6, y],
            [6, y - 1]
          ],
          1.8,
          INK
        );
      for (const x of [-14, -5, 5, 15]) dot(c, x, 4.6, 1.8, 2.4, INK);
    },
    work: (c, k) => {
      cut(
        c,
        [
          [-15, -46],
          [15, -46],
          [17, -26],
          [26, -14],
          [26, -2],
          [-22, -2],
          [-22, -14],
          [-16, -26]
        ],
        k.shoe,
        () => {
          flat(
            c,
            [
              [-26, 0],
              [-18, -13],
              [2, -16],
              [20, -13],
              [32, 0],
              [0, 6]
            ],
            mix(k.shoe, '#ffffff', 0.22)
          );
        }
      );
      cut(c, () => c.roundRect(-25, -5, 53, 9, 3), '#4b3a2e', null, 2.2);
      for (const y of [-38, -31, -24])
        line(
          c,
          [
            [-8, y],
            [8, y - 1]
          ],
          2.6,
          k.trim
        );
    },
    cowboy: (c, k) => {
      cut(
        c,
        [
          [-17, -78],
          [0, -70],
          [17, -80],
          [16, -34],
          [22, -14],
          [14, 3],
          [2, 6],
          [-10, 3],
          [-18, -14],
          [-15, -34]
        ],
        k.shoe,
        () => {
          for (const d of [-1, 1])
            line(
              c,
              [
                [d * 11, -66],
                [d * 4, -46],
                [d * 11, -28]
              ],
              2.4,
              k.trim
            );
          flat(
            c,
            [
              [-24, -10],
              [2, -16],
              [28, -10],
              [16, 12],
              [-14, 12]
            ],
            mix(k.shoe, INK, 0.3)
          );
        }
      );
      line(
        c,
        [
          [17, -17],
          [26, -15]
        ],
        3,
        INK
      );
      dot(c, 29, -14, 5.6, 5.6, INK);
      dot(c, 29, -14, 3.4, 3.4, '#ffce3a');
    },
    satin: (c, k) => {
      cut(
        c,
        [
          [-13, 2],
          [-15, -12],
          [-7, -21],
          [9, -21],
          [15, -11],
          [13, 2],
          [0, 6]
        ],
        k.shoe,
        () => dot(c, 5, -13, 5, 3, 'rgba(255,255,255,.6)', 0.4)
      );
      dot(c, 0, -12, 4, 4, INK);
      dot(c, 0, -12, 2.6, 2.6, k.trim);
    }
  };
  function legs(c, t, o) {
    const wide = o.wide || 34,
      w = o.leg || 17,
      tall = 560;
    if (o.gown) {
      for (const d of [-1, 1]) {
        c.save();
        c.translate(d * 17, d === o.up ? -9 : 0);
        c.scale(d, 1);
        SHOES[o.kind](c, o, d);
        c.restore();
      }
      const sway = Math.sin(t * 1.4) * 3;
      cut(
        c,
        () => {
          c.moveTo(-52, -tall);
          c.lineTo(-58, -120);
          c.quadraticCurveTo(-70 + sway, -40, -78 + sway, -10);
          for (let i = 0; i < 6; i++) c.quadraticCurveTo(-65 + i * 26 + sway, 4, -52 + i * 26 + sway, -10);
          c.quadraticCurveTo(66 + sway, -40, 58, -120);
          c.lineTo(52, -tall);
          c.closePath();
        },
        o.cloth,
        () => {
          for (const x of [-34, -8, 20, 44])
            line(
              c,
              [
                [x * 0.7, -tall],
                [x, -100],
                [x * 1.3 + sway, -6]
              ],
              6,
              o.dark
            );
          c.fillStyle = tint(o.trim);
          c.fillRect(-100, -34, 220, 8);
        },
        3
      );
      return;
    }
    for (const d of [-1, 1]) {
      const kind = (d > 0 && o.other) || o.kind,
        up = d === o.up ? 1 : 0,
        y0 = { slipper: -28, boot: -62, sock: -54, brogue: -30, work: -40, cowboy: -70 }[kind],
        bare = o.bare;
      c.save();
      c.translate(d * wide, -up * 13);
      c.scale(d, 1);
      if (up) c.rotate(-0.07);
      const hem = o.shorts ? -250 : o.plus ? -118 : y0 + (kind === 'cowboy' ? 24 : kind === 'boot' ? 0 : 14);
      if (bare || o.plus)
        cut(
          c,
          () => {
            c.moveTo(-10, y0 + 4);
            c.lineTo(-13, hem - 20);
            c.lineTo(13, hem - 20);
            c.lineTo(10, y0 + 4);
            c.closePath();
          },
          o.plus ? o.sock : '#efb894',
          () => {
            if (o.plus)
              for (let i = 0; i < 6; i++)
                for (const s of [-1, 1]) {
                  c.beginPath();
                  c.moveTo(s * 8, hem + i * 22 - 10);
                  c.lineTo(s * 8 + 7, hem + i * 22);
                  c.lineTo(s * 8, hem + i * 22 + 10);
                  c.lineTo(s * 8 - 7, hem + i * 22);
                  c.closePath();
                  c.fillStyle = tint(s > 0 ? o.trim : o.dark);
                  c.fill();
                }
            else
              line(
                c,
                [
                  [-6, -tall],
                  [-6, 0]
                ],
                4,
                'rgba(160,80,50,.2)'
              );
          },
          2.6
        );
      if (kind !== 'boot' && kind !== 'cowboy') SHOES[kind](c, o, d);
      cut(
        c,
        () => {
          const W = o.plus ? w + 14 : o.shorts ? w + 10 : w;
          c.moveTo(-w - 4, -tall);
          c.lineTo(-W, hem - (o.plus ? 30 : 0));
          if (o.plus) c.quadraticCurveTo(-W - 2, hem, -12, hem);
          c.lineTo(o.plus ? 12 : W, hem);
          if (o.plus) c.quadraticCurveTo(W + 2, hem, W, hem - 30);
          c.lineTo(w + 4, -tall);
          c.closePath();
        },
        o.cloth,
        () => {
          if (o.stripe)
            for (let i = -2; i < 3; i++)
              line(
                c,
                [
                  [i * 9.6, -tall],
                  [i * 9.6, 10]
                ],
                3.4,
                o.stripe
              );
          if (o.check) {
            for (let i = 0; i < 30; i++)
              line(
                c,
                [
                  [-60, hem - i * 20],
                  [60, hem - i * 20]
                ],
                3,
                o.check
              );
            for (let i = -2; i < 3; i++)
              line(
                c,
                [
                  [i * 14, -tall],
                  [i * 14, 10]
                ],
                3,
                o.check
              );
          }
          if (o.band)
            for (const y of [hem - 26, hem - 52]) {
              c.fillStyle = '#e9eef0';
              c.fillRect(-60, y, 120, 11);
            }
          line(
            c,
            [
              [-w + 3, -tall],
              [-w + 3, 20]
            ],
            8,
            'rgba(29,38,48,.16)'
          );
          if (!o.plus && !o.shorts) {
            c.fillStyle = 'rgba(29,38,48,.18)';
            c.fillRect(-60, hem - 5, 120, 8);
          }
        },
        3
      );
      if (kind === 'boot' || kind === 'cowboy') SHOES[kind](c, o, d);
      c.restore();
    }
    if (o.coat) {
      const s = Math.sin(t * 1.3) * 4;
      cut(
        c,
        () => {
          c.moveTo(-92, -tall);
          c.lineTo(-84, -196);
          c.quadraticCurveTo(-60, -176, -14 + s * 0.3, -184);
          c.lineTo(-6, -tall);
          c.closePath();
        },
        o.coat,
        () =>
          line(
            c,
            [
              [-84, -190],
              [-40, -180],
              [0, -188]
            ],
            9,
            o.hem
          ),
        3
      );
      cut(
        c,
        () => {
          c.moveTo(92, -tall);
          c.lineTo(86, -200);
          c.quadraticCurveTo(56, -176, -8 + s * 0.3, -190);
          c.lineTo(-10, -tall);
          c.closePath();
        },
        o.coat,
        () =>
          line(
            c,
            [
              [90, -196],
              [50, -180],
              [-12, -192]
            ],
            9,
            o.hem
          ),
        3
      );
      if (o.cord) {
        rod(
          c,
          [
            [8, -tall],
            [10 + s, -290],
            [6 + s * 1.6, -236]
          ],
          6,
          o.cord,
          2.2
        );
        cut(
          c,
          [
            [1 + s * 1.6, -240],
            [11 + s * 1.6, -240],
            [14 + s * 1.8, -214],
            [6 + s * 1.8, -218],
            [-2 + s * 1.8, -213]
          ],
          o.cord,
          null,
          2.2
        );
      }
    }
  }

  /* ---------- what they leave, and how they look in the field guide ---------- */
  const MUD = 'rgba(74,58,40,.82)';
  function print(c, w) {
    if (TE.paperGuests.print(c, w)) return;
    // in a 64 by 64 box
    const m = (x, y, r, k, fn) => {
        c.save();
        c.translate(x, y);
        c.rotate(r);
        c.scale(k, k);
        fn();
        c.restore();
      },
      d = (x, y, a, b, r) => dot(c, x, y, a, b, MUD, r);
    c.lineCap = 'round';
    if (w.mark === 'web')
      for (const [x, y, k] of [
        [20, 44, 1],
        [36, 24, 1],
        [48, 50, 0.5],
        [56, 38, 0.5]
      ])
        m(x, y, 0.35, k, () => {
          flat(
            c,
            [
              [0, 9],
              [-9, -7],
              [-3, -5],
              [0, -11],
              [3, -5],
              [9, -7]
            ],
            MUD
          );
        });
    else if (w.mark === 'hands')
      for (const [x, y] of [
        [14, 50],
        [25, 37],
        [34, 47],
        [43, 24],
        [53, 33],
        [57, 12]
      ])
        m(x, y, 0.6, 0.8, () => {
          d(0, 1, 3.6, 3);
          for (let i = -2; i < 3; i++) d(i * 2.6, -4.6 + Math.abs(i) * 1.1, 1.1, 2.4, i * 0.3);
        });
    else if (w.mark === 'paw')
      for (const [x, y, k] of [
        [21, 45, 1.15],
        [42, 21, 1.15]
      ])
        m(x, y, 0.3, k, () => {
          flat(
            c,
            [
              [0, -1],
              [6, 4],
              [4, 9],
              [0, 7.4],
              [-4, 9],
              [-6, 4]
            ],
            MUD
          );
          for (const [a, b, r] of [
            [-7, -2, -0.3],
            [-3, -8, -0.1],
            [3, -8, 0.1],
            [7, -2, 0.3]
          ])
            d(a, b, 2.5, 3.9, r);
        });
    else if (w.mark === 'toes')
      for (const [x, y] of [
        [20, 46],
        [44, 26]
      ])
        m(x, y, 0.25, 1.05, () => {
          for (const [a, b] of [
            [-10, -11],
            [0, -18],
            [10, -11],
            [2, 11]
          ])
            line(
              c,
              [
                [0, 0],
                [a * 0.5, b * 0.55],
                [a, b]
              ],
              3.2,
              MUD
            );
        });
    else
      for (const s of [-1, 1])
        m(32 + s * 12, 34 - s * 5, s * 0.1, 1, () => {
          const o = w.look,
            sock = s > 0 && o.other,
            slim = o.kind === 'satin' ? 0.62 : o.kind === 'cowboy' ? 0.8 : 1;
          c.scale(slim * s, o.kind === 'satin' ? 0.72 : 1);
          if (sock) {
            flat(
              c,
              [
                [-6, 12],
                [-5, -2],
                [-7, -12],
                [0, -19],
                [7, -13],
                [5, 0],
                [6, 12],
                [0, 17]
              ],
              'rgba(74,58,40,.5)'
            );
            d(-4, -17, 2.2, 2.2);
            return;
          }
          flat(
            c,
            o.kind === 'cowboy'
              ? [
                  [-6, 4],
                  [-8, -8],
                  [0, -24],
                  [8, -8],
                  [6, 4]
                ]
              : [
                  [-6, 4],
                  [-8.4, -9],
                  [-5, -19],
                  [2, -21],
                  [8, -14],
                  [7, 0],
                  [5, 5]
                ],
            MUD
          );
          c.beginPath();
          c.roundRect(-5.6, 8, 11.2, 10, 4);
          c.fillStyle = MUD;
          c.fill();
          if (/work|boot/.test(o.kind)) {
            c.globalCompositeOperation = 'destination-out';
            for (let i = 0; i < 4; i++)
              line(
                c,
                [
                  [-9, -13 + i * 5],
                  [9, -15 + i * 5]
                ],
                1.5,
                '#000'
              );
            c.globalCompositeOperation = 'source-over';
          }
          if (o.kind === 'brogue') {
            c.globalCompositeOperation = 'destination-out';
            for (const [x, y] of [
              [-3, -13],
              [3, -13],
              [-3, -5],
              [3, -5],
              [0, 13]
            ])
              dot(c, x, y, 1.4, 1.4, '#000');
            c.globalCompositeOperation = 'source-over';
          }
        });
  }
  function portrait(c, w) {
    if (TE.paperGuests.portrait(c, w)) return;
    const at = (x, y, k, fn) => {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      fn();
      c.restore();
    };
    if (w.way === 'fox') at(37, 36, 0.47, () => fox(c, 0.2, { look: 0.3 }));
    else if (w.way === 'heron') at(66, 122, 0.43, () => heron(c, 0.2, {}));
    else if (w.way === 'ducks') {
      at(28, 44, 0.46, () => duck(c, 0.2, {}));
      at(52, 53, 0.34, () => duck(c, 1, { small: 1, back: 1 }));
    } else if (w.way === 'pins') at(31, 46, 0.66, () => hedgehog(c, 0.2, {}));
    else at(32, 59, w.look.gown ? 0.42 : 0.54, () => legs(c, 0, w.look));
  }

  TE.callers = {
    fox,
    heron,
    duck,
    hedgehog,
    legs,
    wet,
    dot,
    print,
    portrait,
    set dusk(v) {
      dusk = v;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
