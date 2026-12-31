/* Toadal Eclipse: the callers, out of paper: the animals who come down to the pond, and nine people from the knees down.
   js/guests.js says who comes, when, and where they are; what is here is only how they look and move, and with an empty table nothing here does
   anything. Each function says whether it had a picture. While a sheet is on its way there is nothing to be seen, and not the old drawing: it
   would only flash up. If it has not come after six seconds, whoever it is gets painted by hand.

   Everybody is in the units of the old drawings (js/callers.js), so nobody had to be placed anew. The parts are listed in workshop/paper/things,
   guests-1.js to guests-3.js. Joints lie underneath something, and whoever walks puts one foot down and leaves it there until the other one has
   come past. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    P = (TE.paperGuests = {}),
    fx = () => TE.sheetTable.data.fx,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => soft(clamp((t - a) / (b - a)));

  /* ---------- is it there yet ---------- */
  const asked = {}, // by sheet: when it was wanted for the first time
    LATE = 6000;
  // 0: there is no such sheet, or it does not come. 1: it is on its way. 2: here it is. Only one of them stays: they never come together.
  function here(who) {
    const name = 'guests-' + who;
    if (!S.any || !TE.sheetTable.sheets[name]) return 0;
    if (S.ready(name)) return 2;
    S.want(name, 'guests');
    asked[name] = asked[name] || root.performance.now();
    return root.performance.now() - asked[name] < LATE ? 1 : 0;
  }

  // Somebody has set out. It takes them a second and a half to get to where one sees them, and by then their sheet is here.
  P.expect = id => void here(id === 'duck' ? 'ducks' : id);

  /* ---------- laying them down ---------- */
  let k = 1, // so many pixels is one unit of whoever is being painted
    light = {};
  const pen = (scale, z, u) => {
    k = scale;
    light = { units: 100, keep: 1, z, u };
  };
  const part = (c, id, x, y, o) => S.draw(c, id, x * k, y * k, 100 * k, o ? { ...light, ...o } : light);
  // On whole dots, so that a head does not tremble on its neck because each of them has been rounded by itself.
  const whole = v => Math.round(v * TE.scene.dpr) / TE.scene.dpr;
  // Whatever is painted in here is turned about x, y.
  function about(c, x, y, turn, fn) {
    c.save();
    c.translate(x * k, y * k);
    c.rotate(turn);
    c.translate(-x * k, -y * k);
    fn();
    c.restore();
  }
  function lay(c, p) {
    c.beginPath();
    p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
    c.closePath();
    c.fill();
  }
  // A strip along some points, wide(t) across at t = 0 to 1.
  function strip(line, wide) {
    const A = [],
      B = [],
      n = line.length;
    line.forEach((q, i) => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(n - 1, i + 1)],
        h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        w = wide(i / (n - 1)) / 2;
      A.push([q[0] + ((b[1] - a[1]) / h) * w, q[1] - ((b[0] - a[0]) / h) * w]);
      B.unshift([q[0] - ((b[1] - a[1]) / h) * w, q[1] + ((b[0] - a[0]) / h) * w]);
    });
    return [...A, ...B];
  }

  /* ---------- where they meet the water ---------- */
  const hour = () => {
    const t = TE.scene.env.time % 1;
    return t < 0.14 || t > 0.97 ? 'dawn' : t < 0.45 ? 'day' : t < 0.7 ? 'evening' : 'night';
  };
  // Two rings, one after the other, as long as somebody has a foot or a tongue in it.
  function rings(c, x, y, r, t) {
    for (const i of [0, 0.5]) {
      const p = (t * 0.45 + i) % 1;
      TE.paperFx.ring(c, x, y, r * (0.8 + p * 0.8), p, i ? 1 : 0);
    }
  }
  // Slivers of the water's own paper: the one across the front of whoever swims there, and two more on each side of where they have been.
  // half: how long that front is. way: 1 if they swim to the right. fast: 0 if they lie still
  function wake(c, half, way, fast, t) {
    if (!fx()) return;
    const col = fx().light[hour()],
      s = Math.sin(t * 2.3) * 1.6,
      list = [
        [[-half * 0.96, 1.4], [-half * 0.5, 4.6], [s, 5.8], [half * 0.55, 4.6], [half * 0.98, 1.2], 2.5],
        [[-half * 0.4 + s, 9.4], [half * 0.1, 10.4], [half * 0.5 + s, 9.2], 1.7]
      ];
    if (fast > 0.05)
      for (const [a, b, y, w] of [
        [1.12, 1.7, 3.4, 2.2],
        [1.02, 1.5, 8.6, 1.9],
        [1.86, 2.3, 5.4 + s * 0.3, 1.5]
      ])
        list.push([[-way * half * a, y], [-way * half * lerp(a, b, 0.5 * fast), y + 0.9], [-way * half * lerp(a, b, fast), y + 2.6], w]);
    const cut = list.map(q => {
      const w = q[q.length - 1],
        line = q.slice(0, -1).map(p => [p[0] * k, p[1] * k]),
        pts = [];
      for (let i = 0; i <= 12; i++) pts.push(along(line, i / 12));
      return strip(pts, v => Math.max(0.5, w * k * Math.pow(Math.sin(Math.PI * v), 0.6)));
    });
    c.fillStyle = fx().line.ring.shade;
    c.save();
    c.translate(-0.7, 0.9);
    for (const p of cut) lay(c, p);
    c.restore();
    c.fillStyle = col;
    for (const p of cut) lay(c, p);
  }
  // A place on a smooth line through some points, v = 0 to 1.
  function along(q, v) {
    const n = q.length - 1,
      i = Math.min(n - 1, Math.floor(v * n)),
      t = v * n - i,
      a = q[Math.max(0, i - 1)],
      b = q[i],
      d = q[i + 1],
      e = q[Math.min(n, i + 2)];
    return [0, 1].map(
      j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t)
    );
  }

  /* ---------- walking ---------- */
  // Two feet, one after the other, and each stays where it has been put: under where the rest of them is going to be in the middle of the time
  // that it stands there. X(t): where the rest is. from: when the first foot leaves. secs: how long a step takes, and half as long in a hurry.
  // long: how far a proper step goes; for a small one nobody lifts his foot as high. room: how far one may come past the other. Seen from the side
  // that is as far as it likes, but somebody who is seen from the front does not cross his legs
  function steps(n, t, from, secs, X, long, room = Infinity) {
    const feet = n.feet || (n.feet = [{}, {}]),
      hurry = n.fled ? 2 : 1,
      phase = (t - from) / secs + (n.fled ? (t - n.fled) / secs : 0);
    // whoever has not been painted for a while starts afresh: his other foot is no longer where it was
    if (feet.some((f, d) => Math.floor((phase - d) / 2) - f.m > 1)) for (const f of feet) f.m = f.to = undefined;
    return feet.map((f, d) => {
      const u = phase - d,
        m = Math.floor(u / 2),
        p = u - m * 2,
        then = j => X(t + ((d + 2 * j + 1.5 - phase) * secs) / hurry);
      if (f.m !== m) {
        f.from = f.m === m - 1 ? f.to : then(m - 1);
        const other = feet[1 - d].to;
        f.to = other === undefined ? then(m) : d ? Math.max(then(m), other - room) : Math.min(then(m), other + room);
        f.m = m;
      }
      return { x: lerp(f.from, f.to, soft(clamp(p))), up: p < 1 ? Math.sin(Math.PI * p) * clamp(Math.abs(f.to - f.from) / long) : 0 };
    });
  }

  /* ---------- the fox ---------- */
  const LOOKS = ['left2', 'left', 'ahead', 'right', 'right2'],
    looks = v => LOOKS[Math.round(clamp(v, -1, 1) * 2) + 2];
  // A blink takes three pictures, and is over before anybody is sure.
  const blinks = (t, every) => (t % every < 0.04 ? 'half' : t % every < 0.11 ? 'shut' : t % every < 0.15 ? 'half' : '');
  // px, py: where she turns, which is off the edge
  P.fox = (c, U, n, t, px, py, scale) => {
    const g = here('fox');
    if (g < 2) return !!g;
    if (n.in < 0.01) return true;
    pen(scale, 'near', 1);
    const near = n.wary || n.f,
      dip = n.dip,
      // she does not glide in: three steps, and one sees them in her shoulders
      gait = n.in < 0.995 ? Math.abs(Math.sin(n.in * Math.PI * 3)) : 0,
      turn = dip * -0.38 + Math.sin(t * 1.1) * 0.012 - gait * 0.02,
      // so far through one lap of her tongue. It touches the water when it begins, and that is when one hears it
      lap = dip > 0.92 ? (t * 2.86) % 1 : -1,
      out = lap < 0 ? 0 : 0.5 + 0.5 * Math.cos(lap * Math.PI * 2),
      nod = dip * 0.07 + (lap < 0 ? 0 : (out - 0.5) * -0.03) + (n.wary ? 0.05 : 0),
      ex = px - 135 * k,
      look = near ? (TE.scene.ptr.x - ex) / (U * 0.12) : dip > 0.5 ? -0.8 : t < 4.8 || t > 13.8 ? 0.2 : Math.sin(t * 0.7),
      flick = t % 4.1 < 0.34 ? Math.sin(((t % 4.1) / 0.34) * Math.PI) * 0.8 : 0,
      ear = n.wary ? 0.9 + Math.sin(t * 30) * 0.1 : flick;
    if (dip > 0.8 && TE.game.state.pond !== 'frozen') rings(c, px - 176 * k, py + 88 * k, U * 0.05, t);
    c.save();
    c.translate(px, py - gait * 5 * k);
    c.rotate(turn);
    c.translate(-120 * k, -10 * k);
    about(c, 34, 2, nod, () => part(c, 'fox.far', 8, -24, { turn: -0.14 + (n.wary ? ear * 0.3 : 0) }));
    part(c, 'fox.body', 0, 0);
    about(c, 34, 2, nod, () => {
      if (lap >= 0) part(c, 'fox.tongue', -55, 17, { frame: out > 0.75 ? 'long' : out > 0.45 ? 'down' : out > 0.15 ? 'out' : 'in', turn: 0.3 });
      part(c, 'fox.head', 0, 0, { frame: (!near && blinks(t, 3.3)) || looks(look) });
      part(c, 'fox.ear', 22, -24, { turn: 0.14 - ear * 0.4 });
    });
    c.restore();
    return true;
  };

  /* ---------- the heron ---------- */
  const THIGH = 73,
    SHANK = 67;
  // From her hip to her foot. What looks like her knee goes backwards, and she faces left.
  function stilt(c, hx, hy, x, y, far, toes) {
    const d = clamp(Math.hypot(x - hx, y - hy), 40, THIGH + SHANK - 0.2),
      a = Math.atan2(y - hy, x - hx) - Math.acos((THIGH * THIGH + d * d - SHANK * SHANK) / (2 * THIGH * d)),
      jx = hx + Math.cos(a) * THIGH,
      jy = hy + Math.sin(a) * THIGH,
      f = far ? '.far' : '';
    part(c, 'heron.shank' + f, jx, jy, { turn: Math.atan2(y - jy, x - jx) - Math.PI / 2, frame: toes ? 'toes' : 'wet' });
    part(c, 'heron.thigh' + f, hx, hy, { turn: a - Math.PI / 2 });
  }
  // Her neck lies flat and straight on its sheet. Here it is cut across thirty times and bent, with the shadow it has when it is. That costs
  // more than all the rest of her, and as long as she stands there it moves two dots in a second: so it is kept, and bent anew when it has moved
  // by half a dot, or after half a second, because it may have got darker.
  const THICK = [34, 26, 22, 20, 19, 17];
  TE.lost.on(() => (bent = null));
  let bent = null; // { cv, x, y: its corner in dots, line, k, f, till }
  function neck(c, line) {
    const m = c.getTransform(),
      f = Math.hypot(m.a, m.b),
      now = root.performance.now(),
      same =
        bent &&
        bent.k === k &&
        bent.f === f &&
        now < bent.till &&
        line.every((p, i) => Math.hypot(p[0] - bent.line[i][0], p[1] - bent.line[i][1]) * k * f < 0.5);
    if (!same) {
      const X = line.map(p => p[0] * k * f),
        Y = line.map(p => p[1] * k * f),
        rim = 26 * k * f, // half of where it is thickest, its shadow, and what a curve goes beyond its points
        x = Math.floor(Math.min(...X) - rim),
        y = Math.floor(Math.min(...Y) - rim),
        cv = (bent && bent.cv) || root.document.createElement('canvas');
      cv.width = Math.ceil(Math.max(...X) + rim) - x; // which wipes it as well
      cv.height = Math.ceil(Math.max(...Y) + rim) - y;
      const b = cv.getContext('2d');
      b.setTransform(f, 0, 0, f, -x, -y);
      if (!bend(b, line)) return;
      bent = { cv, x, y, line, k, f, till: now + 500 };
    }
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(bent.cv, Math.round(m.e) + bent.x, Math.round(m.f) + bent.y);
    c.restore();
  }
  function bend(c, line) {
    const N = 30,
      m = c.getTransform(),
      s = S.cut('heron.neck', 100 * k * Math.hypot(m.a, m.b), 0, 100);
    if (!s) return false;
    const f = Math.hypot(m.a, m.b),
      cv = TE.light.lit(s.key, s.cv, light.z, 1, 1, { paper: 1 }),
      q = line.map(p => [p[0] * k, p[1] * k]),
      pts = [];
    for (let i = 0; i <= N; i++) pts.push(along(q, i / N));
    const path = strip(pts, v => {
      const j = Math.min(4, Math.floor(v * 5));
      return lerp(THICK[j], THICK[j + 1], v * 5 - j) * k;
    });
    const e = clamp(0.4 * k, 0.6, 1.4);
    for (const [x, y, col] of [
      [-1.4 * k, 1.7 * k, 'rgba(6,18,24,.42)'],
      [e * 0.8, -e * 0.7, TE.light.veiled('#e9efe6', light.z, 1)]
    ]) {
      c.save();
      c.translate(x, y);
      c.fillStyle = col;
      lay(c, path);
      c.restore();
    }
    const high = 146 * k * f, // dots of it, from below the first cut to the last
      foot = -s.y + 6 * k * f;
    for (let i = 0; i < N; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1],
        l = Math.hypot(x1 - x0, y1 - y0),
        over = 1.2 / f + l * 0.35, // they lie across each other a little, or one could see through between them
        h = high / N,
        o = (over / l) * h,
        top = Math.max(0, foot - h * (i + 1) - o),
        low = Math.min(cv.height, foot - h * i + o);
      c.save();
      c.translate((x0 + x1) / 2, (y0 + y1) / 2);
      c.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2);
      c.drawImage(cv, 0, top, cv.width, low - top, s.x / f, ((top - (foot - h * (i + 0.5))) / h) * l, cv.width / f, ((low - top) / h) * l);
      c.restore();
    }
    return true;
  }
  // x, y: where her near foot stands
  P.heron = (c, W, U, n, t, x, y, scale) => {
    const g = here('heron');
    if (g < 2) return !!g;
    if (n.in < 0.01) return true;
    pen(scale, 'near', 1);
    const V = TE.scene,
      near = n.wary || n.f,
      stoop = n.stoop || 0,
      // the same comings and goings as in guests.js, but she wants to know where she will be in half a second
      X = q => W - U * 0.115 + (1 - ramp(q, 1.8, 5) * (1 - ramp(q, 18.6, 21.6)) * (1 - ramp(n.fled ? q - n.fled : 0, 0, 1))) * U * 0.62,
      feet = steps(n, t, 1.6, 0.8, X, U * 0.06),
      // as low as the foot that has been left behind makes her
      sag = Math.max(...feet.map(q => (q.up ? 0 : 140 - Math.sqrt(140 * 140 - Math.min(90, (q.x - x) / k) ** 2)))) + stoop * 3,
      nx = lerp(-46, -92, stoop) + Math.sin(t * 0.8) * 1.2,
      ny = lerp(-236, -150, stoop) + Math.sin(t * 0.55) * 1.4,
      look = near ? (V.ptr.x - (x + nx * k)) / (U * 0.12) : stoop > 0.6 ? -0.5 + Math.sin(t * 2.1) * 0.5 : Math.sin(t * 0.9) * 0.5,
      off = [0, 27],
      down = [0, -4];
    feet.forEach((q, i) => !q.up && rings(c, q.x + off[i] * k, y + down[i] * k, U * 0.035, t + off[i]));
    c.save();
    c.translate(whole(x), whole(y));
    for (const i of [1, 0]) stilt(c, 10 + off[i], -140 + down[i] + sag, (feet[i].x - x) / k + off[i], down[i] - feet[i].up * 38, i, feet[i].up > 0.12);
    c.translate(0, whole(sag * k));
    part(c, 'heron.body', 0, 0);
    neck(c, [
      [-4, -150],
      [lerp(-24, -20, stoop), lerp(-176, -182, stoop)],
      [lerp(-22, -34, stoop), lerp(-198, -204, stoop)],
      [lerp(-2, -58, stoop), lerp(-216, -196, stoop)],
      [lerp(-12, -74, stoop), lerp(-236, -172, stoop)],
      [nx + 6, ny + 2]
    ]);
    part(c, 'heron.scarf', -10, -152, { turn: Math.sin(t * 0.9) * 0.02 - stoop * 0.12 });
    part(c, 'heron.head', nx, ny, { turn: lerp(0.02, -0.42, stoop) + Math.sin(t * 0.7) * 0.015, frame: !near && t % 5.1 < 0.12 ? 'shut' : looks(look) });
    c.restore();
    return true;
  };

  /* ---------- the ducks ---------- */
  // x, y: the water under her, or under one of hers. i: 0 is herself, 4 the last one
  P.duck = (c, x, y, n, t, i, scale) => {
    const g = here('ducks');
    if (g < 2) return !!g;
    const V = TE.scene,
      halt = i === 4 && n.halt;
    pen(scale, 'near', x / V.W);
    c.save();
    c.translate(whole(x), whole(y));
    const q = t * (n.fled ? 3 : i === 4 && n.wait > 3 ? 2 : 1) + i * 1.7,
      bob = whole(Math.sin(q * 3) * 1.1 * k) / k,
      nod = Math.sin(q * 3 + 1); // she paddles, and her head goes with it
    if (i) {
      const w = n.wait || 0,
        way = !halt ? (i % 2 ? 'one' : 'two') : w < 0.14 || w > 2.96 ? 'front' : w % 1.7 > 1.5 ? 'blink' : 'back';
      part(c, 'duckling.body', 0, bob, { frame: i % 2 ? 'one' : 'two' });
      part(c, 'duckling.head', -10 + (halt ? 0 : nod * 0.7), -13 + bob, { frame: way, turn: halt ? -0.06 : 0 });
    } else {
      part(c, 'duck.body', 0, bob);
      part(c, 'duck.head', -26 + nod * 0.9, -14 + bob, { turn: nod * 0.018 });
    }
    wake(c, i ? 25 : 45, -1, halt ? 0 : n.wary ? 0.3 : 1, q);
    c.restore();
    return true;
  };

  /* ---------- the hedgehog ---------- */
  P.hedgehog = (c, x, y, n, t, rest, blink, scale) => {
    const g = here('hedgehog');
    if (g < 2) return !!g;
    pen(scale, 'near', x / TE.scene.W);
    // it puts up its chin, and then its paws. Going away it is cut anew, and not turned round: the light comes from the right all the same
    const chin = n.f ? 0 : (n.chin = clamp((n.chin || 0) + (rest ? 0.045 : -0.09))),
      away = n.f ? '.away' : '',
      d = n.f ? -1 : 1,
      bob = whole(Math.sin(t * (chin > 0.5 ? 1.6 : 4)) * (chin > 0.5 ? 0.7 : 1.6) * k) / k,
      paddle = (1 - chin) * Math.sin(t * 4 + 0.8);
    c.save();
    c.translate(whole(x), whole(y));
    part(c, 'hog.body' + away, 0, bob);
    if (chin > 0.5) part(c, 'hog.paw', 28, -2 + (1 - chin) * 9, { frame: 'one' });
    part(c, 'hog.head' + away, d * 20, -6 + bob - chin * 2, { turn: chin * -0.2 + d * paddle * 0.035, frame: blink ? 'shut' : 'open' });
    if (chin > 0.75) part(c, 'hog.paw', 40, -1 + (1 - chin) * 16, { frame: 'two' });
    wake(c, 42, d, n.f ? 1 : 1 - chin, t);
    c.restore();
    return true;
  };

  /* ---------- people ---------- */
  // How far his feet are from the middle, if it is not 34.
  const WIDE = { oneboot: 29, explorer: 30, felt: 36, satin: 17 },
    HIP = 900, // that is off the top of any picture
    TALL = 560,
    SHADE = [
      [-34, 1],
      [-30, -2],
      [-18, -5],
      [0, -6.4],
      [17, -5.6],
      [30, -3],
      [35, 0],
      [31, 3.4],
      [18, 6],
      [2, 7],
      [-16, 6.2],
      [-29, 4]
    ];
  P.legs = (c, W, H, U, n, t) => {
    const id = n.w.id,
      g = here(id);
    if (g < 2) return !!g;
    if (!(n.in > 0.005)) return true;
    pen(U * 0.00168, 'bank', 0.345);
    const y = whole(TE.scene.hz * H + H * 0.014),
      // as in guests.js, but his feet have to know where he will be when they get there
      X = q => lerp(-U * 0.24, W * 0.345, ramp(q, 1.8, 5.4) * (1 - ramp(q, 15.8, 19.6)) * (1 - ramp(n.fled ? q - n.fled : 0, 0, 1.5))),
      x = X(t),
      wide = WIDE[id] || 34,
      feet = steps(n, t, 1.8, 0.72, X, U * 0.06, id === 'satin' ? 0 : (2 * wide - 38) * k),
      gown = id === 'satin',
      drag = clamp(((X(t - 0.12) - x) / U) * 0.6, -0.03, 0.03),
      legs = ['.l', '.r'].map((s, i) => {
        const d = i ? wide : -wide;
        return { s, up: feet[i].up, fx: whole(feet[i].x + d * k), turn: Math.atan2((x - feet[i].x) / k, HIP) };
      });
    // what is dark under each of them, and smaller as long as the foot is in the air
    c.fillStyle = 'rgba(6,21,27,.4)';
    for (const q of legs) {
      const z = k * (1 - q.up * 0.3);
      lay(
        c,
        SHADE.map(p => [q.fx + p[0] * z, y + (p[1] + 3) * z])
      );
    }
    for (const q of legs) part(c, 'legs.' + id + q.s, q.fx / k, y / k - q.up * (gown ? 9 : 15), { turn: q.turn });
    // what hangs from further up swings behind the rest of him
    const hang = (what, dx, sway) => {
      if (!S.has(what)) return;
      c.save();
      c.translate(whole(x + dx * k), y - (TALL - 2) * k);
      c.rotate(sway);
      part(c, what, 0, what.endsWith('.cord') ? 0 : TALL);
      c.restore();
    };
    hang('legs.' + id + '.hang', 0, drag + Math.sin(t * 1.35) * 0.004);
    hang('legs.' + id + '.cord', 8, drag * 1.5 + Math.sin(t * 1.35 - 0.5) * 0.014);
    return true;
  };

  /* ---------- in the Guide ---------- */
  const small = (c, id) => S.any && TE.paperIcons.lay(c, id);
  P.portrait = (c, w) => small(c, 'guide.' + w.id);
  P.print = (c, w) => small(c, 'print.' + (w.mark || w.id));
})(typeof window !== 'undefined' ? window : globalThis);
