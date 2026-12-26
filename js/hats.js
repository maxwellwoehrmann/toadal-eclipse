/* Toadal Eclipse: the rest of the hats.
   The leaf, the top hat and the crown live in toads.js; the others join them here. (0,0) is the middle of the underside,
   where a hat rests on the eyes, and up is negative. t is seconds, for the few that move by themselves. o is for when somebody
   is playing with one (answers-you.js): how far its loose parts have gone. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, mirrored, oval, line, alpha, seeded, TAU } = TE.draw;

  // A sticker: flat colour, then whatever lies on the surface (kept inside the edge), then the outline over the top.
  function sticker(c, path, fill, ink, on, w = 3) {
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
    c.beginPath();
    path();
    c.lineWidth = w;
    c.lineJoin = c.lineCap = 'round';
    c.strokeStyle = ink;
    c.stroke();
  }
  function patch(c, pts, col) {
    c.beginPath();
    smooth(c, pts);
    c.fillStyle = col;
    c.fill();
  }
  function dot(c, x, y, rx, ry, col, rot = 0) {
    oval(c, x, y, rx, ry, rot);
    c.fillStyle = col;
    c.fill();
  }
  // A ball of wool: n tufts, no two alike.
  function pompom(c, x, y, r, n, col, dark, ink) {
    const R = seeded(n * 7),
      at = i => ((i % n) / n) * TAU + 0.3,
      pt = (a, k) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k],
      tufts = [];
    for (let i = 0; i < n; i++) tufts.push([...pt(at(i + 0.35 + R() * 0.3), 1.16 + R() * 0.22), ...pt(at(i + 1), 0.92)]);
    sticker(
      c,
      () => {
        c.moveTo(...pt(at(0), 0.92));
        for (const q of tufts) c.quadraticCurveTo(...q);
        c.closePath();
      },
      dark,
      ink,
      () => {
        dot(c, x + r * 0.24, y - r * 0.26, r * 0.94, r * 0.9, col);
        for (const a of [0.5, 1.5, 2.6, 3.7]) line(c, [pt(a, 0.42), pt(a + 0.1, 0.72)], r * 0.15, dark);
      }
    );
  }

  const blink = (t, every) => Math.max(0, 1 - Math.abs((t % every) - every + 0.2) * 7); // 0 nearly always, and 1 for a moment

  const H = {
    party(c) {
      const K = '#6b1a3c';
      sticker(
        c,
        () => {
          c.moveTo(-23, -1);
          c.quadraticCurveTo(0, 9, 23, -1);
          c.lineTo(5.6, -45);
          c.quadraticCurveTo(3, -49, 0.4, -45.4);
          c.closePath();
        },
        '#f2598a',
        K,
        () => {
          line(
            c,
            [
              [-26, -5],
              [0, -5],
              [26, -19]
            ],
            7.4,
            '#ffd84a'
          );
          line(
            c,
            [
              [-20, -20],
              [1, -21.5],
              [18, -33]
            ],
            6.2,
            '#ffd84a'
          );
          line(
            c,
            [
              [-12, -35],
              [2, -36],
              [12, -44]
            ],
            4.6,
            '#ffd84a'
          );
          patch(
            c,
            [
              [1, -50],
              [-28, 2],
              [-14, 10],
              [-7, 3],
              [-6, -14]
            ],
            alpha(K, 0.24)
          );
          line(
            c,
            [
              [8.4, -29],
              [13, -13]
            ],
            3,
            'rgba(255,255,255,.55)'
          );
        }
      );
      pompom(c, 3, -49.5, 7.8, 9, '#74e0d3', '#41b4ae', K);
    },

    cone(c) {
      const K = '#5c2007';
      sticker(
        c,
        () => {
          c.moveTo(-26, -9);
          c.lineTo(26, -9);
          c.lineTo(35, 0);
          c.lineTo(34, 5);
          c.quadraticCurveTo(0, 8.4, -34, 5);
          c.lineTo(-35, 0);
          c.closePath();
        },
        '#ff8a34',
        K,
        () => {
          c.beginPath();
          c.moveTo(-40, 0);
          c.quadraticCurveTo(0, 4, 40, 0);
          c.lineTo(40, 12);
          c.lineTo(-40, 12);
          c.fillStyle = '#d4530f';
          c.fill();
        }
      );
      // run over once, and never quite the same since
      sticker(
        c,
        () => {
          c.moveTo(-21, -4);
          c.lineTo(-13.4, -24);
          c.lineTo(1.6, -47);
          c.lineTo(13.4, -43);
          c.lineTo(14.4, -27);
          c.lineTo(10, -22.5);
          c.lineTo(15.4, -18);
          c.lineTo(21, -4);
          c.quadraticCurveTo(0, 3, -21, -4);
          c.closePath();
        },
        '#ff7a22',
        K,
        () => {
          line(
            c,
            [
              [-26, -13],
              [0, -8.5],
              [26, -13]
            ],
            7.6,
            '#fdfbf2'
          );
          line(
            c,
            [
              [-13, -36.5],
              [3, -31],
              [19, -29]
            ],
            6.6,
            '#fdfbf2'
          );
          patch(
            c,
            [
              [2, -50],
              [-18, -24],
              [-28, 2],
              [-8, 4],
              [-7, -22]
            ],
            alpha(K, 0.26)
          );
          line(
            c,
            [
              [10, -22.5],
              [3, -21.4],
              [-3, -22]
            ],
            2.2,
            K
          );
          line(
            c,
            [
              [9.6, -39],
              [10.4, -34]
            ],
            2.8,
            'rgba(255,255,255,.6)'
          );
        }
      );
      sticker(c, () => c.ellipse(7.5, -45, 6, 2.6, 0.33, 0, TAU), '#7a2b08', K, null, 2.6);
    },

    golf(c) {
      const R = 18,
        y = -13;
      sticker(
        c,
        () => c.arc(0, y, R, 0, TAU),
        '#c3ced3',
        '#39444c',
        () => {
          dot(c, 3.4, y - 3.6, R - 0.6, R - 0.6, '#f7f8f2');
          for (const [n, a, o] of [
            [1, 0, 0],
            [6, 0.5, 0.66],
            [12, 1, 0.4]
          ])
            for (let i = 0; i < n; i++) {
              const q = o + (i / n) * TAU,
                d = R * Math.sin(a);
              dot(c, Math.cos(q) * d, y + Math.sin(q) * d, 2.7 * Math.cos(a), 2.7, 'rgba(116,138,148,.42)', q);
            }
          dot(c, 7, y - 8.8, 3.6, 1.9, '#fff', 0.7);
        }
      );
    },

    toucan(c, t) {
      const K = '#16141c',
        lid = 0.52 + 0.48 * blink(t, 6);
      c.translate(0, 1);
      sticker(
        c,
        () => {
          c.moveTo(-24, -12);
          c.lineTo(-40, 1);
          c.lineTo(-34, 7);
          c.lineTo(-16, -1);
          c.closePath();
        },
        '#23202b',
        K
      );
      for (const x of [-16.5, -4.5])
        for (const d of [-2.6, 2.6]) {
          line(
            c,
            [
              [x, -2],
              [x + d, 4.6]
            ],
            5.4,
            K
          );
          line(
            c,
            [
              [x, -2],
              [x + d, 4.6]
            ],
            2.6,
            '#8fb9cc'
          );
        }
      sticker(
        c,
        () =>
          smooth(c, [
            [-9, -48],
            [1, -44],
            [5, -34],
            [2, -24],
            [3, -12],
            [-3, -1],
            [-14, 2],
            [-25, -3],
            [-29, -16],
            [-24, -28],
            [-21, -40]
          ]),
        '#23202b',
        K,
        () => {
          patch(
            c,
            [
              [-4, -31],
              [5, -28],
              [6, -14],
              [-2, -7],
              [-12, -12],
              [-14, -23]
            ],
            '#fdf8ea'
          );
          patch(
            c,
            [
              [-20, -26],
              [-14, -14],
              [-16, -3],
              [-26, -5],
              [-28, -16]
            ],
            '#3a3546'
          );
        }
      );
      sticker(
        c,
        () => {
          c.moveTo(1, -43);
          c.bezierCurveTo(14, -51, 36, -48, 42, -32);
          c.quadraticCurveTo(43.5, -26, 40, -22.5);
          c.quadraticCurveTo(36, -28.5, 27, -28.5);
          c.lineTo(2, -27);
          c.closePath();
        },
        '#ff8f2b',
        K,
        () => {
          patch(
            c,
            [
              [-4, -36],
              [20, -36],
              [38, -30],
              [46, -36],
              [36, -54],
              [4, -54]
            ],
            '#ffc23d'
          );
          patch(
            c,
            [
              [36, -46],
              [33, -38],
              [35, -30],
              [34, -24],
              [48, -18],
              [50, -44]
            ],
            '#23202b'
          );
          line(
            c,
            [
              [2.4, -30.5],
              [6, -34.4],
              [20, -35.6],
              [37, -29.6]
            ],
            1.9,
            K
          );
          line(
            c,
            [
              [15, -42.4],
              [25, -42]
            ],
            2.6,
            'rgba(255,255,255,.6)'
          );
        }
      );
      dot(c, -7, -36.5, 6.6, 6.6, '#58b9e6');
      dot(c, -6.4, -36, 4.4, 4.4, '#fffbe8');
      dot(c, -5.4, -35.4, 2.3, 2.5, K);
      c.save();
      oval(c, -6.8, -36.4, 6, 6);
      c.clip();
      c.fillStyle = '#3f98c6';
      c.fillRect(-16, -46, 20, 4.4 + lid * 9.6);
      c.fillStyle = K;
      c.fillRect(-16, -42.6 + lid * 9.6, 20, 1.8);
      c.restore();
    },

    cowboy(c) {
      const K = '#43230f';
      sticker(
        c,
        () => {
          c.moveTo(-20, 2);
          c.quadraticCurveTo(-20, -20, -25, -37);
          c.quadraticCurveTo(-27, -53, -13, -52);
          c.quadraticCurveTo(-5, -51, 0, -43.5);
          c.quadraticCurveTo(5, -51, 13, -52);
          c.quadraticCurveTo(27, -53, 25, -37);
          c.quadraticCurveTo(20, -20, 20, 2);
          c.closePath();
        },
        '#c08246',
        K,
        () => {
          patch(
            c,
            [
              [-12, -56],
              [-32, -48],
              [-26, 4],
              [-8, 6],
              [-14, -26]
            ],
            alpha(K, 0.24)
          );
          patch(
            c,
            [
              [-5, -48],
              [5, -48],
              [4, -36],
              [0, -21],
              [-4, -36]
            ],
            alpha(K, 0.34)
          );
          line(
            c,
            [
              [-26, -11.6],
              [0, -6.4],
              [26, -11.6]
            ],
            9.4,
            '#5a2a18'
          );
          line(
            c,
            [
              [18.8, -42],
              [17, -27]
            ],
            3,
            'rgba(255,255,255,.4)'
          );
        }
      );
      dot(c, 0, -8.6, 3.4, 3, '#ffd84a');
      sticker(
        c,
        () => {
          c.moveTo(-41, -17);
          c.bezierCurveTo(-37, -1, -18, 6.8, 0, 6.8);
          c.bezierCurveTo(18, 6.8, 37, -1, 41, -17);
          c.bezierCurveTo(32, -8, 18, -4, 0, -4);
          c.bezierCurveTo(-18, -4, -32, -8, -41, -17);
          c.closePath();
        },
        '#d39a5c',
        K,
        () =>
          patch(
            c,
            [
              [-46, -14],
              [-24, 1],
              [0, 4],
              [0, 12],
              [-44, 12]
            ],
            alpha(K, 0.24)
          )
      );
    },

    // Every mistake is one a beginner makes: the stripes do not meet, no two ribs match, and there is an end left over.
    bobble(c, t, o) {
      const K = '#2a2450',
        wool = '#7466bb',
        pale = '#f7e9c6',
        end = [
          [33, -8],
          [40, -6.6],
          [36.6, -0.6],
          [41.4, 5]
        ];
      sticker(
        c,
        () =>
          smooth(c, [
            [-30, 0],
            [-35, -13],
            [-33, -26],
            [-23, -38],
            [-6, -42],
            [11, -38],
            [25, -28],
            [32, -13],
            [30, 0]
          ]),
        wool,
        K,
        () => {
          line(
            c,
            [
              [-40, -20],
              [-20, -16],
              [2, -18]
            ],
            6.4,
            pale
          );
          line(
            c,
            [
              [5, -13.6],
              [20, -14.6],
              [40, -11]
            ],
            5.4,
            pale
          );
          line(
            c,
            [
              [-38, -33],
              [-18, -30],
              [-6, -32]
            ],
            4.8,
            pale
          );
          line(
            c,
            [
              [-1, -27],
              [14, -28],
              [34, -23]
            ],
            5.8,
            pale
          );
          patch(
            c,
            [
              [-22, -46],
              [-42, -30],
              [-40, 4],
              [-14, 4],
              [-25, -18]
            ],
            alpha(K, 0.26)
          );
        }
      );
      if (o.x) line(c, [[-11, -40], [-13 + o.x, -47 + o.y]], 5, K); // it was never sewn on very well
      pompom(c, -13 + (o.x || 0), -47 + (o.y || 0), 12, 13, '#f6c452', '#d99a34', K);
      sticker(
        c,
        () => {
          c.moveTo(-34, -10);
          c.quadraticCurveTo(0, -3, 33, -12);
          c.bezierCurveTo(39, -12.6, 40, 2.6, 33, 4);
          c.quadraticCurveTo(0, 8.6, -32, 6);
          c.bezierCurveTo(-40, 5, -41, -9.6, -34, -10);
          c.closePath();
        },
        pale,
        K,
        () => {
          patch(
            c,
            [
              [-44, -2],
              [-20, 4],
              [4, 5],
              [4, 14],
              [-44, 14]
            ],
            '#dfca9f'
          );
          [-30, -24.6, -16, -10, -2.6, 5, 10.4, 19, 25, 31].forEach((x, i) =>
            line(
              c,
              [
                [x, -7.6 + (i % 3) * 1.2],
                [x + 0.6, 3.4 - (i % 4) * 0.7]
              ],
              2.3,
              '#bfa67a'
            )
          );
        }
      );
      line(c, end, 5.4, K);
      line(c, end, 2.4, wool);
    },

    // It floats. Each drop gathers under it, hangs for a moment and lets go, and is gone by the time it reaches him.
    raincloud(c, t) {
      const K = '#3a4b5a',
        up = Math.sin(t * 1.5) * 1.3;
      for (const [x, o, v, far] of [
        [-17, 0.55, 0.5, 10],
        [1.5, 0.58, 0.4, 22],
        [18, 0.3, 0.56, 10]
      ]) {
        const p = (t * v + o) % 1,
          s = Math.min(1, p * 4, (1 - p) * 8),
          y = 6 * Math.min(1, p * 4) - 18 + far * Math.pow(Math.max(0, p - 0.25) / 0.75, 1.6);
        sticker(
          c,
          () => {
            c.moveTo(x, y - 6 * s);
            c.bezierCurveTo(x + 2 * s, y - 2 * s, x + 3.6 * s, y, x + 3.2 * s, y + 2 * s);
            c.bezierCurveTo(x + 2.6 * s, y + 5 * s, x - 2.6 * s, y + 5 * s, x - 3.2 * s, y + 2 * s);
            c.bezierCurveTo(x - 3.6 * s, y, x - 2 * s, y - 2 * s, x, y - 6 * s);
          },
          '#7fd0f2',
          '#23506b',
          null,
          2 * s + 0.01
        );
      }
      const P = () => {
        for (const q of [
          [-21, -31, 10],
          [-8, -40, 12.5],
          [9, -42, 11.5],
          [21, -32, 11]
        ]) {
          c.moveTo(q[0] + q[2], q[1] + up);
          c.arc(q[0], q[1] + up, q[2], 0, TAU);
        }
        c.rect(-21, -36 + up, 42, 15);
      };
      c.beginPath();
      P();
      c.lineWidth = 6;
      c.lineJoin = 'round';
      c.strokeStyle = K;
      c.stroke();
      c.fillStyle = '#c6d2da';
      c.fill();
      c.save();
      c.clip();
      patch(
        c,
        [
          [-36, -36],
          [-20, -31],
          [-4, -27],
          [14, -28],
          [34, -23],
          [34, -10],
          [-36, -10]
        ],
        '#93a7b6'
      );
      patch(
        c,
        [
          [6, -49],
          [15, -51],
          [20, -42],
          [14, -38],
          [7, -42]
        ],
        '#eef5f7'
      );
      c.restore();
    },

    mushroom(c) {
      const K = '#561217';
      c.translate(0, -2.8);
      sticker(
        c,
        () => c.ellipse(0, 1, 33, 8.5, 0, 0, TAU),
        '#f8edcf',
        K,
        () => {
          for (let x = -28; x < 30; x += 7)
            line(
              c,
              [
                [x * 0.9, 0],
                [x, 12]
              ],
              1.6,
              '#cdb78a'
            );
        }
      );
      sticker(
        c,
        () =>
          smooth(
            c,
            mirrored([
              [0, -38],
              [20, -34],
              [34, -20],
              [39, -4],
              [33, 0.5],
              [16, 3.6],
              [0, 4.6]
            ])
          ),
        '#dd3b36',
        K,
        () => {
          patch(
            c,
            [
              [-30, -32],
              [-24, -14],
              [-8, -3],
              [20, 1],
              [30, 10],
              [-44, 12],
              [-48, -20]
            ],
            '#b02632'
          );
          for (const [x, y, rx, ry, a] of [
            [-3, -27, 7.4, 5, -0.1],
            [15.4, -21.6, 5.4, 4.6, 0.6],
            [-21, -19, 5.6, 5, -0.7],
            [5, -11, 7, 5.2, 0.1],
            [26, -8, 4.2, 5, 0.5],
            [-14, -4.6, 5, 3.4, 0.1],
            [-33, -5, 2.6, 4.4, 0.3]
          ])
            dot(c, x, y, rx, ry, '#fff8e6', a);
          line(
            c,
            [
              [21, -29.4],
              [28.6, -21.6]
            ],
            3,
            'rgba(255,255,255,.5)'
          );
        }
      );
    },

    // o.hide: how far he has gone in, 0 to 1. o.eyes: how far out each eye is.
    snail(c, t, o) {
      const K = '#47280f',
        skin = '#f0d8a4',
        hide = o.hide || 0,
        out = o.eyes || [1, 1],
        home = p => (p[0] < -8 ? [p[0] + (-6 - p[0]) * hide, p[1] + (2 - p[1]) * hide] : p),
        a = Math.sin(t * 0.7) * 1.4,
        b = Math.sin(t * 0.5 + 1) * 1.4 - 1.2;
      const stalks = [
        [
          [-26, -22],
          [-24, -32],
          [-21 + b, -42]
        ],
        [
          [-31, -22],
          [-35, -31],
          [-37 + a, -39]
        ]
      ];
      stalks.forEach((p, i) => p.forEach((q, j) => j && p.splice(j, 1, [p[0][0] + (q[0] - p[0][0]) * out[i], p[0][1] + (q[1] - p[0][1]) * out[i]])));
      stalks.forEach((p, i) => {
        if (out[i] < 0.06) return;
        line(c, p, 7, K);
        line(c, p, 3.4, skin);
      });
      sticker(
        c,
        () =>
          smooth(c, [
            [37, 4.4],
            [28, -3],
            [10, -7],
            [-10, -8],
            [-18, -15],
            [-22, -24],
            [-30, -27],
            [-37, -22],
            [-38, -13],
            [-33, -3],
            [-20, 3.6],
            [6, 6.2]
          ].map(home)),
        skin,
        K,
        () =>
          patch(
            c,
            [
              [-40, -14],
              [-28, -4],
              [-8, 0],
              [36, 2],
              [40, 12],
              [-40, 12]
            ],
            '#cfae76'
          )
      );
      if (hide < 0.3)
        line(
          c,
          [
            [-37, -14.6],
            [-33.6, -12.6],
            [-29, -14]
          ],
          2,
          K
        );
      sticker(
        c,
        () => c.ellipse(10, -21, 20, 19, 0, 0, TAU),
        '#b95a2c',
        K,
        () => {
          dot(c, 13.4, -24.6, 19, 18, '#e2853f');
          const s = [];
          for (let i = 0; i < 14; i++) {
            const q = 2.3 + i * 0.74,
              r = 18.4 * Math.pow(1 - i / 14.4, 1.15);
            s.push([10 + Math.cos(q) * r, -20.6 + Math.sin(q) * r * 0.95]);
          }
          line(c, s, 3, K);
          dot(c, 20, -32.2, 3.6, 1.5, 'rgba(255,255,255,.6)', 0.75);
        }
      );
      stalks.forEach((p, i) => {
        if (out[i] < 0.06) return;
        const [x, y] = p[2];
        dot(c, x, y, 6.2, 6.2, K);
        dot(c, x, y, 4.6, 4.6, '#fffbe8');
        dot(c, x - (i ? 1.2 : 0.4), y + 0.4, 2.3, 2.5, K);
        dot(c, x + 0.5, y - 0.8, 0.9, 0.8, '#fff');
      });
    },

    // Left. It says so on the label, which is the right way up for a boot.
    boot(c) {
      const K = '#11321f';
      sticker(
        c,
        () => {
          c.moveTo(-27, -45);
          c.lineTo(-27, -53);
          c.quadraticCurveTo(-27, -56, -24, -56);
          c.lineTo(-11, -56);
          c.lineTo(-8, -51.5);
          c.lineTo(3, -51.5);
          c.lineTo(5, -54);
          c.lineTo(30, -54);
          c.quadraticCurveTo(38, -53, 38, -45);
          c.closePath();
        },
        '#ecd49c',
        K,
        () => {
          patch(
            c,
            [
              [-30, -60],
              [-22, -54],
              [-22, -44],
              [-30, -40]
            ],
            '#c9a868'
          );
          for (const x of [13, 21, 29])
            line(
              c,
              [
                [x, -56],
                [x, -51]
              ],
              2.2,
              K
            );
        },
        2.8
      );
      sticker(
        c,
        () => {
          c.moveTo(-25, 0);
          c.lineTo(-22.6, -30);
          c.quadraticCurveTo(-22.6, -36, -25, -40);
          c.lineTo(-25, -47);
          c.lineTo(28, -47);
          c.quadraticCurveTo(38, -46, 37.6, -37.6);
          c.quadraticCurveTo(36, -27.6, 24, -27.4);
          c.quadraticCurveTo(11, -26, 10.4, -14);
          c.lineTo(12, 0);
          c.quadraticCurveTo(-6, 8, -25, 0);
          c.closePath();
        },
        '#37804f',
        K,
        () => {
          patch(
            c,
            [
              [-30, -52],
              [-16, -42],
              [-14, -20],
              [-14, 12],
              [-34, 10],
              [-34, -40]
            ],
            '#235b38'
          );
          patch(
            c,
            [
              [8, -26],
              [24, -31],
              [40, -34],
              [40, -24],
              [16, -20]
            ],
            '#235b38'
          );
          line(
            c,
            [
              [-28, -3.4],
              [-6, 2.4],
              [16, -3.4]
            ],
            7.4,
            '#5fb073'
          );
          line(
            c,
            [
              [-28, -8.4],
              [-6, -2.6],
              [16, -8.4]
            ],
            2,
            K
          );
          line(
            c,
            [
              [26, -41.6],
              [32, -39.6]
            ],
            3.2,
            'rgba(255,255,255,.45)'
          );
        }
      );
      sticker(
        c,
        () => c.roundRect(-12, -25.6, 13, 14, 2),
        '#fdfbf2',
        K,
        () => {
          c.fillStyle = '#c5324f';
          c.fillRect(-4.4, -22.4, 2.7, 8);
          c.fillRect(-9.2, -22.4, 6, 2.7);
        },
        2.2
      );
    },

    // A real common toad, drawn by the same hand as everyone else. The canvas may be zoomed in, so ask it how far.
    toad(c, t) {
      const m = c.getTransform(),
        size = 46;
      TE.toads.drawToad(c, 'common', 0, 4, size, { look: { x: 0.1, y: -0.1 }, blink: blink(t, 4.7) }, Math.hypot(m.a, m.b));
      c.translate(0, TE.toads.at({ id: 'common' }, 'hat', { x: 0, y: 4, size }).y);
      c.scale(0.42, 0.42);
      H.party(c);
    },

    // Upside down, as pots are worn. Something was still growing in it and has found the hole.
    pot(c, t, o) {
      const K = '#4f1f0c',
        leaf = '#2c5a22';
      c.save();
      c.translate(0, -44);
      c.rotate(o.nod || 0);
      c.translate(0, 44);
      line(
        c,
        [
          [0, -44],
          [-0.6, -50],
          [1, -55]
        ],
        5,
        leaf
      );
      line(
        c,
        [
          [0, -44],
          [-0.6, -50],
          [1, -55]
        ],
        2,
        '#8ecb52'
      );
      sticker(
        c,
        () =>
          smooth(c, [
            [1, -54],
            [-4, -60],
            [-12, -60.6],
            [-9, -54.4]
          ]),
        '#6fb544',
        leaf,
        null,
        2.4
      );
      sticker(
        c,
        () =>
          smooth(c, [
            [1, -54],
            [5, -61],
            [13, -63],
            [11, -56]
          ]),
        '#8ecb52',
        leaf,
        null,
        2.4
      );
      c.restore();
      sticker(
        c,
        () => {
          c.moveTo(-23, -8);
          c.lineTo(-16.4, -42);
          c.quadraticCurveTo(0, -48.6, 16.4, -42);
          c.lineTo(23, -8);
          c.closePath();
        },
        '#d47844',
        K,
        () => {
          patch(
            c,
            [
              [-20, -48],
              [-8, -41],
              [-11, -24],
              [-11, 0],
              [-34, 0]
            ],
            '#ab5428'
          );
          dot(c, 0, -42.6, 15.4, 3.4, '#ec9d68');
          dot(c, 0, -43, 4.4, 1.5, K);
          line(
            c,
            [
              [12.4, -34],
              [15, -20]
            ],
            3,
            'rgba(255,255,255,.4)'
          );
        }
      );
      sticker(
        c,
        () => {
          c.moveTo(-28, -14);
          c.quadraticCurveTo(0, -7, 28, -14);
          c.lineTo(29.6, 1);
          c.quadraticCurveTo(0, 10, -29.6, 1);
          c.closePath();
        },
        '#de8650',
        K,
        () => {
          patch(
            c,
            [
              [-34, -18],
              [-16, -12],
              [-14, 0],
              [6, 5],
              [6, 12],
              [-36, 10]
            ],
            '#ab5428'
          );
          line(
            c,
            [
              [15, -7.4],
              [23, -8.8]
            ],
            3,
            'rgba(255,255,255,.4)'
          );
        }
      );
    },

    // Worn over everything, so it hangs down to the neck. The weed was planted in the bottom, and the bottom is now the top.
    bowl(c, t) {
      for (const [x, y, p, q, col] of [
        [-36, -11, -9, -1, '#3f8f38'],
        [-6, -12, 9, 5, '#3f8f38'],
        [-20, 2, -7, 6, '#67b94a']
      ]) {
        const w = Math.sin(t * 0.9 + x) * 1.5,
          a = -32 + (y + 32) * 0.35,
          b = -32 + (y + 32) * 0.7;
        sticker(
          c,
          () => {
            c.moveTo(-18, -32);
            c.bezierCurveTo(-13 + p, a, x + q + 5 + w, b, x + w, y);
            c.bezierCurveTo(x + q - 4 + w, b, -23 + p, a, -18, -32);
          },
          col,
          '#1d4a26',
          null,
          2.4
        );
      }
      // the glass, which stops where the lip starts
      c.save();
      c.beginPath();
      c.moveTo(-80, 54);
      c.lineTo(-80, -50);
      c.lineTo(80, -50);
      c.lineTo(80, 54);
      c.lineTo(52, 54);
      c.quadraticCurveTo(0, 68, -52, 54);
      c.closePath();
      c.clip();
      c.beginPath();
      c.moveTo(-46, 57);
      c.bezierCurveTo(-60, 43, -65, 22, -60, 4);
      c.bezierCurveTo(-54, -18, -36, -34, -19, -34);
      c.lineTo(19, -34);
      c.bezierCurveTo(36, -34, 54, -18, 60, 4);
      c.bezierCurveTo(65, 22, 60, 43, 46, 57);
      c.lineTo(0, 80);
      c.closePath();
      c.fillStyle = 'rgba(200,235,245,.2)';
      c.fill();
      c.lineJoin = 'round';
      c.lineWidth = 6;
      c.strokeStyle = 'rgba(29,48,60,.6)';
      c.stroke();
      c.lineWidth = 3.2;
      c.strokeStyle = 'rgba(240,250,255,.92)';
      c.stroke();
      c.restore();
      c.beginPath();
      c.ellipse(0, 12, 49, 37, 0, -1.15, -0.35);
      c.lineWidth = 5;
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.stroke();
      sticker(
        c,
        () => {
          c.moveTo(-52, 54);
          c.quadraticCurveTo(0, 68, 52, 54);
          c.quadraticCurveTo(56, 58, 52, 62);
          c.quadraticCurveTo(0, 77, -52, 62);
          c.quadraticCurveTo(-56, 58, -52, 54);
          c.closePath();
        },
        'rgba(226,245,250,.8)',
        '#4b5f6a',
        () =>
          line(
            c,
            [
              [14, 66.6],
              [34, 63.6],
              [48, 59]
            ],
            2.4,
            '#fff'
          ),
        2.6
      );
    },

    // The fly. Drawn to match TE.flies.FLIES.fly, which can only fly: this one has sat down. Half of one wing hangs over like
    // a dog's ear. It does not move, and that is the point, so it takes no notice of t.
    fly(c) {
      const K = '#1d2630',
        E = '#6f8088';
      const wing = (pts, col, vein) =>
        sticker(
          c,
          () => smooth(c, pts),
          col,
          E,
          () => line(c, vein, 1, alpha(K, 0.5)),
          1.7
        );
      c.translate(0, -11);
      c.scale(0.95, 0.95);
      wing(
        [
          [-3, -5],
          [-10, -4],
          [-17, 4],
          [-20, 13],
          [-15, 15],
          [-6, 6]
        ],
        '#e4f1f6',
        [
          [-6, -1],
          [-12, 4],
          [-16, 11]
        ]
      );
      wing(
        [
          [2, -4],
          [8, -11],
          [15, -14],
          [19, -11],
          [14, -3],
          [6, 1]
        ],
        '#cfe0e7',
        [
          [5, -3],
          [10, -7],
          [15, -10]
        ]
      );
      wing(
        [
          [14, -14.6],
          [20, -13],
          [25.4, -6],
          [26, 2],
          [21, 3.4],
          [16.6, -4]
        ],
        '#eef8fb',
        [
          [18, -10],
          [21, -5],
          [22.6, 0]
        ]
      );
      for (const d of [-1, 1])
        for (const p of [
          [
            [4, 0],
            [11.4, 0.4],
            [14.4, 11]
          ],
          [
            [4, 4],
            [10, 6],
            [11.4, 14]
          ],
          [
            [4, 9],
            [7.4, 11],
            [7.4, 15.6]
          ]
        ])
          line(
            c,
            p.map(q => [q[0] * d, q[1]]),
            1.6,
            K
          );
      dot(c, 0, 7, 6.8, 8.6, K);
      dot(c, 0, 7, 5.4, 7.2, '#4d5a68');
      for (const y of [6.6, 10.6])
        line(
          c,
          [
            [-4, y],
            [0, y + 1.5],
            [4, y]
          ],
          1.5,
          '#2c3641'
        );
      dot(c, 0, -2, 7, 6.2, K);
      dot(c, 0, -2, 5.7, 5, '#5d6c7b');
      dot(c, 2.8, -0.4, 1.6, 1, 'rgba(255,255,255,.35)', -0.4);
      c.translate(0, -8.6);
      c.rotate(0.13);
      for (const d of [-1, 1]) {
        dot(c, d * 5.2, 0, 6.4, 6.4, K);
        dot(c, d * 5.2, 0, 5.2, 5.2, '#d8403c');
        dot(c, d * 5.2 + 1.5, -2, 1.8, 1.55, 'rgba(255,255,255,.9)');
      }
    }
  };

  // Each one tidies up after itself, so it can be drawn anywhere: on a toad, in a list, on a button.
  const NOTHING = {};
  const tidy =
    f =>
    (c, t = 0, o = NOTHING) => {
      c.save();
      f(c, t, o);
      c.restore();
    };
  Object.assign(TE.toads.HATS, Object.fromEntries(Object.entries(H).map(([id, f]) => [id, tidy(f)])));
  Object.assign(TE.toads.HAT_TALL, {
    party: 44,
    cone: 37,
    golf: 30,
    toucan: 51,
    cowboy: 42,
    bobble: 42,
    raincloud: 50,
    mushroom: 34,
    snail: 47,
    boot: 52,
    toad: 44,
    pot: 40,
    bowl: 34,
    fly: 29
  });
})(typeof window !== 'undefined' ? window : globalThis);
