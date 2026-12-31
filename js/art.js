/* Toadal Eclipse: drawing.
   Everything on screen is drawn by code. A toad is drawn in its own little space where (0,0) is the ground under its
   belly, up is negative, and an ordinary toad is about 120 units wide and 100 tall. The still parts are painted once
   to an off-screen canvas; eyes, mouth, throat and hat are drawn live on top so they can move. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const TAU = Math.PI * 2;

  /* ---------- small drawing helpers ---------- */

  // Smooth closed curve through points (Catmull-Rom turned into beziers).
  function smooth(c, pts, closed = true) {
    const n = pts.length;
    c.moveTo(pts[0][0], pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = pts[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const p1 = pts[i % n];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      c.bezierCurveTo(
        p1[0] + (p2[0] - p0[0]) / 6,
        p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6,
        p2[1] - (p3[1] - p1[1]) / 6,
        p2[0],
        p2[1]
      );
    }
    if (closed) c.closePath();
  }
  // Give the right half from top to bottom; the left half is mirrored.
  function mirrored(half) {
    const left = [];
    for (let i = half.length - 1; i >= 0; i--) if (Math.abs(half[i][0]) > 0.01) left.push([-half[i][0], half[i][1]]);
    return half.concat(left);
  }
  function blob(c, half) {
    c.beginPath();
    smooth(c, mirrored(half));
  }
  function oval(c, x, y, rx, ry, rot = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  }
  function line(c, pts, w, col) {
    c.beginPath();
    smooth(c, pts, false);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3)
      h = h
        .split('')
        .map(x => x + x)
        .join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) {
    const A = hexToRgb(a),
      B = hexToRgb(b);
    return (
      '#' +
      A.map((v, i) =>
        Math.round(v + (B[i] - v) * t)
          .toString(16)
          .padStart(2, '0')
      ).join('')
    );
  }
  function alpha(h, a) {
    const r = hexToRgb(h);
    return `rgba(${r[0]},${r[1]},${r[2]},${a})`;
  }
  // Small repeatable random numbers, so a toad's warts do not move between repaints.
  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = Math.imul(s ^ (s >>> 15), 1 | s);
      s ^= s + Math.imul(s ^ (s >>> 7), 61 | s);
      return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Browsers from before 2023 cannot draw a rounded box by themselves.
  if (root.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect)
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(Math.max(...[].concat(r || 0)), w / 2, h / 2);
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
    };
  // That part of a picture, in whole pixels, and a little more than was asked for.
  const within = (w, h, [l, t, r, b]) => {
    const x = Math.max(0, Math.floor(l * w) - 1),
      y = Math.max(0, Math.floor(t * h) - 1);
    return [x, y, Math.min(w, Math.ceil(r * w) + 1) - x, Math.min(h, Math.ceil(b * h) + 1) - y];
  };
  // A picture that is mostly empty: only the part with something in it is copied, to where it would have been if all of it had been.
  function part(c, cv, box, x, y, w, h) {
    const [px, py, pw, ph] = within(cv.width, cv.height, box),
      kx = w / cv.width,
      ky = h / cv.height;
    c.drawImage(cv, px, py, pw, ph, x + px * kx, y + py * ky, pw * kx, ph * ky);
  }

  // This picture is over, and nobody is going to lay it down again. The browser would find that out by itself, but it takes its time, and keeps the room for
  // it until then. One dot is left of it: whoever has held on to it after all paints nothing, and does not fall over it.
  const scrap = cv => {
    if (cv && cv.width * cv.height > 1) cv.width = cv.height = 1;
  };

  TE.draw = { within, part, smooth, mirrored, blob, oval, line, mix, alpha, seeded, hexToRgb, scrap, TAU };
})(typeof window !== 'undefined' ? window : globalThis);
