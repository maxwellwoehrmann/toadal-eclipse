/* Toadal Eclipse: the flies.
   Nearly every special fly is a real insect whose name has been taken literally: a housefly is a house, a crane fly
   is a crane. Each is drawn facing us around (0,0), about 40 units across, with the same wings and the same red eyes. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, oval, line, alpha, hexToRgb, TAU } = TE.draw;
  const INK = '#1d2630';

  function wing(c, d, flap, w, h, col, y) {
    c.save();
    c.translate(d * 3, y);
    c.rotate(d * (-0.42 + flap * 0.75));
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(d * w * 0.3, -h, d * w * 1.05, -h * 0.95, d * w, -h * 0.1);
    c.bezierCurveTo(d * w * 0.95, h * 0.42, d * w * 0.35, h * 0.4, 0, 0);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(29,38,48,.55)';
    c.stroke();
    c.beginPath();
    c.moveTo(d * 2, -1);
    c.quadraticCurveTo(d * w * 0.5, -h * 0.5, d * w * 0.86, -h * 0.42);
    c.moveTo(d * 2, 0);
    c.lineTo(d * w * 0.84, -h * 0.02);
    c.lineWidth = 0.8;
    c.stroke();
    c.restore();
  }
  function wings(c, flap, w = 19, h = 11, y = -3, col = 'rgba(236,249,255,.82)') {
    wing(c, -1, flap, w, h, col, y);
    wing(c, 1, flap, w, h, col, y);
  }
  function eyes(c, y, gap = 4.6, r = 4, col = '#d8403c') {
    for (const d of [-1, 1]) {
      oval(c, d * gap, y, r + 1.1, r + 1.1);
      c.fillStyle = INK;
      c.fill();
      oval(c, d * gap, y, r, r);
      c.fillStyle = col;
      c.fill();
      oval(c, d * gap + r * 0.3, y - r * 0.35, r * 0.34, r * 0.3);
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.fill();
    }
  }
  function box(c, x, y, w, h, r, fill, lw = 2) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = INK;
      c.stroke();
    }
  }
  function poly(c, pts, fill, lw = 2) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (lw) {
      c.lineWidth = lw;
      c.lineJoin = 'round';
      c.strokeStyle = INK;
      c.stroke();
    }
  }
  function legs(c, y = 4, n = 3, s = 1) {
    for (const d of [-1, 1])
      for (let i = 0; i < n; i++)
        line(
          c,
          [
            [d * 3 * s, y - 3 + i * 3.2],
            [d * (9 + i) * s, y - 4 + i * 4.4],
            [d * (11 + i * 0.6) * s, y + i * 5]
          ],
          1.3,
          INK
        );
  }

  function insect(c, flap, o) {
    legs(c, 3, 3, o.s || 1);
    oval(c, 0, 7, 6.6 * (o.s || 1), 9.4 * (o.s || 1));
    c.fillStyle = INK;
    c.fill();
    oval(c, 0, 7, 5.3 * (o.s || 1), 8.1 * (o.s || 1));
    c.fillStyle = o.body;
    c.fill();
    for (const y of [5, 9, 12.4])
      line(
        c,
        [
          [-4, y],
          [0, y + 1.5],
          [4, y]
        ],
        1.5,
        o.band
      );
    oval(c, 0, -2, 6.6, 6);
    c.fillStyle = INK;
    c.fill();
    oval(c, 0, -2, 5.4, 4.8);
    c.fillStyle = o.chest || o.body;
    c.fill();
    oval(c, 1.8, -3.6, 2, 1.2, -0.4);
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.fill();
    wings(c, flap, o.ww || 19, o.wh || 10, -2, o.wing);
    eyes(c, -9, 3.9, 3.9, o.eye);
  }

  // f = wing position 0..1, t = seconds, for anything that moves by itself
  const FLIES = {
    fly: (c, f) => insect(c, f, { body: '#4d5a68', band: '#2c3641', chest: '#5d6c7b' }),
    // Ordinary flies get grander as each one is worth more. Nine sorts, a thousand times apart.
    fly1: (c, f) => insect(c, f, { body: '#4fae5a', band: '#2c7a3c', chest: '#7fd27a' }),
    fly2: (c, f) => insect(c, f, { body: '#3f86d8', band: '#23569c', chest: '#7db7f2' }),
    fly3: (c, f) => insect(c, f, { body: '#c98343', band: '#8a4f1e', chest: '#e8ad6f' }),
    fly4: (c, f) => {
      insect(c, f, { body: '#39425a', band: '#39425a', chest: '#4a5571' });
      for (const x of [-3, 0, 3])
        line(
          c,
          [
            [x, 1],
            [x * 1.05, 14]
          ],
          0.9,
          '#f3f0e4'
        );
      poly(
        c,
        [
          [-2, -4.5],
          [2, -4.5],
          [0, 1]
        ],
        '#d6305d',
        1
      );
    },
    fly5: (c, f) => insect(c, f, { body: '#8a3f7c', band: '#5d2454', chest: '#b566a5', wing: 'rgba(250,225,245,.85)' }),
    fly6: (c, f) => {
      insect(c, f, { body: '#cfd8de', band: '#8b99a3', chest: '#eef3f6', eye: '#2f9ad0' });
      oval(c, 2, 5, 1.4, 3.6, 0.2);
      c.fillStyle = '#fff';
      c.fill();
    },
    fly7: (c, f) => insect(c, f, { body: '#fdeef2', band: '#e6bccb', chest: '#fff9fb', wing: 'rgba(255,240,250,.92)', eye: '#b8527a' }),
    fly8: (c, f) => {
      insect(c, f, { body: '#2b2a33', band: '#d9b44a', chest: '#3d3b48', eye: '#d8403c' });
      box(c, -6, -21, 12, 8.5, 1, '#1d1b24', 1.4);
      box(c, -9, -13.6, 18, 2.6, 1.2, '#1d1b24', 1);
      c.beginPath();
      c.arc(4, -9, 4.9, 0, TAU);
      c.lineWidth = 1.3;
      c.strokeStyle = '#ffd84a';
      c.stroke();
    },
    gold: (c, f) => insect(c, f, { body: '#ffce3a', band: '#d88f12', chest: '#ffe27a', wing: 'rgba(255,246,205,.92)', eye: '#e0532f' }),
    space: (c, f) => {
      insect(c, f, { body: '#8fa6c9', band: '#4c5f84', chest: '#c2d2ea', wing: 'rgba(170,240,255,.85)', eye: '#7c4bd0' });
      oval(c, 0, -8, 11.5, 9.5);
      c.fillStyle = 'rgba(210,240,255,.25)';
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.stroke();
    },
    star: (c, f, t) => {
      c.save();
      c.rotate(Math.sin(t * 1.3) * 0.2);
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * TAU) / 10,
          r = i % 2 ? 6.4 : 14;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.stroke();
      c.fillStyle = '#fffbe2';
      c.fill();
      c.restore();
      wings(c, f, 17, 8, -1, 'rgba(255,255,255,.4)');
      eyes(c, -1, 3.2, 2.2, '#7a6a3a');
    },

    house(c, f) {
      wings(c, f, 21, 12, 0);
      box(c, -10, -3, 20, 16, 1.5, '#f6e6c2');
      poly(
        c,
        [
          [-14, -2],
          [0, -16],
          [14, -2]
        ],
        '#c9493f'
      );
      box(c, 5, -15, 4.4, 7, 0.5, '#9d5a43', 1.6);
      box(c, -3, 4, 6, 9, 1, '#7a4a2e', 1.4);
      eyes(c, 0, 5.6, 2.7, '#d8403c');
    },
    horse(c, f) {
      wings(c, f, 21, 12, 4);
      c.beginPath();
      smooth(c, [
        [-7, 14],
        [-8, 0],
        [-6, -9],
        [0, -14],
        [6, -9],
        [8, -1],
        [10, 7],
        [6, 12],
        [1, 8],
        [2, 15]
      ]);
      c.fillStyle = '#a9693a';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      poly(
        c,
        [
          [-5, -11],
          [-4, -18],
          [0, -13]
        ],
        '#a9693a',
        1.6
      );
      poly(
        c,
        [
          [1, -13],
          [5, -18],
          [5, -10]
        ],
        '#a9693a',
        1.6
      );
      line(
        c,
        [
          [-3, -14],
          [-9, -7],
          [-9, 2],
          [-11, 12]
        ],
        4.6,
        '#4a2a18'
      );
      oval(c, 7, 7.5, 1.1, 1.4);
      c.fillStyle = INK;
      c.fill();
      eyes(c, -5, 3.6, 3, '#d8403c');
    },
    fruit(c, f) {
      wings(c, f, 20, 11, 0);
      c.beginPath();
      smooth(c, [
        [0, -9],
        [9, -10],
        [12, -2],
        [7, 9],
        [0, 15],
        [-7, 9],
        [-12, -2],
        [-9, -10]
      ]);
      c.fillStyle = '#e8364a';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      for (const p of [
        [-6, 4],
        [0, 9],
        [6, 4],
        [0, 3],
        [-8, -1],
        [8, -1]
      ]) {
        oval(c, p[0], p[1], 0.9, 1.5);
        c.fillStyle = '#ffd9a0';
        c.fill();
      }
      poly(
        c,
        [
          [0, -7],
          [-9, -12],
          [-3, -12],
          [0, -18],
          [3, -12],
          [9, -12]
        ],
        '#4ca23e',
        1.6
      );
      eyes(c, -4, 4.2, 3, '#7a1023');
    },
    butter(c, f) {
      wings(c, f, 22, 13, 1, 'rgba(255,240,170,.9)');
      box(c, -17, 9, 34, 5, 2.5, '#e9f1f3');
      box(c, -12, -6, 24, 15, 2, '#ffe06b');
      box(c, -12, -6, 24, 4.6, 2, '#fff3b4', 0);
      box(c, -12, -6, 24, 15, 2, 'rgba(0,0,0,0)');
      line(
        c,
        [
          [6, 1],
          [6.4, 5],
          [6, 10]
        ],
        3,
        '#ffe98f'
      );
      eyes(c, 1, 4.6, 3, '#d8403c');
    },
    dragon(c, f, t) {
      wing(c, -1, f, 23, 8, 'rgba(180,240,225,.85)', -4);
      wing(c, 1, f, 23, 8, 'rgba(180,240,225,.85)', -4);
      wing(c, -1, 1 - f, 20, 7, 'rgba(180,240,225,.7)', 1);
      wing(c, 1, 1 - f, 20, 7, 'rgba(180,240,225,.7)', 1);
      const s = Math.sin(t * 5) * 1.6;
      line(
        c,
        [
          [0, 0],
          [s * 0.4, 10],
          [s, 20]
        ],
        7.4,
        INK
      );
      line(
        c,
        [
          [0, 0],
          [s * 0.4, 10],
          [s, 20]
        ],
        4.8,
        '#25a58c'
      );
      for (const y of [6, 11, 16])
        line(
          c,
          [
            [-2 + s * 0.4, y],
            [2 + s * 0.4, y]
          ],
          1.4,
          '#0f6b5c'
        );
      poly(
        c,
        [
          [s - 4, 21],
          [s + 4, 21],
          [s, 27]
        ],
        '#f0873a',
        1.4
      );
      oval(c, 0, -5, 7.4, 7);
      c.fillStyle = '#25a58c';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      for (const d of [-1, 1])
        line(
          c,
          [
            [d * 4, -11],
            [d * 6, -15],
            [d * 5, -18]
          ],
          2.2,
          '#ffe7b0'
        );
      eyes(c, -9, 5, 4, '#ff9f2e');
      for (const d of [-1, 1]) {
        oval(c, d * 1.7, -2, 0.8, 0.7);
        c.fillStyle = INK;
        c.fill();
      }
    },
    fire(c, f, t) {
      wings(c, f, 18, 10, -4);
      const k = 1 + Math.sin(t * 9) * 0.07;
      c.beginPath();
      smooth(c, [
        [0, -15 * k],
        [5, -6],
        [9, 2],
        [7, 11],
        [0, 15],
        [-7, 11],
        [-9, 2],
        [-4, -4]
      ]);
      c.fillStyle = '#ff7a2c';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      c.beginPath();
      smooth(c, [
        [1, -5 * k],
        [5, 4],
        [4, 11],
        [0, 13],
        [-5, 10],
        [-4, 3]
      ]);
      c.fillStyle = '#ffd34a';
      c.fill();
      eyes(c, 5, 3.6, 2.5, '#a3201f');
    },
    may(c, f) {
      wings(c, f, 19, 13, 2, 'rgba(222,240,255,.85)');
      box(c, -10, -10, 20, 23, 2, '#fffdf4');
      box(c, -10, -10, 20, 7, 2, '#e4506a');
      c.fillStyle = '#fff';
      c.font = '700 6px "Baloo 2",sans-serif';
      c.textAlign = 'center';
      c.fillText('MAY', 0, -4.6);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i === 5 ? '#e4506a' : '#c9ccc4';
        c.fillRect(-7.5 + (i % 4) * 4.2, 6 + Math.floor(i / 4) * 3.4, 2.4, 2);
      }
      eyes(c, 1.6, 4, 2.7, '#d8403c');
    },
    crane(c, f) {
      wings(c, f, 18, 10, 6);
      line(
        c,
        [
          [-4, 15],
          [-4, -15]
        ],
        5.4,
        INK
      );
      line(
        c,
        [
          [-4, 15],
          [-4, -15]
        ],
        3,
        '#ffb92e'
      );
      for (let y = -11; y < 13; y += 5)
        line(
          c,
          [
            [-5, y],
            [-3, y + 3]
          ],
          1,
          INK
        );
      line(
        c,
        [
          [-13, -11],
          [17, -13]
        ],
        5,
        INK
      );
      line(
        c,
        [
          [-13, -11],
          [17, -13]
        ],
        2.8,
        '#ffb92e'
      );
      line(
        c,
        [
          [-4, -17],
          [16, -13]
        ],
        1.2,
        INK
      );
      line(
        c,
        [
          [14, -12],
          [14, -2]
        ],
        1.4,
        INK
      );
      c.beginPath();
      c.arc(14, 0, 2.4, -1.2, 2.6);
      c.lineWidth = 1.8;
      c.strokeStyle = INK;
      c.stroke();
      box(c, -15, -13, 5, 6, 1, '#7d8a90', 1.6);
      box(c, -10, 1, 13, 10, 2, '#ffcf5b');
      eyes(c, 5, 3.4, 2.6, '#d8403c');
      c.translate(0, 0);
    },
    bot(c, f, t) {
      wings(c, f, 20, 11, 1);
      line(
        c,
        [
          [0, -10],
          [0, -16]
        ],
        1.8,
        INK
      );
      oval(c, 0, -17, 2.4, 2.4);
      c.fillStyle = Math.sin(t * 8) > 0 ? '#ff5470' : '#8d2c3e';
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = INK;
      c.stroke();
      box(c, -11, -11, 22, 20, 4, '#b7c6cc');
      box(c, -8.5, -8, 17, 9, 2.5, '#25323a', 0);
      eyes(c, -3.5, 4, 3, '#ff5a4d');
      for (const x of [-5, 0, 5]) box(c, x - 1, 4, 2, 3, 0.6, '#56666e', 0);
      for (const d of [-1, 1])
        line(
          c,
          [
            [d * 6, 9],
            [d * 7, 14]
          ],
          2.4,
          INK
        );
    },
    robber(c, f) {
      wings(c, f, 19, 10, -2);
      oval(c, 10, 9, 8, 8);
      c.fillStyle = '#d2b98a';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      line(
        c,
        [
          [6, 2],
          [8, -1]
        ],
        2.4,
        INK
      );
      c.fillStyle = INK;
      c.font = '700 9px "Baloo 2",sans-serif';
      c.textAlign = 'center';
      c.fillText('$', 10, 12.4);
      oval(c, -2, 5, 9, 9.6);
      c.fillStyle = '#f4f4ec';
      c.fill();
      c.lineWidth = 2;
      c.stroke();
      c.save();
      oval(c, -2, 5, 8, 8.6);
      c.clip();
      for (const y of [0, 5, 10]) {
        c.fillStyle = '#2b333c';
        c.fillRect(-14, y, 24, 2.6);
      }
      c.restore();
      oval(c, -2, -6, 8, 6.6);
      c.fillStyle = '#5d6c7b';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      box(c, -11, -9.5, 18, 6, 3, '#181c22', 0);
      c.save();
      c.translate(-2, 0);
      eyes(c, -6.6, 3.8, 2.6, '#f3efe2');
      c.restore();
      for (const d of [-1, 1]) {
        oval(c, -2 + d * 3.8, -6.4, 1.1, 1.1);
        c.fillStyle = INK;
        c.fill();
      }
      poly(
        c,
        [
          [-10, -10],
          [-7, -15.5],
          [3, -15.5],
          [6, -10]
        ],
        '#23282f',
        1.4
      );
    },
    soldier(c, f) {
      insect(c, f, { body: '#7d8f4a', band: '#4c5a2b', chest: '#93a65a' });
      c.beginPath();
      c.arc(0, -10, 10, Math.PI, 0);
      c.closePath();
      c.fillStyle = '#67773a';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      box(c, -12, -12, 24, 3.6, 1.8, '#566430', 1.6);
      poly(
        c,
        [
          [0, -18],
          [1.2, -15.6],
          [3.8, -15.4],
          [1.8, -13.8],
          [2.4, -11.4],
          [0, -12.8],
          [-2.4, -11.4],
          [-1.8, -13.8],
          [-3.8, -15.4],
          [-1.2, -15.6]
        ],
        '#ffd84a',
        0
      );
      eyes(c, -6.6, 3.9, 3.4);
    },
    dance(c, f, t) {
      wings(c, f, 20, 11, 0);
      line(
        c,
        [
          [0, -11],
          [0, -18]
        ],
        1.6,
        INK
      );
      oval(c, 0, 1, 12.4, 12.4);
      c.fillStyle = '#c9d7e6';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      c.save();
      oval(c, 0, 1, 11.4, 11.4);
      c.clip();
      const P = ['#ff7d9b', '#ffe27a', '#8fe3d4', '#ffffff', '#b9c9da', '#8fb4e8'];
      for (let y = 0; y < 6; y++)
        for (let x = 0; x < 6; x++) {
          c.fillStyle = P[(x * 5 + y * 3 + Math.floor(t * 5)) % P.length];
          c.globalAlpha = 0.75;
          c.fillRect(-12 + x * 4.1, -11 + y * 4.1, 3.4, 3.4);
        }
      c.restore();
      eyes(c, -1, 4.6, 3.6);
    },
    stone(c, f) {
      wings(c, f, 17, 9, -4);
      poly(
        c,
        [
          [-13, 6],
          [-11, -5],
          [-3, -11],
          [7, -9],
          [13, 0],
          [11, 10],
          [1, 14],
          [-9, 12]
        ],
        '#98a09c'
      );
      poly(
        c,
        [
          [-3, -11],
          [7, -9],
          [13, 0],
          [3, -3]
        ],
        '#bcc4bf',
        0
      );
      line(
        c,
        [
          [-8, 4],
          [-3, 7],
          [-4, 11]
        ],
        1.4,
        '#59625f'
      );
      oval(c, 7, 8, 3, 1.8);
      c.fillStyle = '#78a350';
      c.fill();
      eyes(c, -1, 4.6, 3.2);
    },
    blow(c, f) {
      wings(c, f, 19, 11, 1);
      poly(
        c,
        [
          [-6, -3],
          [10, -11],
          [10, 11],
          [-6, 5]
        ],
        '#f0b43a'
      );
      oval(c, 10.4, 0, 4.4, 11.4);
      c.fillStyle = '#ffd76b';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      oval(c, 10.8, 0, 2, 7);
      c.fillStyle = '#8b5a12';
      c.fill();
      box(c, -14, -1.4, 9, 5, 2, '#d88f12');
      eyes(c, -1.4, 3.4, 2.8);
    },
    time(c, f, t) {
      wings(c, f, 21, 12, 1);
      for (const d of [-1, 1]) {
        oval(c, d * 8, -11, 5, 4, d * 0.6);
        c.fillStyle = '#e4506a';
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = INK;
        c.stroke();
        line(
          c,
          [
            [d * 6, 11],
            [d * 9, 15.5]
          ],
          2.8,
          INK
        );
      }
      oval(c, 0, 1, 12.4, 12.4);
      c.fillStyle = '#e4506a';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      oval(c, 0, 1, 9.4, 9.4);
      c.fillStyle = '#fffdf0';
      c.fill();
      eyes(c, -1.4, 3.8, 2.5);
      const a = t * 7;
      line(
        c,
        [
          [0, 4],
          [Math.sin(a) * 5.6, 4 - Math.cos(a) * 5.6]
        ],
        1.4,
        INK
      );
      line(
        c,
        [
          [0, 4],
          [Math.sin(a / 9) * 3.6, 4 - Math.cos(a / 9) * 3.6]
        ],
        1.9,
        INK
      );
    },
    lord(c, f) {
      insect(c, f, { body: '#5b3a68', band: '#2d1a37', chest: '#7b4f8c', ww: 23, wh: 13 });
      poly(
        c,
        [
          [-9, -12],
          [-11, -22],
          [-5, -17],
          [0, -24],
          [5, -17],
          [11, -22],
          [9, -12]
        ],
        '#ffd23f'
      );
      oval(c, 0, -15.6, 1.8, 1.8);
      c.fillStyle = '#e4506a';
      c.fill();
      eyes(c, -8.4, 4.4, 4.2);
    }
  };

  TE.paperFlies.dress(FLIES);
  // The ordinary ones come in crowds, so each is painted once per wing position and stamped after that. Other files can add to them.
  const CROWD = new Set(['fly', 'fly1', 'fly2', 'fly3', 'fly4', 'fly5', 'fly6', 'fly7', 'fly8', 'space', 'gold']),
    stamps = TE.lost.keep(new Map()),
    BEATS = 6;
  // mist: the colour of the sky, for the ones that are further away. It is rounded off, so that evening does not need a new fly every second.
  const soft = h => '#' + hexToRgb(h).map(v => Math.min(255, Math.round(v / 24) * 24).toString(16).padStart(2, '0')).join('');
  function stamp(id, px, k, mist) {
    const step = Math.max(16, Math.ceil(px / 8) * 8),
      far = mist ? soft(mist) : '',
      key = id + '@' + step + '.' + k + far;
    let s = stamps.get(key);
    if (!s) {
      if (stamps.size > 900) for (const q of [...stamps.keys()].slice(0, 300)) stamps.delete(q); // they are very small, and late in a life there are a great many sorts
      s = document.createElement('canvas');
      s.width = s.height = Math.ceil(step * 1.6);
      const c = s.getContext('2d');
      c.translate(s.width / 2, s.height / 2);
      c.scale(step / 40, step / 40);
      FLIES[id](c, k / (BEATS - 1), 0);
      if (far) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = 'source-atop';
        c.fillStyle = alpha(far, 0.22);
        c.fillRect(0, 0, s.width, s.height);
      }
      stamps.set(key, s);
    }
    return s;
  }

  function drawFly(c, id, x, y, size, t = 0, rot = 0, flap, mist, o) {
    if (TE.paperFlies.draw(c, id, x, y, size, t, rot, flap, mist, o)) return; // out of paper (paper-flies.js); o: whose picture it is
    const f = flap === undefined ? (Math.sin(t * 55) + 1) / 2 : flap;
    if (size < 1) return;
    if (TE.flies.dpr && CROWD.has(id)) {
      const s = stamp(id, size * TE.flies.dpr, Math.round(clampF(f) * (BEATS - 1)), mist),
        z = size * 0.8;
      if (rot) {
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.drawImage(s, -z, -z, z * 2, z * 2);
        c.restore();
      } else c.drawImage(s, x - z, y - z, z * 2, z * 2);
      return;
    }
    c.save();
    c.translate(x, y);
    if (rot) c.rotate(rot);
    const k = size / 40;
    c.scale(k, k);
    (FLIES[id] || FLIES.fly)(c, f, t);
    c.restore();
  }
  const clampF = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  TE.flies = { FLIES, CROWD, drawFly, dpr: 0 };
})(typeof window !== 'undefined' ? window : globalThis);
