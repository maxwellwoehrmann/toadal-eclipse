/* A menu for the title (js/title.js): the tongue.
   He has fallen asleep with his mouth a little open, and his tongue has come out of it, over the edge of the lily pad and across the water, and it lies there like a
   carpet. The menu is cut out of cream paper and lies on it. Whoever chooses something is why he wakes: the whole of it goes back into his mouth, and the words with it.
     PLACES   how it lies on a wide pond and on a tall one: where he lies, the line of the tongue, and which word goes where
     lay()    that, for the size this pond has: a line of points that are all as far from each other
     tongue() one sheet of pink paper along that line. It is cut anew in every frame, because it breathes with him
   Everything on the tongue knows how far it is from his lip when he sleeps, s. gone is how much of it is back in his mouth: what lies at s is then to be found at s - gone. */
(function (root) {
  'use strict';
  const TE = root.TE,
    V = TE.scene,
    A = TE.audio,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => ((t = clamp(t)), t * t * (3 - 2 * t)),
    // a smooth hill, 1 from a to b, and gone e further out
    hill = (s, a, b, e) => soft((s - a + e) / e) * soft((b + e - s) / e);

  // The same pinks as his tongue has in the game (js/tongue.js), and what is darker than that is darker pink.
  const PINK = { hot: '#ff5c7c', edge: '#ff9fae', deep: '#cb3755', lit: '#ff8a9c', hollow: '#b93450', word: '#7c1a38' },
    LAMP = [0.68, -0.73]; // where the light comes from

  /* ---------- where everything is ---------- */
  // In px of a pond of size [w, h], and stretched to fit the one there is. line: [x, y, how wide it is there], from the lip outwards; where the lip is he says himself.
  // words: [from, to: the points of the line it lies between, how large, 1 or -1: whether it is read along the line or against it].
  // name: the name of the game in the sky, long px in one line, or in two of so many px, under the Moon.
  const PLACES = {
    wide: {
      size: [1280, 800],
      hero: { x: 392, y: 628, size: 0.84 },
      line: [
        [388, 590, 66],
        [385, 652, 72],
        [432, 712, 88],
        [545, 735, 110],
        [700, 721, 118],
        [862, 731, 114],
        [985, 714, 100],
        [1036, 662, 86],
        [984, 612, 78],
        [862, 611, 76],
        [738, 598, 70],
        [674, 557, 60],
        [728, 515, 54],
        [832, 519, 52],
        [936, 502, 58]
      ],
      words: { play: [3.0, 5.8, 96, 1], settings: [8, 9.95, 58, -1], guide: [12, 13.35, 42, 1] },
      name: { x: 484, y: 218, long: 776 }
    },
    tall: {
      size: [390, 844],
      hero: { x: 198, y: 592, size: 0.95 },
      line: [
        [197, 572, 30],
        [190, 606, 36],
        [138, 630, 44],
        [76, 638, 54],
        [40, 672, 62],
        [76, 703, 72],
        [152, 702, 79],
        [240, 693, 78],
        [312, 699, 69],
        [350, 743, 56],
        [306, 783, 53],
        [220, 786, 53],
        [120, 781, 52],
        [46, 790, 54]
      ],
      words: { play: [5.1, 8.12, 62, 1], settings: [11.05, 12.65, 37, -1], guide: [10, 10.85, 37, -1] },
      name: { x: 195, two: 320 }
    }
  };

  let box = null,
    items = [], // { id, text, b: its button, on: how much it is being looked at, down: pressed, s0, s1, mid, z, way, glyphs }
    P = null, // how it lies in this pond (lay)
    key = '', // the size that was for
    gone = 0,
    leaving = -1, // so long he has been at it
    foot = null, // where he was painted just now, and what he was doing
    live = false;
  const on = () => live && TE.title.on;

  function lay(W, H, U) {
    const wide = W > H * 1.15,
      Q = PLACES[wide ? 'wide' : 'tall'],
      hz = V.hz * H,
      k = wide ? U / 920 : Math.min(W / 390, (H - hz) / 337.6),
      X = x => W / 2 + (x - Q.size[0] / 2) * k,
      Y = y => H - (Q.size[1] - y) * k;
    P = { Q, k, wide, X, Y, hero: { x: X(Q.hero.x), y: Y(Q.hero.y), size: Q.hero.size * (wide ? 1 : k / (U / 390)) } };
    key = keyOf(W, H);
    // his mouth, whoever he is, when he is not breathing: that is where it begins
    const z = (V.hero.size * P.hero.size) / 100,
      cast = TE.sheetTable.casts[V.hero.id],
      lip = cast && cast.mouth ? lipOf(cast, 1) : [0, -60];
    if (lip[1] > -30) P.hero.y -= (wide ? 30 : 20) * k; // whoever lies flat lies a little further out, so that it has room to come out of him
    P.lip = { x: P.hero.x + lip[0] * z, y: P.hero.y + lip[1] * z };
    // the line, and where on it each of its points came to lie
    const pts = Q.line.map(([x, y, w]) => [X(x), Y(y), w * k]);
    P.first = 0; // so many of its points lie too high for somebody whose mouth is close to the ground
    if (pts[0][1] < P.lip.y + 12 * k) {
      while (pts[0][1] < P.lip.y + (wide ? 62 : 36) * k) pts.shift(P.first++);
      pts.unshift([P.lip.x, P.lip.y + 18 * k, pts[0][2] * 0.8]); // and it still comes straight out of it
      P.first--;
    }
    pts.unshift([P.lip.x, P.lip.y, pts[0][2]]);
    const L = [];
    P.at = [];
    for (let i = 0; i < pts.length - 1; i++) {
      P.at.push(L.length);
      const [a, b, c, d] = [pts[i - 1] || pts[i], pts[i], pts[i + 1], pts[i + 2] || pts[i + 1]],
        n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2);
      for (let j = 0; j < n; j++) L.push([0, 1, 2].map(q => spline(a, b, c, d, j / n, q)));
    }
    P.at.push(L.length);
    L.push(pts[pts.length - 1]);
    const far = [0];
    for (let i = 1; i < L.length; i++) far.push(far[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    P.at = P.at.map(i => far[i]);
    P.len = far[far.length - 1];
    P.step = 3;
    P.line = [];
    for (let s = 0, i = 1; s < P.len; s += P.step) {
      while (far[i] < s) i++;
      const t = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
      P.line.push([0, 1, 2].map(q => lerp(L[i - 1][q], L[i][q], t)));
    }
    cut();
  }
  const keyOf = (W, H) => W + 'x' + H + V.hero.id;
  // The middle of his upper lip, in his own units, with his mouth this far open (0 to 5). Somebody whose mouth is only a line has it along the edge of his head.
  function lipOf(cast, lv) {
    const [l, r] = cast.mouth.corners,
      H = cast.heads && cast.heads[lv];
    return [(l[0] + r[0]) / 2, H && H.roof ? Math.min(...H.roof.map(p => p[1])) - 2 : cast.mouth.root[1] - 3];
  }
  // Through b and c, on the way from a to d, and never overshooting where two of them lie close together.
  function spline(a, b, c, d, t, q) {
    const D = (u, v) => Math.max(1e-3, Math.sqrt(Math.hypot(u[0] - v[0], u[1] - v[1]))),
      t1 = D(a, b),
      t2 = D(b, c),
      t3 = D(c, d),
      m1 = a === b ? c[q] - b[q] : t2 * ((b[q] - a[q]) / t1 - (c[q] - a[q]) / (t1 + t2) + (c[q] - b[q]) / t2),
      m2 = c === d ? c[q] - b[q] : t2 * ((c[q] - b[q]) / t2 - (d[q] - b[q]) / (t2 + t3) + (d[q] - c[q]) / t3),
      A3 = 2 * b[q] - 2 * c[q] + m1 + m2,
      B3 = -3 * b[q] + 3 * c[q] - 2 * m1 - m2;
    return ((A3 * t + B3) * t + m1) * t + b[q];
  }
  // s of a point of the line, 3.5 is half way between the third and the fourth of them
  const sOf = p => {
    p += 1 - P.first;
    const i = Math.min(P.at.length - 2, Math.floor(p));
    return lerp(P.at[i], P.at[i + 1], p - i);
  };
  // Where s is on the water. Beyond its end it goes straight on.
  function spot(s) {
    const L = P.line,
      n = L.length - 1,
      f = s / P.step,
      i = clamp(Math.floor(f), 0, n - 1),
      a = L[i],
      b = L[i + 1],
      t = f - i,
      // the first bit goes where his mouth goes, and the last one has a will of its own
      m = foot ? 1 - soft(s / (P.line[0][2] * 1.3)) : 0,
      e = twitch ? twitch * 9 * P.k * soft((s - P.len + P.line[n][2] * 2.2) / (P.line[n][2] * 2.2)) : 0;
    return [lerp(a[0], b[0], t) + m * (mouth.x - P.lip.x), lerp(a[1], b[1], t) + m * (mouth.y - P.lip.y) - e];
  }
  // How wide the sheet is at s, as it was cut.
  const cutAt = s => P.line[clamp(Math.round(s / P.step), 0, P.line.length - 1)][2] * (1 + 0.022 * Math.sin((s / P.k) * 0.031) + 0.016 * Math.sin((s / P.k) * 0.083 + 2));

  /* ---------- the letters ---------- */
  const papers = () => (document.fonts.check('40px "Bagel Fat One"') ? 1 : 0) + (TE.cut.paper ? 2 : 0);
  let ready = -1;
  // One letter, once for good, in two pictures: what it throws on the paper below it, and itself. n: so many dots for a pixel
  function letter(ch, z, col, lift) {
    const n = V.dpr * 1.25,
      make = fn => {
        const cv = document.createElement('canvas'),
          c = cv.getContext('2d');
        cv.width = Math.ceil(z * 1.5 * n);
        cv.height = Math.ceil(z * 1.6 * n);
        c.setTransform(n, 0, 0, n, z * 0.25 * n, z * 1.15 * n);
        fn(c);
        return cv;
      };
    return {
      z,
      n,
      face: make(c => TE.cut.text(c, 0, 0, ch, z, 'cream', { align: 'left', pale: 0, only: 'face' })),
      shade: make(c => {
        c.font = `${z}px ${TE.cut.FONT}`;
        c.fillStyle = col;
        // it is as thick as paper: one copy under another, and no gap between them
        for (let i = 1; i <= 4; i++) c.fillText(ch, (-lift * 0.68 * i) / 4, (lift * 0.73 * i) / 4);
      })
    };
  }
  const NAME = [
    ['T', -367.5, 11.2, -5.6, 1.06],
    ['o', -312.8, 8.8, 0.6, 1],
    ['a', -249.8, 3.9, -2.5, 1],
    ['d', -189.8, 3.8, 0.7, 1],
    ['\ue061', -125.8, 0.2, 0.3, 1],
    ['l', -63.8, 0.9, -1.2, 1],
    ['E', 2, 0, 0.8, 1.06],
    ['c', 61.7, 1.9, 0.1, 1],
    ['\ue06c', 114.7, 0.4, 1.6, 1],
    ['\u0131', 148.7, 3.1, 0.1, 1],
    ['p', 181.7, 3.9, 2.8, 1],
    ['s', 246.7, 8.3, -0.5, 1],
    ['e', 302.7, 10.2, 3.2, 1]
  ]; // the name of the game as it was cut for TE.cut.title (js/paper-page.js): [letter, x, y, turn, size], and where the Moon sits on the i
  const DOT = [166.3, -87.8];
  function cut() {
    ready = papers();
    const c = document.createElement('canvas').getContext('2d');
    for (const it of items) {
      const [a, b, z, way] = P.Q.words[it.id];
      it.way = way;
      it.s0 = sOf(a);
      it.s1 = sOf(b);
      it.mid = (it.s0 + it.s1) / 2;
      const room = it.s1 - it.s0;
      let size = z * P.k;
      const long = TE.cut.width(c, it.text, size);
      if (long > room) size *= room / long;
      it.z = size;
      c.font = `${size}px ${TE.cut.FONT}`;
      const seen = {};
      let s = '';
      it.glyphs = [...it.text].map(ch => {
        s += ch;
        const w = c.measureText(ch).width,
          x = c.measureText(s).width - w,
          two = (seen[ch] = (seen[ch] || 0) + 1) % 2 ? ch : TE.cut.other(ch);
        return { ch, x, w, pic: ch === ' ' ? null : letter(two, size, PINK.word, size * 0.075) };
      });
      it.long = c.measureText(it.text).width;
      for (const g of it.glyphs) g.x += g.w / 2 - it.long / 2; // its middle, seen from the middle of the word
    }
    // and the name, in one line or in two
    const N = P.Q.name,
      // on a tall one: under the Moon, and over the trees
      top = V.moon.y * V.H + V.moon.r * V.U + 14 * P.k,
      foot = V.hz * V.H - 0.205 * V.W,
      k = N.two ? Math.min((N.two * V.W) / 390 / 366, (foot - top) / 218) : (N.long / 741) * P.k;
    P.name = NAME.map(([ch, x, y, turn, size], i) => {
      const second = N.two && i > 5;
      return {
        x: P.X(N.x) + (N.two ? (second ? x - 184 : x + 197) : x) * k,
        y: P.wide ? P.Y(N.y) + y * k : foot + (second ? 0 : -117 * k) + (N.two ? y * 0.6 : y) * k,
        turn: (turn * Math.PI) / 180,
        pic: letter(ch, 125 * size * k, 'rgba(6,18,24,.5)', 125 * k * 0.055)
      };
    });
    P.sign = null;
    P.dot = { x: P.name[9].x + (DOT[0] - 148.7) * k, y: P.name[9].y + (DOT[1] - 3.1) * k, r: 15.2 * k };
    place();
  }
  function stamp(c, pic, what, x, y, turn, k, dx = 0, dy = 0) {
    const cv = pic[what],
      n = pic.n;
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(k / n, k / n);
    c.drawImage(cv, (dx - pic.z * 0.25) * n, (dy - pic.z * 1.15) * n);
    c.restore();
  }

  /* ---------- the sheet ---------- */
  let mouth = { x: 0, y: 0, w: 60 }, // the middle of his lip on the canvas, and how wide his mouth is
    twitch = 0;
  // Where a place on him is just now, in his own units, breath and all. The same sums as in js/paper-toads.js (stand).
  function him() {
    const { pose, x, y, size, q } = foot,
      airs = q.breath || 0,
      sq = clamp((pose.squash || 0) - airs, -1.2, 1.4),
      sx = (size / 100) * (1 + sq * 0.1),
      sy = (size / 100) * (1 - sq * 0.16),
      nod = (pose.nod || 0) - 0.9 * clamp((airs / 0.055 + 1) / 2),
      cast = TE.toads.cutOut(q) && TE.sheetTable.casts[q.id],
      lv = (pose.open || 0) <= 0.06 ? 0 : clamp(Math.round(pose.open * 5), 1, 5),
      H = cast && cast.heads && cast.heads[lv];
    return { to: ([a, b]) => [x + a * sx, y + (b + nod) * sy], cast, lv, H: H && H.roof ? H : null, u: size / 100 };
  }
  function see() {
    const h = him(),
      M = h.cast && h.cast.mouth;
    if (!M || !M.corners) {
      const m = V.mouthOf(V.hero);
      mouth = { x: m.x, y: m.y, w: V.hero.size * 0.5, u: h.u };
      return;
    }
    const [l, r] = M.corners,
      [x, y] = lipOf(h.cast, h.lv),
      a = h.to([x, y]),
      // where there is only a line it lies in one bow, from corner to corner
      line = h.H ? h.H.roof : Array.from({ length: 21 }, (_, i) => [lerp(l[0], r[0], i / 20), lerp(l[1], y + 2, 1 - Math.pow(i / 10 - 1, 2))]);
    mouth = { x: a[0], y: a[1], w: ((r[0] - l[0]) * V.hero.size) / 100, u: h.u, roof: line.map(h.to) };
  }

  const trace = (c, pts, dx = 0, dy = 0) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)));
    c.closePath();
  };
  const fill = (c, pts, col, dx, dy) => {
    trace(c, pts, dx, dy);
    c.fillStyle = col;
    c.fill();
  };
  // Its end, for a sheet that is 32 wide, x along it and y to the side: a flat round lobe with one shallow dent in it (workshop/paper/kit/cut/tongue.js)
  const CAP = [[7, -17.4], [15, -17], [22, -12.6], [25, -6], [23.8, -0.6], [25, 4.6], [22.4, 11.4], [15.6, 16.2], [7, 17.2]],
    // and its rim, where it turns up a little towards the lamp
    RIM = [[2, -17.4, 1], [15, -17], [22, -12.6], [25, -6], [23.8, -0.6], [25, 4.6, 1], [21.6, -0.4], [21.8, -5.4], [18.6, -10.4], [13, -14]],
    // the half of it that is turned away
    DARK = [[-14, 16.4, 1], [7, 17.6], [15.6, 16.6], [22.8, 11.6], [25.2, 5], [20.4, 9.6], [13.6, 13], [4, 14]];

  function tongue(c) {
    const breath = V.calm || leaving >= 0 ? 0 : Math.sin(V.t * 1.15),
      slide = gone - 3.2 * P.k * breath,
      out = P.len - slide; // so much of it there is outside
    if (out < 6) return;
    const col = q => TE.light.veiled(PINK[q], 'hero'),
      bite = 15 * P.k,
      // its two edges, bite by bite, and each bite belongs to a place on the sheet and not on the water
      J = [];
    for (let s = Math.ceil(slide / bite) * bite; s < P.len; s += bite) J.push(s);
    if (J[0] !== slide) J.unshift(slide);
    J.push(P.len);
    const wide = s => {
      let w = cutAt(s) * (1 + (leaving >= 0 ? 0 : 0.018 * Math.sin(V.t * 1.15 - s / (240 * P.k))));
      for (const it of items) if (it.on > 0.01) w *= 1 + 0.16 * it.on * hill(s, it.mid - it.long * 0.42, it.mid + it.long * 0.42, it.z * 1.1);
      // no wider than the mouth it comes out of, and it takes a while to be more than that
      const lip = Math.min(mouth.w * 0.3, 32 * mouth.u),
        d = s - slide;
      return Math.min(w, lip * lerp(0.9, 1.32, soft(d / (15 * mouth.u))) + Math.max(0, d - 9 * mouth.u) * (leaving >= 0 ? 0.75 : 0.4));
    };
    const N = J.length - 1,
      C = J.map(s => spot(s - slide)),
      W = J.map(wide),
      D = C.map((_, i) => {
        const a = C[Math.max(0, i - 1)],
          b = C[Math.min(N, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      }),
      at = (i, r) => [C[i][0] + (D[i][1] * W[i] * r) / 2, C[i][1] - (D[i][0] * W[i] * r) / 2],
      // an edge, and in a tight bend the inner one has fewer bites, or it would run into itself
      side = f => {
        const E = [];
        for (let i = 0; i <= N; i++) {
          const p = at(i, typeof f === 'function' ? f(i) : f),
            q = E[E.length - 1];
          if (q && (p[0] - q[0]) * D[i][0] + (p[1] - q[1]) * D[i][1] < 1 && i < N) continue;
          p.i = i;
          E.push(p);
        }
        return E;
      },
      [ex, ey] = C[N],
      [tx, ty] = D[N],
      kw = W[N] / 32,
      end = ([x, y]) => [ex + (x * tx - y * ty) * kw, ey + (x * ty + y * tx) * kw],
      // left and right, looking along it
      L = side(1),
      R = side(-1),
      cap = CAP.map(end),
      sheet = [...L, ...cap, ...R.slice().reverse()],
      hot = sheetOf(c),
      deep = TE.draw.alpha(col('deep'), 0.86); // the grain is to stay in it

    c.save();
    if (mouth.roof) {
      // it comes out from behind his upper lip: there is none of it on his face
      const m = mouth.roof,
        up = m[0][1] - 30 * mouth.u;
      trace(c, [...m, [m[m.length - 1][0], up], [m[0][0], up]]);
      c.rect(-99, -99, V.W + 198, V.H + 198);
      c.clip('evenodd');
    }
    // its shadow, close at the lip and longer where it lies on the water, in two steps
    for (const [q, a] of [[1, 0.36], [1.5, 0.2]]) {
      const off = i => (lerp(1.2, 6.2, soft((J[i] - slide) / (150 * P.k))) + (4 + 6 * Math.abs(twitch)) * soft((J[i] - P.len) / (90 * P.k) + 1)) * P.k * q, // the end of it is not quite lying down
        d = (p, i) => [p[0] - LAMP[0] * off(i), p[1] - LAMP[1] * off(i)];
      fill(c, [...L.map(p => d(p, p.i)), ...cap.map(p => d(p, N)), ...R.map(p => d(p, p.i)).reverse()], `rgba(6,18,24,${a})`);
    }
    fill(c, sheet, col('edge'), LAMP[0] * 0.9, LAMP[1] * 0.9);
    fill(c, sheet, hot);
    c.save();
    trace(c, sheet);
    c.clip();
    // the side of it that is turned away from the lamp
    for (const r of [1, -1]) {
      const inner = side(i => {
        const z = -(D[i][1] * LAMP[0] - D[i][0] * LAMP[1]) * r, // how far this edge is turned away
          k = z > 0 ? 0.36 * Math.pow(z, 0.7) * (0.9 + 0.1 * Math.sin(J[i] / (37 * P.k))) : 0;
        return r * (1.02 - k * soft((P.len - J[i]) / (40 * P.k)));
      });
      fill(c, [...side(r * 1.02), ...inner.reverse()], deep);
    }
    fill(c, DARK.map(end), deep);
    fill(c, RIM.map(end), col('lit'));
    crease(c, slide, col);
    if (mouth.roof) {
      // it is dark in there, and it bends over his lower lip
      const band = (a, b, ink) => fill(c, [...mouth.roof.map(p => [p[0], p[1] + a * mouth.u]), ...mouth.roof.slice().reverse().map(p => [p[0], p[1] + b * mouth.u])], ink);
      band(-9, 5, 'rgba(58,14,32,.6)');

    }
    c.restore();
    words(c, slide, wide);
    c.restore();
  }
  // The paper it is made of: pink, with the grain that the letters have, in the light of the hour. Made once, and again when that has changed.
  let paper = { key: '', fill: PINK.hot };
  function sheetOf(c) {
    const hot = TE.light.veiled(PINK.hot, 'hero'),
      key = hot + !!TE.cut.paper;
    if (paper.key === key) return paper.fill;
    paper = { key, fill: hot };
    const t = TE.cut.paper;
    if (!t) return hot;
    const cv = document.createElement('canvas'),
      k = cv.getContext('2d');
    cv.width = t.width;
    cv.height = t.height;
    k.fillStyle = hot;
    k.fillRect(0, 0, cv.width, cv.height);
    k.globalCompositeOperation = 'overlay';
    k.globalAlpha = 0.26;
    k.drawImage(t, 0, 0);
    paper.fill = c.createPattern(cv, 'repeat');
    paper.fill.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0]));
    return paper.fill;
  }
  // One cut of the knife along its middle. It stops where there is a word, or the word would be crossed out.
  function crease(c, slide, col) {
    const gaps = items.map(it => [it.mid - it.long / 2 - it.z * 0.3, it.mid + it.long / 2 + it.z * 0.3]).sort((a, b) => a[0] - b[0]),
      runs = [];
    let from = 26 * P.k;
    for (const [a, b] of gaps) {
      if (a - from > 30 * P.k) runs.push([from, a]);
      from = b;
    }
    if (P.len - from > 50 * P.k) runs.push([from, P.len + 4 * P.k]);
    for (const [a, b] of runs) {
      const s0 = Math.max(a, slide + 2);
      if (b - s0 < 12) continue;
      const n = Math.max(4, Math.round((b - s0) / (12 * P.k))),
        up = [],
        low = [];
      for (let i = 0; i <= n; i++) {
        const s = lerp(s0, b, i / n),
          p = spot(s - slide),
          q = spot(s - slide + 3),
          l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          t = (s - a) / (b - a),
          w = 2.5 * P.k * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(t, 0.02, 0.98))), 0.6) * clamp(cutAt(s) / (90 * P.k), 0.55, 1);
        up.push([p[0] + ((q[1] - p[1]) / l) * w, p[1] - ((q[0] - p[0]) / l) * w]);
        low.push([p[0] - ((q[1] - p[1]) / l) * w, p[1] + ((q[0] - p[0]) / l) * w]);
      }
      const slit = [...up, ...low.reverse()];
      fill(c, slit, col('lit'), LAMP[0] * 0.9, LAMP[1] * 0.9);
      fill(c, slit, col('hollow'));
    }
  }
  function words(c, slide, wide) {
    for (const what of ['shade', 'face'])
      for (const it of items) {
        const k = 1 + 0.09 * it.on - 0.08 * it.down,
          up = it.z * (0.05 * it.on - 0.05 * it.down);
        for (const g of it.glyphs) {
          if (!g.pic) continue;
          const s = it.mid + g.x * it.way * k - slide;
          if (s < 2) continue; // eaten
          const p = spot(s),
            a = spot(s - g.w * 0.4),
            b = spot(s + g.w * 0.4),
            turn = Math.atan2((b[1] - a[1]) * it.way, (b[0] - a[0]) * it.way),
            tight = leaving >= 0 ? clamp(wide(s + slide) / cutAt(s + slide), 0.2, 1) : 1,
            o = what === 'face' ? up : -up * 0.5; // looked at it lies a little higher, and its shadow is longer
          stamp(c, g.pic, what, p[0], p[1], turn, k * tight, -g.w / 2 + o * 0.68, it.z * 0.335 - o * 0.73);
        }
      }
  }

  /* ---------- on the water ---------- */
  // Where it touches the water there is a ring: slivers of pale paper, outside its bends, that come and go with his breath.
  function rings(c, k) {
    const ink = TE.light.veiled('#9fc9b4', 'hero'),
      b = V.calm ? 0 : Math.sin(V.t * 1.15);
    c.save();
    c.globalAlpha = 0.75 * k;
    for (const [s0, s1, r, d] of P.rings || (P.rings = around())) {
      const up = [],
        low = [],
        n = 14;
      for (let i = 0; i <= n; i++) {
        const s = lerp(s0, s1, i / n),
          p = spot(s),
          q = spot(s + 4),
          l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          w = cutAt(s) / 2 + (d + 1.5 * b) * P.k,
          h = 1.5 * P.k * Math.sin((Math.PI * i) / n);
        for (const [z, list] of [[w - h, up], [w + h, low]]) list.push([p[0] + ((q[1] - p[1]) / l) * z * r, p[1] - ((q[0] - p[0]) / l) * z * r]);
      }
      fill(c, [...up, ...low.reverse()], ink);
    }
    c.restore();
  }
  const around = () =>
    (P.wide
      ? [[2.6, 4.4, -1, 17], [4.8, 5.9, -1, 13], [6.1, 7.7, -1, 19], [6.5, 7.3, -1, 29], [9, 10.1, -1, 13], [10.3, 11.6, 1, 14], [10.7, 11.3, 1, 23], [12.6, 14, 1, 12], [3.2, 4.6, 1, 12]]
      : [[3.2, 4.7, -1, 9], [5, 6.6, -1, 8], [8.2, 9.6, 1, 10], [11.2, 12.8, -1, 8], [6.4, 7.6, 1, 8]]
    ).map(([a, b, r, d]) => [sOf(a), sOf(b), r, d]);

  // As long as nothing has been chosen it is one picture.
  function name(c) {
    const t = leaving,
      moon = TE.sheets.has('title.dot.moon');
    if (t < 0) {
      if (!P.sign || P.sign.moon !== moon) {
        const cv = document.createElement('canvas');
        cv.width = V.cv.width;
        cv.height = Math.ceil(V.hz * V.cv.height);
        const k = cv.getContext('2d');
        k.scale(V.dpr, V.dpr);
        P.sign = { cv, moon };
        signs(k, -1);
      }
      return void c.drawImage(P.sign.cv, 0, 0, P.sign.cv.width / V.dpr, P.sign.cv.height / V.dpr);
    }
    signs(c, t);
  }
  function signs(c, t) {
    for (const what of ['shade', 'face'])
      P.name.forEach((g, i) => {
        // they are off as well, one after the other, up and out
        const k = t < 0 ? 0 : clamp((t - 0.012 * i) / 0.4),
          up = k * k * (g.y + g.pic.z * 0.6);
        if (k < 1) stamp(c, g.pic, what, g.x, g.y - up, g.turn + (k * k * (i % 2 ? 0.5 : -0.4)), 1);
      });
    const k = t < 0 ? 0 : clamp((t - 0.1) / 0.4);
    if (k < 1) TE.sheets.draw(c, 'title.dot.moon', P.dot.x, P.dot.y - k * k * (P.dot.y + P.dot.r * 3), P.dot.r * 2);
  }

  /* ---------- the buttons ---------- */
  // They are clear and lie exactly over the letters. What one sees of them is the tongue: it swells under a word that is being looked at.
  function place() {
    const r = V.cv.getBoundingClientRect(),
      f = box.getBoundingClientRect();
    for (const it of items) {
      const p = spot(it.mid),
        a = spot(it.mid - it.long * 0.3),
        b = spot(it.mid + it.long * 0.3),
        w = it.long + it.z * 0.6,
        h = Math.max(46, cutAt(it.mid) * 1.02),
        turn = Math.atan2((b[1] - a[1]) * it.way, (b[0] - a[0]) * it.way);
      it.b.style.cssText = `position:absolute;margin:0;padding:0;border:0;background:none;box-shadow:none;outline:none;-webkit-tap-highlight-color:transparent;left:${(p[0] - w / 2 + r.left - f.left).toFixed(1)}px;top:${(p[1] - h / 2 + r.top - f.top).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;transform:rotate(${turn.toFixed(4)}rad)`;
    }
  }

  // His mouth hangs open a little, and wider while all of that comes home.
  V.join('pose', (q, p) => {
    if (!on() || !q.hero) return;
    if (TE.title.stage === 'asleep') p.open = 0.2;
    else if (leaving >= 0 && gone < P.len) p.open = lerp(0.2, 0.6, soft(leaving / 0.12));
  });
  V.join('worn', (c, q, pose, at) => {
    if (on() && q.hero) foot = { q, pose, x: at.x, y: at.y, size: at.size };
  });

  const PULL = 0.46; // so long it takes to be back in his mouth
  TE.title.looks.tongue = {
    dress(b, o) {
      box = b;
      live = true;
      gone = 0;
      leaving = -1;
      foot = null;
      key = '';
      TE.sheets.want('letters');
      items = o.items.map(i => {
        const e = document.createElement('button'),
          it = { ...i, b: e, on: 0, down: 0, glyphs: [], long: 0, mid: 0, z: 0 };
        e.dataset.id = i.id;
        e.type = 'button';
        e.setAttribute('aria-label', i.text);
        e.onclick = () => o.pick(i.id);
        e.onpointerenter = q => (it.over = q.pointerType === 'mouse');
        e.onpointerleave = e.onpointercancel = () => (it.over = it.held = false);
        e.onpointerdown = () => (it.held = true);
        e.onpointerup = () => (it.held = false);
        b.append(e);
        return it;
      });
    },
    hero(W, H, U) {
      if (key !== keyOf(W, H)) lay(W, H, U);
      return P.hero;
    },
    under(c, W, H, U, k) {
      if (P && foot && k > 0) rings(c, k);
    },
    over(c) {
      if (!P || !foot) return;
      if (ready !== papers()) cut();
      see();
      name(c);
      tongue(c);
    },
    step(dt) {
      for (const it of items) {
        const seen = it.over || it.held || it.b.matches(':focus-visible');
        it.on = V.calm ? +!!seen : clamp(it.on + (seen ? dt : -dt) * 8);
        it.down = clamp(it.down + (it.held ? dt : -dt) * 14);
      }
      // the end of it is dreaming
      const t = V.t % 6.4;
      twitch = V.calm || t > 0.9 || !P ? 0 : Math.sin(t * 14) * Math.sin((t / 0.9) * Math.PI) * 0.42;
      if (leaving < 0 || !P) return;
      leaving += dt;
      const was = gone,
        k = clamp(leaving / PULL);
      gone = P.len * 1.02 * Math.pow(k, 1.9);
      if (was < P.len && gone >= P.len) {
        V.hero.sqv = 5;
        A.sfx('glp');
      }
      // and the water closes behind it
      for (const s of [0.35, 0.55, 0.75, 0.97]) if (was < P.len * (1 - s) + 1 && gone >= P.len * (1 - s) + 1) V.ripple(...spot(P.len * s), 26 * P.k);
    },
    leave() {
      leaving = 0;
      A.sfx('slurp', { n: 5 });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
