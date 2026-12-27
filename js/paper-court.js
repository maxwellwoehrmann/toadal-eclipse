/* Toadal Eclipse: the court and whoever arrives, out of paper. They themselves come out of paper-toads.js. This is what is round them for a moment:
   the water round the neck of a swimmer and the two torn lines behind him, bubbles, mud that swells, and a hill that turns out to be somebody.
   hands.js, arrivals.js and court.js ask here first, and as long as there is no sheet for it everything is painted there. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    S = TE.sheets,
    P = (TE.paperCourt = {}),
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    soft = t => t * t * (3 - 2 * t);
  let asked = false;
  // The first who wants to know sends for it, and then it is there for the next.
  const on = id => {
    if (!S || !S.any) return false;
    if (!asked) S.want('court');
    asked = true;
    return S.has(id);
  };
  if (S) S.first(save => (save && save.run && save.run.court ? ['court'] : []));
  // Somebody can arrive at any time, but not before everything has been looked at once.
  V.join('step', () => asked || V.t < 4 || on('court.collar'));
  const air = (q, x) => ({ z: TE.light.zone(q), u: V.W ? clamp(x / V.W) : 1 });

  /* ---------- in the water ---------- */
  // A strip along a line of points, w wide in the middle and nothing at its ends, cut in as many bites as there are points.
  function sliver(line, w) {
    const l = [],
      r = [],
      n = line.length - 1;
    line.forEach(([x, y], i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(n, i + 1)],
        d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        h = (w / 2) * Math.pow(Math.sin((Math.PI * (i + 0.15)) / (n + 0.3)), 0.7) * (0.8 + 0.4 * ((i * 7 + n) % 3) * 0.5);
      l.push([x + ((b[1] - a[1]) / d) * h, y - ((b[0] - a[0]) / d) * h]);
      r.push([x - ((b[1] - a[1]) / d) * h, y + ((b[0] - a[0]) / d) * h]);
    });
    return l.concat(r.reverse());
  }
  function lay(c, pieces, col, shade) {
    const e = Math.max(0.7, V.U / 900),
      cut = (d, colour) => {
        c.beginPath();
        for (const p of pieces) {
          p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x - d * e, y + 1.25 * d * e));
          c.closePath();
        }
        c.fillStyle = colour;
        c.fill();
      };
    cut(0.8, shade || 'rgba(6,24,30,.34)');
    cut(0, col);
  }
  // Somebody who swims: q, somewhere (x, y), s across, and wide as far as one sees him. draw: himself, let down by low.
  P.swimmer = (c, q, x, y, s, wide, low, draw) => {
    if (!on('court.collar')) return false;
    const o = { units: 100, keep: 1, grow: 1, ...air(q, x) };
    S.draw(c, 'court.under', x, y, wide, o);
    c.save();
    c.beginPath();
    c.moveTo(x - s * 1.2, y - s * 2);
    c.lineTo(x + s * 1.2, y - s * 2);
    c.lineTo(x + s * 1.2, y);
    c.lineTo(x + wide * 0.99, y);
    c.quadraticCurveTo(x, y + wide * 0.36, x - wide * 0.99, y);
    c.lineTo(x - s * 1.2, y);
    c.closePath();
    c.clip();
    c.translate(0, low);
    draw();
    c.restore();
    S.draw(c, 'court.collar', x, y, wide, { ...o, frame: Math.floor((V.calm ? 0 : V.t * 3.2) + (q.seed || 0) * 3) % 3 });
    return true;
  };
  // What he leaves behind him: a torn line on each side, and neither of them in one piece. The ice has grooves in it instead.
  const TORN = [
    [[0, 0.36], [0.44, 0.68], [0.76, 1]],
    [[0, 0.26], [0.34, 0.6], [0.7, 0.94]]
  ];
  P.wake = (c, a, U) => {
    if (!on('court.collar')) return false;
    const ice = a.kind === 'ice',
      life = ice ? 1.6 : 0.95,
      out = [];
    [-1, 1].forEach((d, side) => {
      for (const [from, to] of TORN[side]) {
        // paper does not go round a corner: where he turned, another one begins
        const runs = [[]];
        let was = null;
        for (const p of a.trail) {
          if (p.t < from * life || p.t > to * life) continue;
          if (was && was.dx * p.dx + was.dy * p.dy < 0.85) runs.push([]);
          was = p;
          const o = a.size * 0.24 + (ice ? 0 : p.t * U * 0.055);
          runs[runs.length - 1].push([p.x - p.dy * d * o - p.dx * a.size * 0.1, p.y + p.dx * d * o * (ice ? 0.3 : 0.45)]);
        }
        for (const line of runs) if (line.length > 2) out.push(sliver(line, Math.max(1.6, a.size * 0.062 * (1 - ((from + to) / 2) * 0.62))));
      }
    });
    if (out.length) lay(c, out, TE.light.col(ice ? '#f4f8f4' : '#dcebdc', TE.light.zone({ v: a.v === undefined ? 1 : a.v })));
    return true;
  };
  // Up through it, a moment on top of it, and gone. k: how much of that is over. It is on the sheet with the drops (paper-fx.js).
  P.bubble = (c, x, y, r, k) => {
    if (!S || !S.any || !S.has('water.bubble')) return false;
    return S.draw(c, 'water.bubble', x, y, Math.max(9, r * 2.5), { units: 100, keep: 1, grow: 1, frame: k < 0.2 ? 'small' : k < 0.55 ? 'middle' : k < 0.86 ? 'large' : 'burst' });
  };

  /* ---------- on land ---------- */
  // A toe that taps: three slivers off the edge of the leaf. k: how much of that is over
  P.tap = (c, x, y, z, k) => {
    if (!S || !S.any) return false;
    lay(
      c,
      [-1.9, -1.1, -0.3].map((a, i) => {
        const [r0, r1] = [0.1 + 0.1 * k, 0.24 + 0.16 * k].map(r => r * z * (i === 1 ? 1.12 : 1));
        return sliver([0, 0.5, 1].map(t => [x + Math.cos(a) * (r0 + (r1 - r0) * t), y + Math.sin(a) * (r0 + (r1 - r0) * t)]), Math.max(1.6, z * 0.075 * (1 - k)));
      }),
      '#f3edcf'
    );
    return true;
  };
  // The mud swells. b: how high, 1 is as high as he is wide. It is painted in its row in the next picture, behind whoever sits nearer: what is said
  // here comes after all of them.
  let swells = [];
  P.swell = (c, q, b) => {
    if (!on('court.swell')) return false;
    if (b > 0.1) swells.push([q, b < 0.35 ? 0 : b < 0.62 ? 1 : b < 0.88 ? 2 : 3]);
    return true;
  };
  V.join('among', () => {
    const list = swells;
    swells = [];
    return list.map(([q, frame]) => ({ v: q.v + 0.001, draw: c => S.draw(c, 'court.swell', q.x, q.y, q.size, { units: 100, keep: 1, frame, ...air(q, q.x) }) }));
  });
  // You had taken it for something else. It comes up out of the ground, it trembles, it opens its eyes, it ducks.  t: since it began
  P.hill = (c, q, t) => {
    if (!on('court.hill')) return false;
    const z = q.size,
      step = Math.floor(t * 15) / 15,
      up = 1 - Math.pow(1 - clamp(step / 1.05), 3),
      x = q.x + (V.calm || t > 1.05 ? 0 : Math.sin(step * 60) * z * 0.012),
      y = q.y + (1 - up) * z * 1.12 + 0.12 * z * soft(clamp((t - 1.55) / 0.2)),
      o = { units: 100, keep: 1, ...air(q, q.x) },
      open = t < 1.12 || (t > 1.4 && t < 1.48) ? 0 : t < 1.2 || (t > 1.36 && t < 1.52) ? 1 : 2;
    c.save();
    c.beginPath();
    c.rect(q.x - z * 2, q.y - z * 2.5, z * 4, z * 2.5 + z * 0.17);
    c.clip();
    S.draw(c, 'court.hill', x, y, z, o);
    if (open) S.draw(c, 'court.look', x, y, z, { ...o, frame: open === 1 ? 0 : V.hero.x > q.x ? 1 : 2 });
    c.restore();
    return true;
  };

  /* ---------- the two who are not frogs ---------- */
  // How high their small canvas has to be, in shares of how large they are: a stork who is a king has a crown on his head.
  P.room = was => (S && S.any ? 1.5 : was);
})(typeof window !== 'undefined' ? window : globalThis);
