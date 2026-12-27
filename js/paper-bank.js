/* Toadal Eclipse: who stands on the far bank, out of paper, and on what.
   Whatever you have licked stands on dry land over there, with something at its foot that grows or lies in that place. The giraffe is there with all
   four legs, a little further back than the others, and eats from a tree. In the garden there is one already. Everywhere else somebody has been kind.
   None of this is there unless there is a table of sheets (sheets.js): scene.js asks, and otherwise paints what it has always painted. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    B = (TE.paperBank = {}),
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, k) => a + (b - a) * k,
    soft = k => k * k * (3 - 2 * k),
    now = () => S && S.any && TE.paperPond && TE.paperPond.now,
    done = () => TE.game.state.marks;
  if (S) S.first(save => (save && save.marks && save.marks.giraffe ? ['bank'] : []));
  const GIRAFFE = 4,
    TALL = 0.125; // it and its tree are so many times the width of the pond
  const there = () => S.has('giraffe.body') || (S.want('bank'), false);

  /* ---------- where ---------- */
  // The front ones stand a little higher than in the old look, or on the golf course they would be standing on the planks. The giraffe is at the back.
  // Its hooves are where the gnome has his boots. Gives the height of the foot over the horizon, how large it is, and how far across if it is not where
  // it always is: on a telephone there is a skull with a hat on in that place in the desert, and a golf cart on the golf course.
  B.stand = (i, row) => {
    const q = now();
    if (!q || row > 1) return null;
    const tight = TE.scene.W < 660 && (q.pond === 'desert' || q.pond === 'golf');
    if (i === GIRAFFE) return [0.024, TALL, tight ? 0.962 : 0];
    return row ? null : [0.004, 0.052, tight && i === GIRAFFE + 3 ? 0.904 : 0];
  };

  // The bough across the corner of the frozen lake hangs higher where it would hang into its face. u: how large the pond is.
  B.bough = u => {
    const { hz, H } = TE.scene;
    return Math.min(0.335, now() ? (hz * H) / u - 0.27 : 1) * u;
  };

  /* ---------- the giraffe ---------- */
  // What it does all day: [until when, its neck, its head, which face]. Angles are in degrees, clockwise. It eats, it chews, it looks at you, it looks
  // away, and it goes on eating. Between two of them it moves for as long as MOVE says.
  const DAY = [
      [2.6, 25, -15, 'side'],
      [3.6, 25, -10, 'leaf'],
      [9.4, 9, 6, 'chews'],
      [12.2, 5, 0, 'front'],
      [15, 2, -4, 'away'],
      [19.4, 8, 8, 'chews'],
      [22, 27, -18, 'side'],
      [23, 27, -12, 'leaf'],
      [29.4, 11, 4, 'chews'],
      [33, 6, 10, 'side']
    ],
    MOVE = 0.9,
    FACE = { side: 0, chew: 1, leaf: 2, front: 3, away: 4 };
  let touched = -99;
  function pose() {
    const V = TE.scene,
      since = V.t - touched;
    if (V.play.giraffe) touched = V.t;
    // somebody has knocked: it looks at them, and then it is the first to look away
    if (since >= 0 && since < 4.6) return since < 2.4 ? [5, 0, FACE.front] : [2, -4, FACE.away];
    if (V.calm) return [25, -14, FACE.leaf];
    const t = V.t % DAY[DAY.length - 1][0],
      i = DAY.findIndex(q => t < q[0]),
      a = DAY[(i + DAY.length - 1) % DAY.length],
      b = DAY[i],
      from = i ? DAY[i - 1][0] : 0,
      k = soft(clamp((t - from) / MOVE)),
      f = b[3],
      // a leaf is gone after a while, and it takes its time over the rest
      face = f === 'chews' ? (t - from < 2 ? FACE.leaf : Math.floor(t * 2.2) % 2) : k < 0.5 && f !== 'leaf' && a[3] !== 'chews' ? FACE[a[3]] : FACE[f],
      pull = f === 'leaf' ? Math.sin((t - from) * 9) * 2 : 0; // it does not want to come off
    return [lerp(a[1], b[1], k) + pull * 0.4, lerp(a[2], b[2], k) + pull, face, pull];
  }
  const RAD = Math.PI / 180,
    ROOT = [11, -61], // where its neck begins, in its own units
    LONG = 47;
  function giraffe(c, x, y, U, o) {
    const [neck, head, frame] = o.pose || pose(),
      u = U / 1000,
      a = neck * RAD,
      q = { units: 1000, keep: 1, ...o.light },
      nx = x + ROOT[0] * u,
      ny = y + ROOT[1] * u;
    S.draw(c, 'giraffe.body', x, y, U, q);
    S.draw(c, 'giraffe.neck', nx, ny, U, { ...q, turn: a });
    S.draw(c, 'giraffe.head', nx + Math.sin(a) * LONG * u, ny - Math.cos(a) * LONG * u, U, { ...q, turn: head * RAD, frame });
  }
  // The whole of it instead of its picture, foot at x, y; z is what B.stand has said. turn: how far somebody has made it lean. still: while it is in the air
  B.whole = (c, id, x, y, z, turn = 0, still) => {
    if (id !== 'giraffe' || !now()) return false;
    if (!there()) return !!S.coming('bank');
    const U = z / TALL;
    c.save();
    if (turn) {
      c.translate(x, y);
      c.rotate(-turn * 0.8); // it is too tall for that
      c.translate(-x, -y);
    }
    giraffe(c, x, y, U, still ? { pose: [12, 4, FACE.front], light: {} } : { light: light(x) });
    c.restore();
    return true;
  };
  const light = x => ({ z: 'bank', u: clamp(x / TE.scene.W) });
  // What it eats from. It is there as soon as there is a giraffe.
  B.trees = (c, W, H, U) => {
    const q = now(),
      id = q && 'tree.' + q.pond;
    if (!q || !done().giraffe || !TE.sheetTable.things[id] || !there()) return;
    const [x, y, z] = TE.scene.spot(GIRAFFE),
      pull = TE.scene.calm ? 0 : pose()[3] || 0;
    S.draw(c, id, x + 0.07 * U, y + z * 0.475, U, { units: 1000, keep: 1, turn: pull * -0.004, ...light(x) });
  };

  /* ---------- what is at their feet ---------- */
  // Grass in front of whoever stands in it; stones, sand and snow where nothing grows. [what, how high, how many]
  const FOOT = { garden: ['grass', 1, 9], drain: ['grass', 0.8, 5], golf: ['grass', 0.6, 13], forest: ['grass', 1.25, 9], moat: ['grass', 0.9, 9], desert: ['heap', 1, 3], frozen: ['heap', 1.3, 3], tarn: ['stones', 1, 5] };
  const some = (i, n) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const paths = new Map();
  // Seen from the middle of the foot, w wide and h high.
  function tuft(i, wide, U, pond) {
    const key = [i, wide, U, pond].join();
    let p = paths.get(key);
    if (p) return p;
    if (paths.size > 60) paths.clear();
    const [what, high, n] = FOOT[pond] || FOOT.garden,
      h = 0.0085 * U * high,
      w = wide / 2;
    paths.set(key, (p = new Path2D()));
    if (what === 'grass') {
      p.moveTo(-w, 0);
      for (let k = 0; k < n; k++) {
        const a = -w + (2 * w * k) / n,
          b = -w + (2 * w * (k + 1)) / n,
          m = lerp(a, b, 0.2 + 0.6 * some(i, k)),
          edge = 0.5 + 0.5 * Math.abs((k + 0.5) / n - 0.5) * 2; // higher at the sides, so that a foot is still to be seen
        p.lineTo(a, -h * 0.05);
        p.lineTo(m, -h * edge * (0.7 + 0.6 * some(i, k + 40)));
      }
      p.lineTo(w, 0);
      p.quadraticCurveTo(0, h * 0.5, -w, 0); // where it grows out of the ground, which has the same colour
      return p;
    }
    for (let k = 0; k < n; k++) {
      const x = lerp(-w, w, (k + 0.2 + 0.6 * some(i, k)) / n),
        r = (w / n) * (what === 'heap' ? 1.5 : 0.7 + 0.5 * some(i, k + 9)),
        t = h * (what === 'heap' ? 0.62 : 0.9) * (0.7 + 0.5 * some(i, k + 20));
      p.moveTo(x - r, h * 0.2);
      if (what === 'heap') p.bezierCurveTo(x - r * 0.5, -t, x + r * 0.3, -t * 1.3, x + r, h * 0.2);
      else {
        p.lineTo(x - r * 0.7, -t * 0.6);
        p.lineTo(x + r * 0.1, -t);
        p.lineTo(x + r * 0.75, -t * 0.5);
        p.lineTo(x + r, h * 0.2);
      }
      p.quadraticCurveTo(x, h * 0.6, x - r, h * 0.2);
    }
    return p;
  }
  // The colour of the ground at this hour, with some of the grass in it.
  let hue = { key: '' };
  function ground(q) {
    const { a, b, k } = q.q,
      key = [q.pond, a, b, k].join();
    if (hue.key === key) return hue;
    const { PONDS, hex, rgb } = TE.paperPond.kit,
      L = PONDS[q.pond].hours(),
      mix = (m, n, s) => {
        const [v, w] = [rgb(m), rgb(n)];
        return hex(v.map((x, i) => lerp(x, w[i], s)));
      },
      at = f => (b ? mix(f(L[a]), f(L[b]), k) : f(L[a]));
    return (hue = { key, col: at(l => mix(l.bank, l.grass || l.glow, 0.55)), dark: at(l => mix(l.bank, '#0b2024', 0.5)) });
  }
  // Under somebody at x, y: a shadow. In front of him, later: what he stands in. Says whether that is all.
  B.under = (c, i, x, y, z) => {
    const q = now();
    if (!q) return false;
    if (i === GIRAFFE) return true; // it has brought its own
    c.beginPath();
    c.ellipse(x, y, z * 0.42, z * 0.07, 0, 0, Math.PI * 2);
    c.globalAlpha = 0.45;
    c.fillStyle = ground(q).dark;
    c.fill();
    c.globalAlpha = 1;
    return true;
  };
  B.before = (c, i, x, y, z, U) => {
    const q = now();
    if (!q) return;
    c.save();
    c.translate(x, y);
    c.fillStyle = ground(q).col;
    c.fill(tuft(i, i === GIRAFFE ? U * 0.05 : z * 0.86, U, q.pond));
    c.restore();
  };
  // Somebody has come down on it. In the old look there was a splash.
  B.lands = (x, y, z) => {
    const q = now(),
      V = TE.scene;
    if (!q) return false;
    V.burst(x, y + z * 0.45, 9, [ground(q).col, ground(q).dark], 0.6, 1);
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
