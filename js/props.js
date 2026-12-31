/* Toadal Eclipse: the landmarks.
   One sticker for everything a tongue passes on its way to the Moon, and for what is out past it. They mark the climb
   at the side of the screen, and afterwards they stay in the pond as souvenirs. Each is drawn around (0,0), about 40
   units across, lit from the upper right. Whatever stands on the ground stands at y = 19.
   An icon is 34 pixels wide. In the glass (moments.js) the same thing is ten times that, so there the lines are thinner,
   there is more to see, and it has an opinion about being licked. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { smooth, mirrored, oval, line, seeded, TAU } = TE.draw;
  const INK = '#1d2630',
    WHITE = '#fffdf4',
    STEEL = '#b7c6cc',
    YOU = '#93a544',
    GOLD = '#f2b233',
    TONGUE = '#ff6d8a';
  let W = 1, // how heavy the dark lines are, next to those of an icon
    near = false; // whether anybody is close enough to see the small things
  const feel = { much: 0, secs: 0 }; // what it makes of being licked, 0 to 1, and for how long that has been going on
  const ease = (a, b) => {
    const k = Math.max(0, Math.min(1, (feel.secs - a) / (b - a)));
    return k * k * (3 - 2 * k) * (feel.much > 0 ? 1 : 0);
  };

  /* ---------- paper and scissors ---------- */
  // Outlines, to hand to fill(), ink() and cut(): a soft curve, straight edges, an oval, a box, a clump of rounds, a glint, a star.
  const curve = pts => c => smooth(c, pts);
  const edges = pts => c => {
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  };
  const round =
    (x, y, rx, ry = rx, rot = 0) =>
    c => {
      c.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
      c.ellipse(x, y, rx, ry, rot, 0, TAU);
    };
  const box = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
  const clump =
    (set, k = 1, dx = 0, dy = 0) =>
    c => {
      for (const q of set) round(q[0] + dx, q[1] + dy, q[2] * k)(c);
    };
  const glint = (x, y, r) => c => {
    c.moveTo(x, y - r);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4,
        b = a - TAU / 8;
      c.quadraticCurveTo(x + Math.cos(b) * r * 0.16, y + Math.sin(b) * r * 0.16, x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
  };

  function fill(c, path, col) {
    c.beginPath();
    path(c);
    c.fillStyle = col;
    c.fill();
  }
  function ink(c, path, w = 2, col = INK) {
    c.beginPath();
    path(c);
    c.lineWidth = col === INK ? w * W : w;
    c.lineJoin = 'round';
    c.strokeStyle = col;
    c.stroke();
  }
  function inside(c, path, fn) {
    c.save();
    c.beginPath();
    path(c);
    c.clip();
    fn();
    c.restore();
  }
  // One flat piece with a dark edge. The darker colour is left showing on the lower left, where the light does not reach.
  function cut(c, path, col, dark, w = 2, dx = 2.2, dy = -2) {
    fill(c, path, dark || col);
    if (dark)
      inside(c, path, () => {
        c.translate(dx, dy);
        fill(c, path, col);
      });
    if (w) ink(c, path, w);
  }
  // The same for a clump of rounds, which shares one edge.
  function puff(c, set, col, dark, k = 0.83) {
    const all = clump(set);
    ink(c, all, 4);
    fill(c, all, dark);
    inside(c, all, () => fill(c, clump(set, k, 1.7, -1.8), col));
  }
  function rod(c, pts, w, col, edge = 2.6) {
    line(c, pts, w + edge * W, INK);
    line(c, pts, w, col);
  }
  function dot(c, x, y, r, col, ry = r, rot = 0) {
    oval(c, x, y, r, ry, rot);
    c.fillStyle = col;
    c.fill();
  }
  function bead(c, x, y, r, col) {
    dot(c, x, y, r + 1.2 * W, INK);
    dot(c, x, y, r, col);
  }
  function shine(c, x, y, r, ry, rot = 0, a = 0.5) {
    dot(c, x, y, r, `rgba(255,255,255,${a})`, ry, rot);
  }
  function arc(c, x, y, r, a, b, w, col = INK) {
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.lineWidth = w;
    c.lineCap = 'round';
    c.strokeStyle = col;
    c.stroke();
  }
  // An eye that has seen worse.
  function unmoved(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI);
    c.closePath();
    c.fillStyle = INK;
    c.fill();
  }

  /* ---------- three small amphibians ---------- */
  // Sitting, from the front. For all of them, everything goes down twice: once a little too big in ink, then in colour.
  function sitter(c, x, y, k, col, belly, shut) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    for (const o of [(1.5 * W) / k, 0]) {
      const f = o ? INK : col;
      for (const d of [-1, 1]) {
        dot(c, d * 4.8, -2.2, 2.6 + o, f, 2.1 + o);
        dot(c, d * 3.3, -8.1, 2.7 + o, f);
      }
      dot(c, 0, -3.6, 4.6 + o, f, 3.6 + o);
      dot(c, 0, -5.6, 5.4 + o, f, 2.9 + o);
    }
    inside(c, round(0, -5.6, 5.4, 2.9), () => dot(c, 0, -2.4, 6, belly, 2.7));
    dot(c, 0, -1.6, 2.8, belly, 1.6);
    line(
      c,
      [
        [-3.4, -5],
        [0, -4.1],
        [3.4, -5]
      ],
      0.9,
      INK
    );
    for (const d of [-1, 1]) {
      dot(c, d * 3.3, -8.2, 2.3, INK);
      dot(c, d * 3.3, -8.1, 1.85, shut ? col : '#ffd86a');
      if (shut)
        line(
          c,
          [
            [d * 3.3 - 1.5, -7.9],
            [d * 3.3, -7.3],
            [d * 3.3 + 1.5, -7.9]
          ],
          0.8,
          INK
        );
      else dot(c, d * 3.3, -8.4, 0.95, INK, 0.65);
    }
    c.restore();
  }
  // Sitting, from the side.
  function sideways(c, x, y, k, col) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    for (const o of [(1.4 * W) / k, 0]) {
      const f = o ? INK : col;
      dot(c, -3.4, -2.6, 3.6 + o, f, 2.6 + o);
      dot(c, -1, -5, 4.6 + o, f, 3.6 + o, -0.55);
      dot(c, 2.2, -7.4, 4.4 + o, f, 3 + o, -0.08);
      dot(c, 1.8, -10.4, 2.7 + o, f);
      line(
        c,
        [
          [2.2, -4],
          [3, -1]
        ],
        2 + o * 2,
        f
      );
      line(
        c,
        [
          [-4, -0.8],
          [-0.6, -0.8]
        ],
        1.6 + o * 2,
        f
      );
    }
    const wide = near ? ease(0.04, 0.12) : 0;
    dot(c, 2.1, -10.7, 2.2 + wide * 0.7, INK);
    dot(c, 2.2, -10.5, 1.7 + wide * 0.8, GOLD);
    dot(c, 2.6 - wide * 1.7, -10.7, 1 - wide * 0.2, INK);
    c.restore();
  }
  // All four legs out, the way nobody chooses to travel.
  function sprawl(c, x, y, k, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(k, k);
    for (const o of [1.4 * W, 0]) {
      const f = o ? INK : '#6cc04a';
      for (const d of [-1, 1]) {
        line(
          c,
          [
            [d * 2, -2],
            [d * 6, -2.6],
            [d * 8, -6.4]
          ],
          1.8 + o * 2,
          f
        );
        line(
          c,
          [
            [d * 2, 3],
            [d * 6.6, 3.6],
            [d * 5.6, 7.4],
            [d * 9, 9]
          ],
          2.1 + o * 2,
          f
        );
        dot(c, d * 2.8, -5.6, 2.6 + o, f);
      }
      dot(c, 0, 0, 3.9 + o, f, 5 + o);
    }
    dot(c, 0, 1.2, 2.3, '#e9f5b8', 2.9);
    for (const d of [-1, 1]) {
      dot(c, d * 2.8, -5.8, 1.95, '#ffe27a');
      dot(c, d * 2.8, -5.8, 1, INK);
    }
    c.restore();
  }

  // The one in the oak. out: how far, and how wide its eyes are. It was going to have a quiet morning.
  function squirrel(c, x, y, out) {
    const fur = '#c9743a';
    c.save();
    c.translate(x, y - 1.6 * out);
    c.scale(0.74 + 0.4 * out, 0.74 + 0.4 * out);
    for (const o of [1.2 * W, 0]) {
      const f = o ? INK : fur;
      for (const d of [-1, 1]) dot(c, d * 1.9, -2.7, 0.75 + o, f, 1.3 + o, d * 0.3);
      dot(c, 0, 0, 2.7 + o, f, 2.5 + o);
    }
    dot(c, 0, 1.1, 1.5, '#f3d9ae', 1.1);
    for (const d of [-1, 1]) {
      const r = 0.72 + 0.5 * out;
      dot(c, d * 1.15, -0.5, r + 0.25, INK);
      dot(c, d * 1.15, -0.5, r, '#ffffff');
      dot(c, d * 1.15 - 0.3 * out, -0.4, 0.42, INK);
    }
    dot(c, 0, 0.75, 0.45, INK, 0.35);
    c.restore();
  }

  /* ---------- the landmarks, on the way up ---------- */
  // t = seconds, for anything that moves by itself. At t = 0 everything is where it looks best and nothing is mid-blink.
  const MARKS = {
    eyebrow(c, t) {
      // you, licking the only one you have got
      const head = curve(
          mirrored([
            [0, 0],
            [7.6, 0],
            [14.6, 3],
            [17.6, 8],
            [16.2, 13.4],
            [9.4, 17.2],
            [0, 18.2]
          ])
        ),
        up = Math.max(0, Math.sin(t * 1.6)) * 1.1;
      c.translate(-1.8, 0.6);
      c.scale(0.95, 0.95);
      for (const d of [-1, 1]) {
        dot(c, d * 8.4, 1, 7.2, INK);
        dot(c, d * 8.4, 1, 5.8, YOU);
      }
      cut(c, head, YOU, '#66782b', 0);
      inside(c, head, () =>
        fill(
          c,
          c => {
            c.moveTo(-20, 8.6);
            c.quadraticCurveTo(0, 16.4, 20, 8.6);
            c.lineTo(20, 20);
            c.lineTo(-20, 20);
            c.closePath();
          },
          '#f3e3a6'
        )
      );
      ink(c, head);
      for (const d of [-1, 1]) {
        const x = d * 8.4;
        bead(c, x, 0.6, 4.8, GOLD);
        inside(c, round(x, 0.6, 4.8), () => {
          dot(c, x, 3.6, 4.7, 'rgba(255,255,255,.28)', 3.4);
          dot(c, x + 0.8, 0.2, 2.7, INK, 1.7);
          dot(c, x + 1.6, -0.1, 0.9, '#ffffff', 0.8);
          c.fillStyle = '#a9b85a';
          c.fillRect(x - 7, -7, 14, 6);
          line(
            c,
            [
              [x - 6, -1.2],
              [x, -0.6],
              [x + 6, -1.2]
            ],
            1.5,
            INK
          );
        });
      }
      line(
        c,
        [
          [-13, 8.6],
          [-8, 11.4],
          [0, 12.8],
          [8, 11.4],
          [13, 8.6]
        ],
        1.6,
        INK
      );
      rod(
        c,
        [
          [11.4, 10.4],
          [17.6, 9.2],
          [19, 1.6],
          [17.8, -6 - up],
          [14, -11 - up]
        ],
        2.6,
        TONGUE
      );
      c.translate(8.6, -13 - up);
      c.rotate(0.16);
      cut(
        c,
        curve([
          [-6.8, 2],
          [-4.2, -2.2],
          [1, -3],
          [6.6, 0.6],
          [2, 0.9],
          [-2, 0.7]
        ]),
        '#8a5430',
        '#5f3920',
        1.7,
        0.6,
        -1
      );
    },
    daisy(c, t) {
      const n = near ? 13 : 9,
        off = near && feel.much ? feel.secs - 0.16 : -1; // one of them has had enough
      c.translate(0, 19);
      c.rotate(Math.sin(t * 1.2) * 0.05);
      c.translate(0, -19);
      rod(
        c,
        [
          [-2, 17.2],
          [0.2, 11],
          [0, 0]
        ],
        2.4,
        '#5aa845'
      );
      cut(
        c,
        curve([
          [-0.6, 16.8],
          [4, 11.6],
          [12.6, 9.4],
          [11, 14.8],
          [5, 17.8]
        ]),
        '#5aa845',
        '#37803a',
        1.8,
        1.6,
        -1.6
      );
      if (near)
        line(
          c,
          [
            [1.2, 16.4],
            [5.4, 13.6],
            [10.4, 11.4]
          ],
          0.7,
          '#37803a'
        );
      const at = i => (i * TAU) / n + (near ? feel.much * 0.13 * Math.sin(i * 1.9 + feel.secs * 17) * Math.exp(-feel.secs * 3) : 0),
        petal = (i, x = 0, y = 0, turn = 0) => {
          const a = at(i);
          return round(Math.sin(a) * 8 + x, -5.4 - Math.cos(a) * 8 + y, near ? 2.55 : 3.3, near ? 5 : 4.8, a + turn);
        },
        back = i => round(Math.sin(at(i + 0.5)) * 7.4, -5.4 - Math.cos(at(i + 0.5)) * 7.4, 2.4, 4.8, at(i + 0.5)),
        all = c => {
          for (let i = 0; i < n; i++) {
            if (near) back(i)(c);
            if (i !== 10 || off < 0) petal(i)(c);
          }
        };
      ink(c, all, 3.6);
      if (near) for (let i = 0; i < n; i++) fill(c, back(i), '#c6d4de');
      for (let i = 0; i < n; i++) if (i !== 10 || off < 0) fill(c, petal(i), i > n * 0.5 && i < n * 0.9 ? '#dde7ee' : '#ffffff');
      for (let i = 0; i < n; i++) {
        const a = at(i + (near ? 0 : 0.5));
        if (i !== 10 || off < 0)
          line(
            c,
            [
              [Math.sin(a) * 5, -5.4 - Math.cos(a) * 5],
              [Math.sin(a) * (near ? 10.4 : 9), -5.4 - Math.cos(a) * (near ? 10.4 : 9)]
            ],
            near ? 0.45 : 0.9,
            '#a9bac8'
          );
      }
      if (off >= 0) cut(c, petal(10, -5 * off - Math.sin(off * 8) * 2, 7 * off + 20 * off * off, off * 5), '#ffffff', '#c6d4de', 1.6, 0.8, -0.8);
      cut(c, round(0, -5.4, 4.5), '#ffce3a', '#e39a1c', 1.8, 1.5, -1.3);
      if (near)
        for (let i = 0; i < 17; i++) dot(c, Math.sin(i * 2.4) * Math.sqrt(i) * 0.86, -5.4 + Math.cos(i * 2.4) * Math.sqrt(i) * 0.86, 0.36, '#e39a1c');
      shine(c, 1.6, -7, 1.3, 0.9, 0.5, 0.7);
    },
    gnome(c) {
      for (const d of [-1, 1]) cut(c, round(d * 5.2, 15.9, 4.8, 2.7), '#8a5430', '#5f3920');
      cut(
        c,
        curve(
          mirrored([
            [0, 2],
            [8, 2.4],
            [11.8, 8],
            [11.4, 13],
            [7, 15.2],
            [0, 15.6]
          ])
        ),
        '#4f86c6',
        '#31598f'
      );
      cut(c, round(0, -1.4, 8.8, 5.4), '#f6c9a2', '#dc9f78');
      if (near) for (const d of [-1, 1]) dot(c, d * 6.1, 0.4, 1.9, 'rgba(226,120,84,.5)', 1.3);
      for (const d of [-1, 1])
        if (!near) unmoved(c, d * 4, -2.5, 1.55);
        else {
          // he has seen worse. He looks to see what it was this time, and then he looks in front of him again
          const x = d * 3.9,
            look = (ease(0.06, 0.16) - ease(0.95, 1.1)) * -1.05,
            lid = 0.44 - 0.4 * (ease(0, 0.05) - ease(0.14, 0.24)) + 0.06 * ease(0.2, 0.3),
            eye = round(x, -2.1, 2.1, 1.85);
          dot(c, x, -2.1, 2.55, INK, 2.3);
          fill(c, eye, '#ffffff');
          inside(c, eye, () => {
            dot(c, x + look, -1.5, 1.05, INK);
            dot(c, x + look + 0.35, -1.9, 0.32, '#ffffff');
            c.fillStyle = '#e4b08a';
            c.fillRect(x - 3, -4.2, 6, 4.2 * lid);
            c.fillStyle = INK;
            c.fillRect(x - 3, -4.2 + 4.2 * lid - 0.35, 6, 0.75);
          });
        }
      cut(
        c,
        curve(
          mirrored([
            [0, 2.6],
            [4.6, 1.9],
            [8.6, -1.6],
            [10, 4],
            [6.8, 10.6],
            [0, 15.2]
          ])
        ),
        WHITE,
        '#c9d6dc'
      );
      if (near) {
        for (const p of [
          [-6.4, 4.4, -4.6, 9.6],
          [-2.6, 6.6, -1.8, 12.4],
          [1.8, 6.8, 1.4, 12.6],
          [6, 4.6, 4.6, 9.4]
        ])
          line(
            c,
            [
              [p[0], p[1]],
              [(p[0] + p[2]) / 2 + 0.5, (p[1] + p[3]) / 2],
              [p[2], p[3]]
            ],
            0.7,
            '#c0ced6'
          );
        cut(
          c,
          curve(
            mirrored([
              [0, 3],
              [3.6, 2.2],
              [7.6, 3.8],
              [9.2, 2.6],
              [6.4, 6.4],
              [2.6, 5.9],
              [0, 4.8]
            ])
          ),
          WHITE,
          '#d5e0e5',
          1.5,
          0.6,
          -0.8
        );
      }
      cut(c, round(0, 1.2, 2.9, 2.5), '#f29d82', '#cf7457', 1.6, 1.2, -1);
      c.translate(0, -5);
      c.rotate(near ? 0.13 * ease(0.1, 0.42) : 0);
      c.translate(0, 5);
      cut(
        c,
        c => {
          c.moveTo(-10.4, -4.6);
          c.quadraticCurveTo(-5, -8.6, -1.6, -17);
          c.quadraticCurveTo(0.4, -20.4, 3.2, -17.4);
          c.quadraticCurveTo(5, -8.6, 10.4, -4.6);
          c.quadraticCurveTo(0, -7, -10.4, -4.6);
          c.closePath();
        },
        '#d8403c',
        '#9f2b31'
      );
      if (near)
        for (const p of [
          [-4.4, -8.6, 0.4, -7.6],
          [-1.4, -13.4, 1.4, -12.8]
        ])
          line(
            c,
            [
              [p[0], p[1]],
              [(p[0] + p[2]) / 2, p[3] + 0.4],
              [p[2], p[3]]
            ],
            0.8,
            '#9f2b31'
          );
      shine(c, 2.6, -12.4, 1, 2.6, -0.25, 0.35);
    },
    cattail(c, t) {
      const s = Math.sin(t * 0.9) * 0.6,
        head = (x, y, w, h, r) => {
          c.save();
          c.translate(x + s, y);
          c.rotate(r);
          cut(c, box(-w / 2, -h / 2, w, h, w / 2), '#8f5a34', '#5f3920', 2, 1.6, -1);
          line(
            c,
            [
              [w * 0.2, -h * 0.28],
              [w * 0.2, h * 0.1]
            ],
            1.1,
            'rgba(255,225,180,.55)'
          );
          c.restore();
        };
      cut(
        c,
        curve([
          [-4, 18],
          [-11, 11],
          [-17.6, -1],
          [-8.4, 7],
          [0, 17.2]
        ]),
        '#5aa845',
        '#37803a',
        2,
        1,
        -2
      );
      rod(
        c,
        [
          [-2, 16.8],
          [-5.6, 8],
          [-7 + s, -5.6]
        ],
        1.8,
        '#86b552'
      );
      rod(
        c,
        [
          [1, 16.8],
          [1.4, 6],
          [3.8 + s, -17.6]
        ],
        1.8,
        '#86b552'
      );
      cut(
        c,
        curve([
          [-0.6, 17.6],
          [5, 7],
          [16, -3],
          [12, 8],
          [5, 17.2]
        ]),
        '#5aa845',
        '#37803a',
        2,
        1.6,
        -1.6
      );
      head(2.8, -5.6, 7, 14, 0.1);
      head(-6.4, 2, 5.4, 8.6, -0.1);
      // it was only just holding together as it was
      if (near && feel.much)
        for (let i = 0; i < 11; i++) {
          const k = feel.secs - i * 0.035;
          if (k < 0) continue;
          const x = -1 + Math.sin(i * 2.4) * 4 + k * (6 + (i % 4) * 5),
            y = -10 + i * 1.1 + Math.sin(k * 6 + i) * 1.2 - k * 5;
          line(
            c,
            [
              [x, y],
              [x - 0.5, y + 2.2]
            ],
            0.5,
            '#8a6a48'
          );
          for (const a of [-0.9, -0.3, 0.3, 0.9])
            line(
              c,
              [
                [x, y],
                [x + Math.sin(a) * 2, y - Math.cos(a) * 1.8]
              ],
              0.6,
              '#fbf0d8'
            );
        }
    },
    giraffe(c, t) {
      // the giraffe looks away first
      const skin = '#f4c561',
        dark = '#cf9335',
        spot = '#a9602c',
        shut = Math.sin(t * 0.7) > 0.985,
        away = near ? ease(0.42, 0.6) : 0,
        lid = near && feel.much ? -0.7 * (1 - away) + 1.1 * away : 0,
        body = c => {
          smooth(
            c,
            [
              [-13, 18.6],
              [-10.6, 8],
              [-8.4, -3],
              [-5.6, -9.4],
              [-0.6, -12],
              [5, -10.4],
              [11, -6],
              [16, -3],
              [17.8, 0.6],
              [15, 3.4],
              [10, 3],
              [5, 2.4],
              [3, 5],
              [3.2, 11],
              [5, 18.6]
            ],
            false
          );
          c.closePath();
        };
      for (const p of [
        [-3, -10, -4, -16],
        [1.4, -10.6, 2, -16.6]
      ]) {
        rod(
          c,
          [
            [p[0], p[1]],
            [p[2], p[3]]
          ],
          2,
          skin
        );
        bead(c, p[2], p[3], 1.7, spot);
      }
      cut(
        c,
        curve([
          [-5, -8],
          [-9.4, -13],
          [-16, -13],
          [-13, -7.4],
          [-7, -5]
        ]),
        skin,
        dark
      );
      if (near)
        fill(
          c,
          curve([
            [-7.6, -8],
            [-10, -11.2],
            [-13.6, -11.6],
            [-11.4, -8.2]
          ]),
          '#dc9a72'
        );
      cut(c, body, skin, dark, 0);
      inside(c, body, () => {
        for (const p of [
          [-7.6, -1, 3, 3.6],
          [-1.2, 6, 3, 2.8],
          [-8.6, 8.4, 3.2, 3.6],
          [-1, 13.6, 3.4, 3],
          [-7.8, 17.8, 3.6, 3]
        ])
          fill(
            c,
            curve([
              [p[0] - p[2], p[1] - p[3] * 0.4],
              [p[0] + p[2] * 0.2, p[1] - p[3]],
              [p[0] + p[2], p[1] - p[3] * 0.1],
              [p[0] + p[2] * 0.5, p[1] + p[3]],
              [p[0] - p[2] * 0.7, p[1] + p[3] * 0.7]
            ]),
            spot
          );
        if (near)
          line(
            c,
            [
              [-4.6, -11],
              [-7.6, -4],
              [-9.6, 7],
              [-12.4, 19]
            ],
            2.6,
            '#8f4f24'
          );
      });
      ink(c, body);
      dot(c, 14.6, -0.8, 0.9, INK, 1.1);
      line(
        c,
        [
          [17, 1.8],
          [13.4, 1],
          [10.4, 1.7]
        ],
        1.4,
        INK
      );
      shine(c, 10, -4.8, 2, 0.7, 0.62, 0.55);
      dot(c, 3, -5.2, 3.7, INK, 3.5);
      dot(c, 3, -5.2, 2.6, WHITE, 2.4);
      dot(c, 1.7 + away * 2.7, -4.7, 1.5 - (near && feel.much ? 0.35 * (1 - away) : 0), INK);
      fill(
        c,
        c => {
          c.moveTo(-1, shut ? -3 : -5.7 + lid);
          c.quadraticCurveTo(-0.6, -9, 3, -9.2);
          c.quadraticCurveTo(6.4, -8.6, 7, shut ? -2.7 : -5.3 + lid);
          c.closePath();
        },
        skin
      );
      if (near)
        for (const p of [
          [6, -5.6, 8.4, -7],
          [6.8, -5.2, 9.4, -5.8]
        ])
          line(
            c,
            [
              [p[0], p[1] + lid],
              [p[2], p[3] + lid]
            ],
            0.9,
            INK
          );
      line(
        c,
        shut
          ? [
              [-0.6, -4],
              [3, -2.6],
              [6.6, -3.6]
            ]
          : [
              [-0.8, -5.8 + lid],
              [7, -5.4 + lid]
            ],
        1.5,
        INK
      );
    },
    oak(c, t) {
      // somebody in there is having a difficult morning
      cut(
        c,
        c => {
          c.moveTo(-6, 0);
          c.quadraticCurveTo(-5.6, 13, -10.4, 18.4);
          c.quadraticCurveTo(-2.4, 16.8, 5.6, 18.4);
          c.quadraticCurveTo(1.2, 13, 1.4, 0);
          c.closePath();
        },
        '#9a6a40',
        '#6b4426'
      );
      if (near) {
        for (const p of [
          [-4.4, 3, -5, 8],
          [-5.6, 12, -7.2, 16.6],
          [-0.2, 2.4, 0, 6],
          [1.6, 14.6, 2.6, 16.8]
        ])
          line(
            c,
            [
              [p[0], p[1]],
              [p[2], p[3]]
            ],
            0.8,
            '#6b4426'
          );
        dot(c, -1.9, 10, 3 + 0.6 * W, INK, 3.6 + 0.6 * W);
        dot(c, -1.9, 10, 3, '#3a2414', 3.6);
        squirrel(c, -1.9, 11, ease(0.02, 0.1));
      } else {
        dot(c, -1.9, 10, 2.2, '#3a2414', 2.8);
        if (Math.sin(t * 0.9) < 0.97) for (const d of [-1, 1]) dot(c, -1.9 + d * 0.85, 9.6, 0.6, '#fff6d2');
      }
      puff(
        c,
        [
          [-11, -3, 6.6],
          [6.6, -3.4, 7],
          [-6.6, -10, 6.8],
          [2.8, -10.6, 7],
          [-2.6, -3, 8]
        ],
        '#6db54c',
        '#3d8b41'
      );
      if (near)
        for (const p of [
          [-12, -5.4],
          [-7.4, -12.6],
          [-5, -4.2],
          [2.2, -13],
          [1.4, -6.4],
          [7.6, -6],
          [10, -1.6]
        ]) {
          c.beginPath();
          c.arc(p[0], p[1], 2, Math.PI * 1.05, Math.PI * 1.9);
          c.lineWidth = 1;
          c.strokeStyle = '#97d06a';
          c.stroke();
        }
      rod(
        c,
        [
          [12, 9],
          [12.8, 6.4]
        ],
        1.4,
        '#8a5a36',
        2.2
      );
      cut(
        c,
        curve([
          [7.6, 12],
          [16.4, 12],
          [15.8, 15.2],
          [12, 18.8],
          [8.2, 15.2]
        ]),
        '#e9ab52',
        '#bb7a30',
        1.8,
        1.8,
        -1
      );
      shine(c, 13.8, 14.6, 0.9, 1.4, 0.3, 0.6);
      cut(
        c,
        curve([
          [6, 12],
          [7.6, 9.2],
          [12, 8],
          [16.4, 9.2],
          [18, 12],
          [12, 13.2]
        ]),
        '#8a5a36',
        '#5f3920',
        1.8,
        1.4,
        -0.8
      );
    },
    redwood(c) {
      const all = c => {
          for (let i = 0; i < 6; i++) {
            const y = -18 + i * 3.4,
              w = 2.2 + i * 0.78;
            edges([
              [0, y],
              [w, y + 5.4],
              [0, y + 6.4],
              [-w, y + 5.4]
            ])(c);
          }
        },
        cone = curve([
          [11.8, 9.6],
          [15.2, 12.2],
          [15.4, 15.8],
          [12, 18.4],
          [8.6, 15.8],
          [8.6, 12.2]
        ]);
      cut(
        c,
        c => {
          c.moveTo(-1.7, 2);
          c.quadraticCurveTo(-2.2, 13, -4.8, 18.6);
          c.lineTo(4.8, 18.6);
          c.quadraticCurveTo(2.2, 13, 1.7, 2);
          c.closePath();
        },
        '#cb6b45',
        '#93432c',
        2,
        1.6,
        -0.6
      );
      line(
        c,
        [
          [0.8, 9],
          [1.2, 16]
        ],
        0.9,
        '#93432c'
      );
      ink(c, all, 4);
      fill(c, all, '#2c7048');
      inside(c, all, () => {
        c.translate(1.4, -0.9);
        fill(c, all, '#4c9b57');
        if (near)
          for (let i = 0; i < 6; i++)
            for (const d of [-1, 1])
              line(
                c,
                [
                  [d * 0.6 - 0.8, -13.6 + i * 3.4],
                  [d * (1.4 + i * 0.7) - 0.8, -12.4 + i * 3.4]
                ],
                0.6,
                d > 0 ? '#86c778' : '#2c7048'
              );
      });
      cut(c, cone, '#c98d4f', '#8a5a30', 0, 1.2, -1);
      inside(c, cone, () => {
        for (const k of [-5.6, -2, 1.6, 5.2]) {
          line(
            c,
            [
              [7, 11.4 + k],
              [17, 17 + k]
            ],
            0.9,
            '#6b4226'
          );
          line(
            c,
            [
              [17, 11.4 + k],
              [7, 17 + k]
            ],
            0.9,
            '#6b4226'
          );
        }
      });
      ink(c, cone, 1.8);
    },
    eiffel(c, t) {
      // a keyring
      const metal = '#f0c056',
        dark = '#bf8a30',
        bar = (x, y, w, h) => cut(c, box(x, y, w, h, 1), metal, dark, 1.6, 1, -0.8);
      c.translate(0, -14);
      c.rotate(Math.sin(t * 1.5) * 0.04);
      c.translate(0, 14);
      ink(c, round(0, -14, 3.9), 2.2 + 1.7 / W);
      ink(c, round(0, -14, 3.9), 1.7, '#dbe5e8');
      cut(
        c,
        c => {
          c.moveTo(-1.5, -10);
          c.quadraticCurveTo(-2.6, 7, -13.4, 18.4);
          c.lineTo(-6.4, 18.4);
          c.quadraticCurveTo(-5.4, 12, 0, 12);
          c.quadraticCurveTo(5.4, 12, 6.4, 18.4);
          c.lineTo(13.4, 18.4);
          c.quadraticCurveTo(2.6, 7, 1.5, -10);
          c.closePath();
        },
        metal,
        dark,
        2,
        1,
        -0.6
      );
      for (const d of [-1, 1]) {
        line(
          c,
          [
            [d * 2, 1.6],
            [d * -2.8, 6]
          ],
          0.9,
          dark
        );
        line(
          c,
          [
            [d * 6.6, 11.4],
            [d * 8.6, 16.4]
          ],
          0.9,
          dark
        );
      }
      if (near)
        for (const p of [
          [-2.8, 1.8, 2.8, 6.2],
          [-1.6, -6.6, 1.4, -2],
          [1.6, -6.6, -1.4, -2],
          [-5.4, 10.6, -9.6, 13.2],
          [5.4, 10.6, 9.6, 13.2],
          [-11, 15, -7, 16.8],
          [11, 15, 7, 16.8]
        ])
          line(
            c,
            [
              [p[0], p[1]],
              [p[2], p[3]]
            ],
            0.6,
            dark
          );
      bar(-8.4, 6.8, 16.8, 2.9);
      bar(-4.8, -1.8, 9.6, 2.7);
      bar(-2.8, -10.4, 5.6, 2.6);
      // the restaurant. Nobody in it looks up
      if (near)
        for (let i = 0; i < 6; i++) {
          fill(c, box(-7.3 + i * 2.5, 7.3, 2, 1.9, 0.5), '#fff7cf');
          if (i !== 1 && i !== 4) dot(c, -6.3 + i * 2.5, 8.7, 0.5, '#5f3920', 0.6);
        }
    },
    cloud(c, t) {
      // it has been known to happen
      const wet = [
        [-12, 0.37],
        [-4.6, 0.74]
      ];
      if (near) wet.push([1.6, 0.14]);
      if (near && feel.much) wet.push([-8.4, 0.1], [-1.4, 0.45], [5, 0.8], [11.6, 0.3]);
      for (const [x, o] of wet) {
        const p = ((t + feel.secs * 1.7) * 0.8 + o) % 1,
          k = Math.min(1, (1 - p) * 5),
          y = 5.2 + p * 8;
        cut(
          c,
          c => {
            c.moveTo(x, y - 3.4 * k);
            c.quadraticCurveTo(x + 4.4 * k, y + 2.4 * k, x, y + 2.8 * k);
            c.quadraticCurveTo(x - 4.4 * k, y + 2.4 * k, x, y - 3.4 * k);
            c.closePath();
          },
          '#7cc8ea',
          '#3c8fc0',
          1.6 * k,
          0.9,
          -0.9
        );
      }
      const gone = near ? Math.max(0, feel.secs - 0.3) * (feel.much ? 1 : 0) : 0;
      sprawl(c, 8.8 + gone * 3, 10 + gone * gone * 40, 0.68, 0.4 + Math.sin(t * 3) * 0.1 + gone * 2);
      puff(
        c,
        [
          [-10.4, -4, 6],
          [-3, -10, 7.4],
          [6.6, -6.4, 7.2],
          [11.4, -3, 5.2],
          [0, -3.4, 5.8]
        ],
        WHITE,
        '#b9d0de'
      );
    },
    andes(c, t) {
      const back = edges([
          [2, 18.4],
          [11.8, 2.6],
          [18.6, 18.4]
        ]),
        peak = edges([
          [-18.6, 18.4],
          [-6, -4],
          [1.8, -4],
          [13.6, 18.4]
        ]);
      cut(c, back, '#a3b2c4', '#7c8ca0', 0);
      fill(
        c,
        edges([
          [11.8, 2.6],
          [15.2, 10.6],
          [12.6, 8.6],
          [10.4, 11.4],
          [7.4, 9.6]
        ]),
        WHITE
      );
      ink(c, back);
      fill(c, peak, '#8b9bb0');
      fill(
        c,
        edges([
          [-18.6, 18.4],
          [-6, -4],
          [-2.4, -4],
          [-4.4, 4],
          [-1, 9],
          [-5, 13.6],
          [-2, 18.4]
        ]),
        '#5f7086'
      );
      fill(
        c,
        edges([
          [-6, -4],
          [1.8, -4],
          [6.8, 6],
          [4, 4.2],
          [1.8, 8],
          [-1.6, 3.8],
          [-4.8, 8.2],
          [-7.8, 4.4],
          [-11.6, 6]
        ]),
        WHITE
      );
      fill(
        c,
        edges([
          [-6, -4],
          [-2.4, -4],
          [-3.6, 6.4],
          [-4.8, 8.2],
          [-7.8, 4.4],
          [-11.6, 6]
        ]),
        '#c4d3e2'
      );
      ink(c, peak);
      // she nods
      const nod = near && feel.much && feel.secs > 0.5 && feel.secs < 1.07 ? Math.max(0, Math.sin((feel.secs - 0.5) * 11)) : 0;
      sitter(c, -2.1, -3.2 + (Math.sin(t * 0.8) > 0.97 ? 0.8 : 0) + nod * 1.3, 1.36, '#b39c4c', '#f8eecb', nod > 0.4);
    },
    plane(c, t) {
      const red = '#e4506a',
        rd = '#a93350',
        hull = c =>
          smooth(c, [
            [-17, -3.4],
            [-9, -6],
            [5, -6.6],
            [13, -4.8],
            [17.6, 0.2],
            [13.6, 4.8],
            [3, 6.6],
            [-8, 5.2],
            [-14.6, 1.4]
          ]);
      c.translate(0.6, 0.4 + Math.sin(t * 1.4) * 0.6);
      c.rotate(-0.17);
      cut(
        c,
        edges([
          [-15.6, -2],
          [-17.4, -13],
          [-11.6, -13],
          [-5, -4]
        ]),
        red,
        rd
      );
      cut(
        c,
        edges([
          [1, -5],
          [6, -5],
          [-1, -11.6],
          [-4.4, -11.6]
        ]),
        '#d6e0e5',
        '#9fb0ba',
        1.8,
        1,
        -1
      );
      cut(c, hull, WHITE, '#bccbd4', 0, 0.4, -2.6);
      inside(c, hull, () => {
        c.fillStyle = red;
        c.fillRect(-20, 1.8, 40, 1.8);
        fill(
          c,
          curve([
            [10.6, -3.6],
            [14.4, -4],
            [18, -1],
            [11, -1]
          ]),
          '#25323a'
        );
      });
      ink(c, hull);
      for (const x of [-9.4, -4.4, 0.6, 5.6]) bead(c, x, -1.7, near ? 1.9 : 1.3, '#a9dcf0');
      // 14A
      if (near) {
        const y = 0.4 + (1 - ease(0.03, 0.15)) * 3.4;
        inside(c, round(0.6, -1.7, 1.9), () => {
          dot(c, 0.6, y - 1.9, 1.6, '#6a4326', 1.2);
          dot(c, 0.6, y - 1.2, 1.4, '#f0b98e', 1.3);
          for (const d of [-1, 1]) {
            dot(c, 0.6 + d * 0.62, y - 1.5, 0.58, '#ffffff');
            dot(c, 0.42 + d * 0.62, y - 1.45, 0.28, INK);
          }
          c.fillStyle = '#eef2ee';
          c.fillRect(-2, -4, 5, 4.4 * ease(0.62, 0.82));
          c.fillStyle = '#aebfc8';
          c.fillRect(-2, -4 + 4.4 * ease(0.62, 0.82) - 0.5, 5, 0.5);
        });
        line(
          c,
          [
            [9.3, -4.8],
            [9.4, 1]
          ],
          0.6,
          '#9fb0ba'
        );
      }
      cut(c, box(-0.4, 7, 7.4, 4.6, 2.3), red, rd, 1.8, 1, -1);
      cut(
        c,
        edges([
          [-4, 3.6],
          [5.4, 3.6],
          [-3.8, 14],
          [-8.8, 14]
        ]),
        '#e3ebee',
        '#9fb0ba',
        2,
        1.6,
        -1.4
      );
    },
    jump(c, t) {
      const top = c => {
        c.moveTo(-17.6, -3.4);
        c.bezierCurveTo(-17.6, -23.6, 17.6, -23.6, 17.6, -3.4);
        for (let i = 0; i < 4; i++) c.quadraticCurveTo(13.2 - i * 8.8, -7.4, 8.8 - i * 8.8, -3.4);
        c.closePath();
      };
      c.translate(0, -18);
      c.rotate(Math.sin(t * 1.1) * 0.08);
      c.translate(0, 18);
      for (const x of [-17, -8.8, 0, 8.8, 17])
        line(
          c,
          [
            [x, -3.4],
            [0, 10]
          ],
          1.1,
          INK
        );
      fill(c, top, WHITE);
      inside(c, top, () => {
        for (const d of [-1, 1])
          fill(
            c,
            c => {
              c.moveTo(0, -19);
              c.quadraticCurveTo(d * 18, -20, d * 18, 0);
              c.lineTo(d * 8.8, 0);
              c.quadraticCurveTo(d * 9, -14, 0, -19);
            },
            d > 0 ? '#ff8a3c' : '#ec6d26'
          );
      });
      if (near)
        inside(c, top, () => {
          for (const d of [-1, 1])
            line(
              c,
              [
                [0, -19],
                [d * 4.6, -13],
                [d * 4.7, -4]
              ],
              0.6,
              '#cfd9dd'
            );
        });
      ink(c, top);
      shine(c, 11.4, -12.6, 2.8, 1.1, 0.75, 0.55);
      for (const o of [1.3 * W, 0]) {
        const f = o ? INK : WHITE;
        for (const d of [-1, 1]) {
          line(
            c,
            [
              [d * 0.8, 14],
              [d * 1.4, 17.6]
            ],
            1.4 + o * 2,
            f
          );
          line(
            c,
            [
              [d, 12],
              [d * 3, 8.8]
            ],
            1.2 + o * 2,
            f
          );
        }
        dot(c, 0, 12.8, 2 + o, f, 2.4 + o);
        dot(c, 0, 9, 2.1 + o, o ? INK : '#ffb92e');
      }
    },
    space80(c, t) {
      // the condition of the frog, however, is uncertain
      const hull = c => {
        c.moveTo(-4.2, 9.4);
        c.bezierCurveTo(-6.6, -2, -4.8, -12, 0, -18.4);
        c.bezierCurveTo(4.8, -12, 6.6, -2, 4.2, 9.4);
        c.closePath();
      };
      c.save();
      c.translate(-9.8, 0);
      c.rotate(-0.06);
      cut(
        c,
        curve([
          [-3.6, 9],
          [0, 8],
          [3.6, 9],
          [2.6, 13],
          [0, 18.4 - Math.abs(Math.sin(t * 23)) * 2],
          [-2.6, 13]
        ]),
        '#ffd34a',
        '#ff7a2c',
        2,
        1.4,
        -2
      );
      for (const d of [-1, 1])
        cut(
          c,
          edges([
            [d * 4, 1],
            [d * 8.6, 7.4],
            [d * 8.6, 11],
            [d * 3.4, 9]
          ]),
          '#d8403c',
          '#9f2b31',
          1.8,
          1,
          -1
        );
      cut(c, hull, WHITE, '#bccbd4', 0);
      inside(c, hull, () => {
        c.fillStyle = '#d8403c';
        c.fillRect(-9, -20, 18, 8.6);
        c.fillStyle = '#9f2b31';
        c.fillRect(-9, -20, 7.4, 8.6);
      });
      ink(c, hull);
      bead(c, 0, -4.4, 1.9, '#8fd0ea');
      c.restore();
      sprawl(c, 9.2 + feel.secs * 1.2, 1.4 - feel.secs * 1.6, 0.9, 1.15 + Math.sin(t * 2) * 0.12 + feel.secs * 2.6);
    },
    space(c, t) {
      // a sewn-on badge
      const sky = round(0, 0, 14.6);
      cut(c, round(0, 0, 18.4), '#f6e6c2', '#cdb685');
      if (near) {
        c.setLineDash([1.7, 1.2]);
        ink(c, round(0, 0, 16.5), 0.8, '#a98a4e');
        c.setLineDash([]);
      }
      fill(c, sky, '#131a33');
      inside(c, sky, () => {
        dot(c, -5, 26, 26.4, '#a5e6ff');
        dot(c, -5, 26, 24.4, '#3f97dd');
        dot(c, -8, 29, 24.6, '#2a72bd');
        line(
          c,
          [
            [-10, 6.4],
            [-4, 5.6],
            [1, 7.4]
          ],
          1.8,
          '#e8f8ff'
        );
        line(
          c,
          [
            [3, 11.4],
            [8, 12.4]
          ],
          1.8,
          '#e8f8ff'
        );
      });
      ink(c, sky, 1.8);
      if (near) for (let i = 0; i < 9; i++) dot(c, Math.sin(i * 2.7) * 11, -5 - Math.cos(i * 1.9) * 7, 0.35 + (i % 3) * 0.12, '#cfe0f0');
      fill(c, glint(4.4, -6.4, 5.8 + Math.sin(t * 2.4 + feel.secs * 9) * 0.6 + feel.much), '#fffbe2');
    },
    station(c, t) {
      c.rotate(-0.3);
      c.scale(0.85, 0.85);
      rod(
        c,
        [
          [-15, 0],
          [15, 0]
        ],
        2.4,
        STEEL
      );
      for (const x of [-14.6, 14.6])
        for (const d of [-1, 1]) {
          cut(c, box(x - 4.4, d > 0 ? 2.4 : -14.8, 8.8, 12.4, 0.8), '#f6ae42', '#c9741d', 2.2, 1.4, -1.2);
          for (const y of [4.1, 8.2])
            line(
              c,
              [
                [x - 3.2, d * (2.4 + y)],
                [x + 3.2, d * (2.4 + y)]
              ],
              0.9,
              '#9a5514'
            );
          line(
            c,
            [
              [x, d * 3.6],
              [x, d * 13.6]
            ],
            0.9,
            '#9a5514'
          );
        }
      bead(c, 0, -12.6, 1.5, Math.sin(t * 3) > 0.6 ? '#ffb3bf' : '#e4506a');
      cut(c, box(-3.8, -11, 7.6, 21.6, 3.4), WHITE, '#bccbd4', 2.2, 1.8, -1.4);
      cut(c, box(-7, -3.8, 14, 7.4, 2), '#e9f1f3', '#aebfc8', 2.2, 1.4, -1.4);
      // somebody with a clipboard
      if (near) {
        const up = ease(0.05, 0.2);
        bead(c, 0, -0.1, 2.7, '#27506b');
        inside(c, round(0, -0.1, 2.7), () => {
          c.rotate(0.3);
          dot(c, 0, 0.6 + (1 - up) * 4, 2.1, '#ffffff');
          dot(c, 0, 0.6 + (1 - up) * 4, 1.6, '#f0b98e');
          for (const d of [-1, 1]) dot(c, d * 0.62 - 0.25, 0.4 + (1 - up) * 4, 0.34, INK, 0.42);
        });
        for (const y of [-8.6, 8])
          line(
            c,
            [
              [-2.6, y],
              [2.6, y]
            ],
            0.6,
            '#9fb0ba'
          );
      }
    },
    moonwide(c) {
      // you have been measuring; you did not mean to
      c.scale(0.97, 0.97);
      cut(c, round(-3, 0, 14), '#f7efcf', '#d6c998');
      for (const p of [
        [-8, -8, 2.3],
        [1.6, -9.6, 1.6],
        [-7, 9.4, 1.7],
        [2, 9, 2.4]
      ])
        dot(c, p[0], p[1], p[2], '#d6c998');
      if (near && feel.much)
        for (const x of [-7.6, 0.8]) {
          const k = ease(0.08, 0.2);
          dot(c, x, -7.6, 2.6 + 0.7 * W, INK, (2.6 + 0.7 * W) * k);
          dot(c, x, -7.6, 2.6, '#fffef6', 2.6 * k);
          dot(c, x - 0.9 * ease(0.3, 0.42) + 0.2, -7.2, 1.25, INK, 1.25 * k);
        }
      c.rotate(-0.14);
      cut(c, box(-17.4, -3.4, 28, 6.8, 0.8), '#ffd34a', '#e8a92a', 1.8, 0.6, -1.6);
      for (let i = 0; i < 8; i++)
        line(
          c,
          [
            [-14.4 + i * 3.1, -2.6],
            [-14.4 + i * 3.1, i % 2 ? -0.6 : 1.1]
          ],
          1.1,
          INK
        );
      rod(
        c,
        [
          [-17.6, -3],
          [-17.6, 5.2]
        ],
        1.5,
        STEEL,
        2.2
      );
      cut(c, box(8, -6, 11, 12.6, 3), '#d8403c', '#9f2b31');
      bead(c, 13.5, 0.3, 2.2, STEEL);
      if (near)
        for (let i = 0; i < 18; i++)
          line(
            c,
            [
              [-15.6 + i * 1.32, -2.7],
              [-15.6 + i * 1.32, -1.8]
            ],
            0.45,
            INK
          );
    },
    earth(c, t) {
      // a ball of mirrors, with the Earth in the ones that face it
      const R = 16,
        ball = round(0, 1.6, R),
        at = (u, v) => [Math.sin(Math.max(-1.57, Math.min(1.57, v))) * Math.cos(u) * R, 1.6 + Math.sin(u) * R],
        r = seeded(4),
        sky = ['#e9f3f6', '#c4d6df', '#ffffff', '#b2c8d4', '#d9e8f2'],
        sea = ['#4fa8e0', '#4fa8e0', '#6db54c', '#3a86c4'];
      fill(c, ball, '#5f7587');
      inside(c, ball, () => {
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 7; j++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 6 + 0.06,
              b = a + Math.PI / 6 - 0.11,
              m = -Math.PI / 2 - 0.2 + (j * Math.PI) / 6 + (i % 2) * 0.2,
              n = m + Math.PI / 6 - 0.09,
              k = r();
            fill(c, edges([at(a, m), at(a, n), at(b, n), at(b, m)]), i > 2 && j < i - 0.5 ? sea[Math.floor(k * 4)] : sky[Math.floor(k * 5)]);
          }
      });
      ink(c, ball);
      if (near && feel.much)
        for (const p of [
          [-8.6, 5, 5, 0.1],
          [4.6, 9.4, 4, 0.25],
          [-3.4, -6.6, 4.4, 0.4]
        ])
          fill(c, glint(p[0], p[1], 0.1 + p[2] * Math.max(0, Math.sin((feel.secs - p[3]) * 5))), '#ffffff');
      const s = glint(9.4, -9, 8 + Math.sin(t * 2) * 0.8);
      ink(c, s, 3.6);
      fill(c, s, '#ffffff');
    },
    geo(c) {
      c.rotate(0.52);
      rod(
        c,
        [
          [0, -16],
          [0, 16]
        ],
        2,
        STEEL
      );
      for (const d of [-1, 1]) {
        cut(c, box(-5.2, d > 0 ? 7.6 : -18.8, 10.4, 11.2, 0.8), '#5490d8', '#2f5b9c', 2, 1.4, -1.2);
        line(
          c,
          [
            [-4.2, d * 13.2],
            [4.2, d * 13.2]
          ],
          0.9,
          '#1e3d6e'
        );
        line(
          c,
          [
            [0, d * 8.6],
            [0, d * 17.8]
          ],
          0.9,
          '#1e3d6e'
        );
      }
      cut(c, box(-5, -6.6, 10, 13.2, 1.6), '#ffce5a', '#d88f12');
      for (const d of [-1, 1]) {
        c.save();
        if (near && d < 0) {
          c.translate(-6, 0);
          c.rotate(-0.85 * ease(0.02, 0.16) + 0.2 * ease(0.16, 0.3));
          c.translate(6, 0);
        }
        cut(c, round(d * 11, 0, 4.2, 8), WHITE, '#bccbd4', 2, 1.4, -1);
        if (near) ink(c, round(d * 11, 0, 2.2, 4.4), 0.5, '#bccbd4');
        line(
          c,
          [
            [d * 11, 0],
            [d * 15.6, 0]
          ],
          1.5,
          INK
        );
        bead(c, d * 16, 0, 1.4, '#e4506a');
        c.restore();
      }
      if (near)
        for (const y of [-3.4, 0, 3.4])
          line(
            c,
            [
              [-3.6, y],
              [3.6, y]
            ],
            0.6,
            '#d88f12'
          );
    },
    round(c) {
      // the back of your own head, the long way round
      const Y = 6.4,
        globe = round(0, Y, 8.6),
        loop = [];
      for (let i = 0; i <= 16; i++) {
        const a = -1.08 + (i * (Math.PI + 2.3)) / 16;
        loop.push([Math.cos(a) * 12.8, 2 + Math.sin(a) * 15]);
      }
      cut(c, globe, '#4fa8e0', '#2f74ad', 0);
      inside(c, globe, () => {
        for (const p of [
          [
            [-7, -8],
            [0, -8],
            [-1, -3],
            [-4, 0.6],
            [-8, -3]
          ],
          [
            [2.6, -3],
            [7.6, -5],
            [10, 2],
            [5, 6.6],
            [2.4, 2.6]
          ],
          [
            [-6, 4],
            [-3, 4.4],
            [-3, 8],
            [-6, 8]
          ]
        ])
          fill(c, curve(p.map(q => [q[0], q[1] + Y])), '#6db54c');
      });
      ink(c, globe);
      sideways(c, 0, -2.4, 1.18, YOU);
      rod(c, loop, 2.3, TONGUE);
    },
    half(c) {
      rod(
        c,
        [
          [0, 14],
          [0, -17]
        ],
        3,
        '#8a5a36'
      );
      cut(
        c,
        edges([
          [-11, 14.6],
          [-5, 12],
          [5, 12.4],
          [11.6, 15],
          [8.6, 18.6],
          [-7.6, 18.6]
        ]),
        '#a4aca8',
        '#6b7672',
        2,
        1.4,
        -1.6
      );
      // now they both say the same thing
      c.save();
      if (near) c.scale(Math.cos(Math.PI * ease(0.04, 0.4)) || 0.01, 1);
      cut(
        c,
        edges([
          [-9.6, -15],
          [10, -15],
          [17.6, -10.2],
          [10, -5.4],
          [-9.6, -5.4]
        ]),
        '#f3c680',
        '#c98f45',
        2,
        1.6,
        -1.6
      );
      if (near)
        for (const y of [-12.4, -8])
          line(
            c,
            [
              [-7.6, y],
              [-1, y + 0.5]
            ],
            0.6,
            '#c98f45'
          );
      bead(c, 5.6, -10.2, 2.3, '#fff6d2');
      dot(c, 5, -9.6, 0.8, '#cdbd8a');
      c.restore();
      cut(
        c,
        edges([
          [9.6, -2.4],
          [-10, -2.4],
          [-17.6, 2.4],
          [-10, 7.2],
          [9.6, 7.2]
        ]),
        '#f3c680',
        '#c98f45',
        2,
        1.6,
        -1.6
      );
      bead(c, -5.6, 2.4, 2.3, '#4fa8e0');
      dot(c, -5, 1.6, 1.1, '#6db54c');
    },
    moon(c) {
      // the same toad as in the sky; see moonSprite in backdrop.js
      const disc = round(0, 0, 18.4),
        k = 0.21,
        sea = '#c3b483';
      cut(c, disc, '#f9f1d2', '#d9cc9f', 0);
      inside(c, disc, () => {
        fill(
          c,
          curve(
            [
              [-52, 22],
              [-56, -4],
              [-40, -24],
              [-30, -40],
              [-16, -34],
              [2, -36],
              [14, -46],
              [26, -36],
              [36, -18],
              [52, 0],
              [50, 26],
              [30, 42],
              [0, 46],
              [-32, 40]
            ].map(p => [p[0] * k, p[1] * k])
          ),
          sea
        );
        for (const p of [
          [-58, 40, 17, 9, 0.5],
          [58, 38, 16, 9, -0.5],
          [-30, 58, 12, 7, 0],
          [26, 60, 13, 7, 0.1]
        ])
          dot(c, p[0] * k, p[1] * k, p[2] * k, sea, p[3] * k, p[4]);
        dot(c, -5.6, -5.4, 1.7, '#fffbe6');
        dot(c, 3, -6.2, 1.7, '#fffbe6');
        line(
          c,
          [
            [-6.6, 0.8],
            [-3.6, 2.4],
            [-0.2, 2.8],
            [3.2, 2],
            [6, 0.2]
          ],
          1.2,
          '#efe4bd'
        );
        dot(c, 10, -11, 1.8, '#e2d6ab');
        dot(c, -11.4, -9, 1.2, '#e2d6ab');
      });
      ink(c, disc);
    },

    /* ---------- after the Moon ---------- */
    sun(c, t) {
      const rays = c => {
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8 + t * 0.1,
            p = (r, b) => [Math.sin(a + b) * r, -Math.cos(a + b) * r];
          edges([p(10.6, -0.385), p(18.2, 0), p(10.6, 0.385)])(c);
        }
      };
      ink(c, rays, 3.4);
      fill(c, rays, '#ff9d2e');
      cut(c, round(0, 0, 11), '#ffd34a', '#f7a928', 1.8);
      shine(c, 5, -6.4, 2.4, 1.3, 0.7, 0.6);
      const woke = near ? ease(0.05, 0.12) : 0;
      for (const d of [-1, 1]) {
        if (woke && d < 0) {
          // one eye will do
          dot(c, -4.4, -1.4, 2.5 + 0.7 * W, INK, (2.5 + 0.7 * W) * woke);
          dot(c, -4.4, -1.4, 2.5, '#ffffff', 2.5 * woke);
          dot(c, -5.2, -1, 1.2, INK, 1.2 * woke);
          inside(c, round(-4.4, -1.4, 2.6), () => {
            c.fillStyle = '#f7a928';
            c.fillRect(-8, -5, 7, 2.2 + 1.5 * ease(0.2, 0.3));
            c.fillStyle = INK;
            c.fillRect(-8, -3.2 + 1.5 * ease(0.2, 0.3), 7, 0.8);
          });
        } else arc(c, d * 4.4, -1.8, 2.2, 0.3, Math.PI - 0.3, 1.5);
        dot(c, d * 6.8, 2.8, 1.7, 'rgba(240,110,60,.45)', 1.1);
      }
      if (woke)
        line(
          c,
          [
            [-2, 4.6],
            [2, 4.2]
          ],
          1.5,
          INK
        );
      else arc(c, 0, 2.6, 2.6, 0.5, Math.PI - 0.5, 1.5);
    },
    pluto(c) {
      const disc = round(0, 0, 15.6);
      cut(c, disc, '#dcb48e', '#ab7f5f', 0);
      inside(c, disc, () => {
        fill(
          c,
          curve([
            [-18, -1],
            [-11, -1],
            [-5, 2],
            [-6, 6],
            [-12, 7],
            [-18, 6]
          ]),
          '#7d4f3c'
        );
        dot(c, 7, -10, 1.8, '#c79a74');
        dot(c, -6, -9, 2.4, '#c79a74');
        c.translate(3, 3);
        c.rotate(-0.24);
        if (near) {
          const k = 1 + 0.14 * feel.much * Math.max(0, Math.sin(feel.secs * 13)) * Math.exp(-feel.secs * 1.2);
          c.scale(k, k);
        }
        fill(
          c,
          c => {
            c.moveTo(0, 9.4);
            c.bezierCurveTo(-12, 2, -9, -7.4, -4, -7);
            c.bezierCurveTo(-1.6, -7, -0.4, -5.4, 0, -4);
            c.bezierCurveTo(0.4, -5.4, 2, -7, 4.4, -7);
            c.bezierCurveTo(9.4, -7, 11.6, 2, 0, 9.4);
            c.closePath();
          },
          '#fff4e0'
        );
      });
      ink(c, disc);
    },
    ly(c, t) {
      // a beam with the distance marked on it
      const beam = c => {
        c.moveTo(-5, -5);
        c.lineTo(18.2, -8);
        c.quadraticCurveTo(20.6, 0, 18.2, 8);
        c.lineTo(-5, 5);
        c.closePath();
      };
      c.rotate(-0.785);
      fill(c, beam, '#fff0a0');
      inside(c, beam, () => {
        fill(
          c,
          edges([
            [-5, -1.6],
            [24, -3.4],
            [24, -12],
            [-5, -9]
          ]),
          '#fffbd8'
        );
        if (t) {
          c.fillStyle = 'rgba(255,255,255,.7)';
          c.fillRect(-12 + ((t * 0.7) % 1) * 36, -10, 4, 20);
        }
        for (let i = 0; i < 8; i++) {
          const x = -1.6 + i * 2.7,
            y = 5.4 + x * 0.14;
          line(
            c,
            [
              [x, y],
              [x, y - (i % 2 ? 2.4 : 4.2)]
            ],
            1.2,
            INK
          );
        }
      });
      ink(c, beam, 1.7);
      cut(c, box(-23.6, -3.6, 13.6, 7.2, 1.8), '#d8403c', '#9f2b31');
      dot(c, -16.4, -0.6, 1.3, '#ffb92e');
      cut(
        c,
        edges([
          [-11.4, -3.6],
          [-5, -6.4],
          [-5, 6.4],
          [-11.4, 3.6]
        ]),
        '#c9d6db',
        '#8699a2'
      );
    },
    proxima(c, t) {
      // a red dwarf
      const p = Array.from({ length: 11 }, (_, i) => {
          const a = (i * TAU) / 10,
            r = i % 2 ? 8.8 : 16.4;
          return [Math.sin(a) * r, 1 - Math.cos(a) * r];
        }),
        mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const star = c => {
        c.moveTo(...mid(p[0], p[9]));
        for (let i = 0; i < 10; i++) {
          const m = mid(p[i], p[i + 1]);
          c.arcTo(p[i][0], p[i][1], m[0], m[1], i % 2 ? 1.6 : 3);
          c.lineTo(m[0], m[1]);
        }
        c.closePath();
      };
      c.rotate(0.1 + Math.sin(t * 1.1) * 0.08);
      cut(c, star, '#ee5b43', '#b8332f', 2, 1.8, -1.8);
      const cross = near ? ease(0.05, 0.2) : 0;
      for (const d of [-1, 1]) {
        unmoved(c, d * 3.4, 0.4, 1.5);
        if (cross)
          line(
            c,
            [
              [d * 5.6, -2.6],
              [d * 1.8, -2.6 + cross * 1.7]
            ],
            1.2,
            INK
          );
      }
      line(
        c,
        [
          [-1.8, 4.4 + cross * 0.8],
          [0, 4.4 - cross * 0.4],
          [1.8, 4.4 + cross * 0.8]
        ],
        1.3,
        INK
      );
      shine(c, 2, -8.6, 1, 2.1, -0.12, 0.5);
    },
    galaxy(c, t) {
      const disc = round(0, 0, 13),
        arms = arm(3.9, 13.8, 1, t * 0.15 + feel.secs * 0.6);
      ink(c, disc, 4);
      ink(c, arms, 4);
      fill(c, disc, '#3a2f6b');
      fill(c, arms, '#8f7fe0');
      fill(c, arm(1.6, 13.8, 0.92, t * 0.15 + feel.secs * 0.6), '#e2dbff');
      if (near)
        for (let i = 0; i < 22; i++) dot(c, Math.sin(i * 2.4) * (4 + i * 0.4), Math.cos(i * 2.4) * (4 + i * 0.4), 0.3 + (i % 3) * 0.14, '#fffbe6');
      dot(c, 0, 0, 4.6, '#ffe6a0');
      dot(c, 1, -1, 2.4, '#fff6d6');
    },
    andromeda(c, t) {
      const lay = path => c => {
          c.save();
          c.rotate(-0.5);
          c.scale(1, 0.44);
          path(c);
          c.restore();
        },
        disc = lay(round(0, 0, 18.6));
      cut(c, disc, '#2f68a8', '#1f4273', 0);
      inside(c, disc, () => {
        fill(c, lay(arm(4.4, 12, 1, t * 0.15 + feel.secs * 0.6, 3.7, 5)), '#4f9fd6');
        fill(c, lay(arm(1.9, 12, 0.9, t * 0.15 + feel.secs * 0.6, 3.7, 5)), '#d2f0ff');
        if (near)
          for (let i = 0; i < 22; i++)
            fill(c, lay(round(Math.sin(i * 2.4) * (6 + i * 0.5), Math.cos(i * 2.4) * (6 + i * 0.5), 0.35 + (i % 3) * 0.16)), '#fffbe6');
      });
      ink(c, disc);
      dot(c, 0, -0.3, 5.6, '#ffb9cc', 4.2, -0.5);
      dot(c, 0.8, -1, 3, '#ffe3ea', 2.2, -0.5);
    },
    edge(c, t) {
      // there is a fly on it
      const all = round(-2, 3, 15.4);
      cut(c, all, '#4a4488', '#37306e', 0);
      for (let i = 0; i < 18; i++) {
        const a = (i * TAU) / 18 + t * 0.06;
        dot(c, -2 + Math.cos(a) * 12.9, 3 + Math.sin(a) * 12.9, 1.05, WHITE);
      }
      ink(c, all);
      arc(c, -2, 3, 9.8, 2.1, 2.8, 1.5, 'rgba(255,255,255,.35)');
      for (const p of [
        [-7, -1, 2.6],
        [2.6, 7.4, 2],
        [-2.4, 5, 1.3]
      ])
        fill(c, glint(p[0], p[1], p[2]), '#d9d0ff');
      if (!near) return TE.flies.drawFly(c, 'fly', 8.4, -8.2, 19.4, t, 0.6, t ? undefined : 0.3);
      c.translate(8.4, -8.2);
      c.rotate(0.6);
      c.scale(0.485, 0.485);
      TE.flies.FLIES.fly(c, 0.3, t);
    },
    /* ---------- from planet to planet (X.FAR) ---------- */
    webb(c) {
      for (const [y, col] of [[13.4, '#8d86a8'], [10.4, '#d3cde0']])
        cut(c, edges([[-19, y], [-6, y - 5], [8, y - 5], [19, y], [6, y + 5], [-8, y + 5]]), col, 0);
      const hex = (x, y) => edges(Array.from({ length: 6 }, (_, i) => [x + 5 * Math.sin((i * TAU) / 6), y + 5 * Math.cos((i * TAU) / 6)]));
      for (const [i, p] of [[-4.6, -14], [4.6, -14], [-9.2, -6.2], [0, -6.2], [9.2, -6.2], [-4.6, 1.6], [4.6, 1.6]].entries())
        cut(c, hex(p[0], p[1] + (i === 5 ? ease(0, 0.2) * 2.4 : 0)), GOLD, '#c8861f', 1.7, 1, -1);
    },
    eros(c) {
      const all = curve([[-18, 2], [-15, -8], [-4, -8], [8, -11], [18, -5], [17, 5], [6, 9], [-6, 11], [-16, 9]]);
      cut(c, all, '#b98a5c', '#8a6040');
      const heart = (x, y, k) =>
        fill(c, curve([[x, y + 5 * k], [x - 5 * k, y - k], [x - 2.6 * k, y - 4.6 * k], [x, y - 2.4 * k], [x + 2.6 * k, y - 4.6 * k], [x + 5 * k, y - k]]), '#5e3c2a');
      heart(7.6, -1, 1);
      if (near) heart(-8, 0.6, 0.9 * ease(0, 0.16) + 0.001);
      for (const p of [[-1, 5.6, 1.4], [13.6, 1.4, 1.2], [-3, -4, 1.1]]) dot(c, ...p, '#8a6040');
    },
    redcar(c) {
      bead(c, 2, -8.4, 4.8, WHITE);
      cut(c, box(-2.4, -4.6, 9, 10, 3), WHITE, '#c5d0d4');
      fill(c, box(-3, -11, 5.4, 4.6, 2), INK);
      rod(c, [[-6, 1], [-11, -6]], 1, STEEL, 1.6);
      cut(c, curve([[-19, 6], [-17, 0.6], [-8, -0.4], [0, 2.6], [9, 0], [17, -0.4], [19, 5], [17, 9.6], [-17, 9.6]]), '#dc4534', '#a22a24');
      dot(c, -16.6, 3.2, 1.8, near && feel.much ? GOLD : '#fff0c0');
      for (const x of [-11, 11.6]) {
        dot(c, x, 9.6, 5, INK);
        dot(c, x, 9.6, 2.5, STEEL);
      }
    },
    otter(c) {
      const r = seeded(8),
        T = ['#9a968a', '#b4a892', '#808386', '#a08f7a'];
      [[-2, 6, 5], [6, 6, 5], [-8, 3, 4.6], [12, 3.6, 4.2], [2, 1, 5], [8, 0, 3.6], [16.6, 0, 2.8], [-4, -1, 3.6], [-12, -4, 6.4]].forEach((p, i) =>
        cut(c, round(p[0], p[1], p[2], p[2] * 0.84, r() * 2), T[i % 4], 0, 1.7)
      );
      dot(c, -12.6, -2.8, 3.4, '#d5cbb2', 2.5);
      for (const p of [[-12.6, -4.6, 1.5], [-15.6, -6.2, 0.9], [-9.6, -6.6, 0.9]]) dot(c, ...p, INK);
      cut(c, round(1, -5.6 - 4 * ease(0, 0.3), 2.8, 2.1), '#ddd5bd', 0, 1.6);
    },
    parasol(c) {
      rod(c, [[-4, 6], [7, -7]], 1.6, STEEL);
      for (const [x, y] of [[-14, 5], [2, 15]]) cut(c, edges([[x - 4, y - 3.6], [x + 5, y], [x + 4, y + 3.8], [x - 5, y]]), '#4f86b4', 0, 1.7);
      cut(c, edges([[-10, 6], [-4, 2], [2, 7], [0, 14], [-6, 17], [-11, 13]]), WHITE, '#bccbd4');
      c.translate(7.4, -7.4);
      c.rotate(0.72);
      const all = round(0, 0, 16.6, 7);
      fill(c, all, '#fff0cf');
      inside(c, all, () => {
        for (let i = 0; i < 4; i++) {
          const a = i * 1.571 + 0.3 + feel.much * ease(0, 0.5) * 0.8;
          fill(c, edges([[0, -1], [Math.cos(a) * 24, Math.sin(a) * 12], [Math.cos(a + 0.785) * 24, Math.sin(a + 0.785) * 12]]), '#e07a3c');
        }
      });
      ink(c, all);
    },
    vesta(c) {
      const b = ease(0, 0.25) * 6;
      cut(c, curve([[-11, 7], [-5, -4], [-1 + b * 0.3, -17 + b * 0.3], [2 + b, -17 + b * 0.4], [6, -4], [12, 7]]), '#b7b4aa', '#83827c');
      const all = curve([[-18, 8], [-15, 1], [-7, 1.6], [3, 3], [11, 0.6], [18, 6], [15, 15], [3, 19], [-11, 17]]);
      cut(c, all, '#9c9c97', '#6c6e6c');
      for (const p of [[11, 6, 2.4], [-10, 8, 2.8], [2, 13, 2]]) dot(c, ...p, '#6c6e6c');
    },
    ceres(c) {
      const all = round(0, 0, 17);
      cut(c, all, '#9aa0a4', '#6c7379');
      for (const [x, d] of [[-6, -1], [7, 1]]) {
        dot(c, x, -2.4, 4.8, '#fffdf4', 3.6);
        dot(c, x + (near && feel.much ? -2 : 2), -1.4, 1.5, INK);
        fill(c, box(x - 5.4, -7, 10.8, 4, 1), '#848b90');
        line(c, [[x - 5, -3 - d * 0.3], [x + 5, -3 + d * 0.3]], 1.2, INK);
      }
      line(c, [[-3, 8.6], [1, 7.6], [5, 8.6]], 1.4, INK);
    },
    teapot(c, t) {
      const up = 3 * ease(0, 0.12);
      line(c, [[-16, -6], [-18.4, -10], [-15, -13], [-17, -18 - Math.sin(t * 2)]], 1.8, 'rgba(255,255,255,.6)');
      c.lineWidth = 3;
      ink(c, round(13, 3, 5.4, 6), 4.6);
      ink(c, round(13, 3, 5.4, 6), 2.4, WHITE);
      cut(c, curve([[-7, 9], [-14, 3], [-17.6, -5], [-14, -5.6], [-10, 0], [-6, 1]]), WHITE, '#c3d2d8');
      const all = curve([[-10, 6], [-7, -4], [0, -6.4], [8, -4], [11, 5], [7, 14], [0, 16.6], [-7, 14]]);
      cut(c, all, WHITE, '#c3d2d8');
      inside(c, all, () => fill(c, edges([[-8, 11], [-3, 4], [0, 7], [4, 2], [9, 11]]), '#4f86c6'));
      cut(c, curve([[-6, -4 - up], [-4, -8.6 - up], [0, -10 - up], [4, -8.6 - up], [6.6, -4 - up]]), WHITE, '#c3d2d8');
      bead(c, 0.2, -11.6 - up, 1.4, '#4f86c6');
    },
    hour(c) {
      rod(c, [[9, -11], [13, -18]], 0.9, STEEL, 1.6);
      cut(c, box(-18, -12, 36, 28, 7), '#b98148', '#85562c');
      for (const x of [-13.4, -9.6, -5.8]) fill(c, box(x, -6, 2, 16, 1), '#6b4526');
      bead(c, 7, -1, 7.6, WHITE);
      const h = (a, l, w) => line(c, [[7, -1], [7 + Math.sin(a) * l, -1 - Math.cos(a) * l]], w, INK);
      h(3.67 + 0.52 * ease(0, 0.3), 4, 1.6);
      h(0, 6, 1.1);
      for (const x of [3, 11]) dot(c, x, 11, 1.7, INK);
    },
    chiron(c) {
      c.save();
      c.translate(8, 2);
      c.rotate(near ? -0.6 * Math.sin(feel.secs * 16) * Math.exp(-feel.secs * 2) * feel.much : 0);
      cut(c, edges([[0, -6], [10, -8], [6, -2.4], [11.4, 0], [6, 2.6], [9, 8], [0, 6]]), '#c9e2e6', '#8fb8c4', 1.8, 1, -1);
      c.restore();
      const all = round(-3.4, 0.6, 14.4, 13.6);
      cut(c, all, '#94796a', '#695446');
      inside(c, all, () => fill(c, edges([[2, -16], [-2, -9], [2, -3], [-3, 3], [1, 9], [-2, 17], [20, 17], [20, -16]]), '#cfe6ea'));
      ink(c, all);
      for (const p of [[-11, -3, 2.4], [-8, 6.4, 1.8]]) dot(c, ...p, '#695446');
    },
    ringlet(c) {
      const k = 0.26 - 0.36 * ease(0, 0.3),
        ring = (a, b) => {
          c.save();
          c.rotate(-k);
          for (const [w, col] of [[3.8, INK], [1.9, '#f0e2bd']]) {
            c.beginPath();
            c.ellipse(0, 1, 18, 5.4, 0, a, b);
            c.lineWidth = w;
            c.strokeStyle = col;
            c.stroke();
          }
          c.restore();
        };
      ring(Math.PI, TAU);
      cut(c, curve([[-10, 2], [-8, -10], [0, -14.4], [8, -10], [10.6, 1], [5, 11], [-3, 12.6]]), '#ac9688', '#7d6b60');
      for (const x of [-4, 4]) line(c, [[x - 2, -5.4], [x, -4.6 - 1.6 * ease(0, 0.1)], [x + 2, -5.4]], 1.3, INK);
      line(c, [[-2.4, -0.6], [2.8, -1]], 1.2, INK);
      ring(0, Math.PI);
    },
    snowball(c) {
      cut(c, round(0, 0, 17.6), '#f4faf8', '#b3ced6');
      for (const [x, y] of [[-7, -7], [7, 9], [-9, 5]]) dot(c, x, y, 2.6, '#c9dde2', 1, -0.4);
      c.rotate(0.14 + 0.34 * ease(0, 0.2));
      cut(c, edges([[0, -3.6], [16, 0], [0, 3.4], [-1.4, 0]]), '#f08a34', '#bd5f1c');
    },
    bench(c) {
      rod(c, [[15, 18], [15, -11]], 1.6, '#4c6670');
      cut(c, edges([[11.6, -17], [18.4, -17], [17, -10], [13, -10]]), '#ffe27a', 0, 1.8);
      for (const x of [-14, 6]) rod(c, [[x, -4], [x, 18]], 1.6, '#4c6670');
      for (const y of [-4, 1.4]) cut(c, box(-18.6, y, 28.6, 4, 1), '#6aa56c', '#437a4d', 1.8, 1, -1);
      cut(c, box(-19, 8, 31, 3.6, 1), '#86bd80', '#437a4d', 1.8, 1, -1);
      c.translate(-4.4, -3);
      c.rotate(-0.08 + 0.6 * ease(0, 0.2));
      cut(c, edges([[-5.6, -0.6], [5.6, -0.6], [5.6, 7.4], [-5.6, 7.4]]), WHITE, 0, 1.6);
      for (const y of [2.2, 4.8]) line(c, [[-3.4, y], [3.4, y]], 1, INK);
    },
    halley(c) {
      cut(c, edges([[-14, -4], [3, -12], [19, -18], [10, -8], [17, -7], [6, -1], [14, 1], [-4, 8]]), '#a9d3e0', '#6fa3b8');
      cut(c, round(-9.4, 3, 9), '#f1f8f6', '#b3ced6');
      for (const x of [-13, -6.4]) {
        dot(c, x + (near && feel.much ? 0.9 : -0.6), 2, 1.1, INK);
        line(c, [[x - 2.2, 0.8], [x + 2.2, 0.8]], 1.2, INK);
      }
      line(c, [[-12, 7.4], [-7.4, 7.4]], 1.2, INK);
      ink(c, box(3, 5, 5.4, 5, 1.6), 1.8);
      cut(c, box(-2.4, 7.6, 16, 11, 1.6), '#b06a3c', '#7c4526');
      for (const x of [1, 8.6]) fill(c, box(x, 8.4, 1.8, 9.4, 0), '#7c4526');
    }
  };

  // Two arms of a spiral, w thick, reaching R beyond the middle; to = how much of them to draw, turn = how far
  // they have gone round. The arms trail behind, as they do up there.
  function arm(w, R, to, turn, wind = 4, start = 4) {
    return c => {
      for (const s of [-0.5, Math.PI - 0.5]) {
        const out = [],
          back = [];
        for (let i = 0; i <= 9; i++) {
          const k = (i / 9) * to,
            a = s + turn - k * wind,
            r = start + R * k,
            h = i === 9 ? 0 : w * (1 - k) ** 0.6;
          out.push([Math.cos(a) * (r + h), Math.sin(a) * (r + h)]);
          if (h) back.unshift([Math.cos(a) * (r - h), Math.sin(a) * (r - h)]);
        }
        smooth(c, out.concat(back));
      }
    };
  }

  /* ---------- painting once, stamping often ---------- */
  // At t = 0 nothing moves, so a souvenir is painted once for each size it is wanted at and stamped on whole pixels after
  // that. It costs the pond next to nothing, and a stamp can be faded with globalAlpha without its insides showing.
  const stamps = TE.lost.keep(new Map());
  function stamp(id, px) {
    const key = id + '@' + px;
    let cv = stamps.get(key);
    if (!cv) {
      if (stamps.size > 240) stamps.clear();
      cv = document.createElement('canvas');
      cv.width = cv.height = Math.ceil(px * 0.54) * 2;
      const c = cv.getContext('2d');
      c.translate(cv.width / 2, cv.height / 2);
      c.scale(px / 40, px / 40);
      MARKS[id](c, 0);
      stamps.set(key, cv);
    }
    return cv;
  }
  // (x,y) is the middle, size is how wide its 40 units come out, t is seconds; leave t out for one that keeps still.
  // look: { much, secs } if somebody has gone up close to it, and what it feels about that so far.
  function drawMark(c, id, x, y, size, t = 0, look) {
    if (!MARKS[id]) return;
    if (look) {
      near = true;
      W = 0.62;
      feel.much = look.much || 0;
      feel.secs = look.secs || 0;
      c.save();
      c.translate(x, y);
      c.scale(size / 40, size / 40);
      MARKS[id](c, t);
      c.restore();
      near = false;
      W = 1;
      feel.much = feel.secs = 0;
      return;
    }
    const m = c.getTransform(),
      px = Math.round(size * m.a);
    c.save();
    if (!t && px > 0 && px < 400 && !m.b && !m.c && m.a === m.d) {
      const cv = stamp(id, px),
        h = cv.width / 2;
      c.setTransform(1, 0, 0, 1, Math.round(m.a * x + m.e) - h, Math.round(m.d * y + m.f) - h);
      c.drawImage(cv, 0, 0);
    } else {
      c.translate(x, y);
      c.scale(size / 40, size / 40);
      MARKS[id](c, t);
    }
    c.restore();
  }
  TE.props = { MARKS, drawMark };
})(typeof window !== 'undefined' ? window : globalThis);
