/* THE POND IN INK, to play with.   LOOKS.ink.start(canvas, base) ... LOOKS.ink.stop()
   base: where the sheets are. Everything that does not change is painted ahead and lies in those sheets; in here there is drawImage and, for the tongue, a few filled shapes.
   What the game takes over stands by itself and knows nothing of the page around it:
     SHEETS  loads the pictures and cuts them to the size in which they are shown
     TOAD    draw(c, x, y, size, pose)          him, at any size
     TONGUE  path(root, target, size), draw(c, path, far, on)
   Then come the flies, the others, the pond, the number, the sound and the clock. */
(window.LOOKS ||= {}).ink = (() => {
  'use strict';
  const TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    sm = t => t * t * (3 - 2 * t),
    step = (a, b, v) => sm(clamp((v - a) / (b - a))),
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    hash = (i, j) => { let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
    noise = (x, s) => { const i = Math.floor(x); return lerp(hash(i, s), hash(i + 1, s), sm(x - i)); },
    paper = (w, h, alpha = true) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d', { alpha })]; };
  const INK = '#14252b', PINK = '#ff5476', PINKD = '#c92f5c', WET = '#fda6a4', MOON = '#fbefcb';

  /* ================================================================ SHEETS */
  const SHEETS = (() => {
    const kept = {}; // what has been loaded: size -> promise of { group: { k, at, img } }
    function load(base, size) {
      return (kept[base + size] ||= (async () => {
        const J = await (await fetch(base + size + '.json')).json(), out = {};
        await Promise.all(Object.entries(J.sheets).map(async ([name, s]) => { const img = new Image(); img.src = base + s.file; await img.decode(); out[name] = { ...s, img }; }));
        return out;
      })().catch(e => { delete kept[base + size]; throw e; }));
    }
    /* cut(sheet, f, names): the sprites of one sheet, each on its own piece of paper, f times as large as they were painted (f is never more than 1).
       A sprite is { c, x, y, w, h }: x, y is where its corner lies, in whole pixels, seen from its anchor. */
    function cut(sheet, f, names) {
      const out = {}; if (Math.abs(f - 1) < 0.004) f = 1;
      for (const n of names || Object.keys(sheet.at)) out[n] = one(sheet.img, sheet.at[n], f);
      return out;
    }
    /* Smaller, and as sharp as it can be: first to exactly twice the size that is wanted, then exactly by half, two pixels to one on the grid of the anchor. Only what is more than half as large already goes there in one step */
    function one(img, at, f) {
      if (f > 0.506) return laid(img, at, f, 1);
      const b = Math.abs(f - 0.5) < 0.0062 ? laid(img, at, 1, 2) : f > 0.253 ? laid(img, at, f * 2, 2) : (q => laid(q.c, [0, 0, q.w, q.h, q.x, q.y], f * 4, 2))(one(img, at, 0.5)), [c, g] = paper(b.w / 2, b.h / 2); g.imageSmoothingQuality = 'low'; g.drawImage(b.c, 0, 0, b.w, b.h, 0, 0, b.w / 2, b.h / 2); return { c, x: b.x / 2, y: b.y / 2, w: c.width, h: c.height };
    }
    // on paper that begins at a whole number of steps from the anchor
    function laid(img, [sx, sy, w, h, ox, oy], f, step) {
      const x = ox * f, y = oy * f, x0 = step * Math.floor((x - (f < 1 || step > 1 ? 1 : 0)) / step), y0 = step * Math.floor((y - (f < 1 || step > 1 ? 1 : 0)) / step), W = step * Math.ceil((x - x0 + w * f + (f < 1 || step > 1 ? 1 : 0)) / step), H = step * Math.ceil((y - y0 + h * f + (f < 1 || step > 1 ? 1 : 0)) / step), [c, g] = paper(W, H); g.imageSmoothingEnabled = f < 1; g.imageSmoothingQuality = 'high';
      g.drawImage(img, sx, sy, w, h, x - x0, y - y0, w * f, h * f); return { c, x: x0, y: y0, w: W, h: H };
    }
    return { load, cut };
  })();
  const put = (c, s, x = 0, y = 0) => c.drawImage(s.c, x + s.x, y + s.y);

  /* ================================================================ THE TOAD
     x, y: the ground between his hands ; size: how high he is, from there to the top of his eyes, in pixels. He is 2.2 times as wide.
     pose (everything may be missing):
       open 0..1 the mouth        puff 0..1 the throat            cheeks 0..1 a full mouth       full 0..1 the belly
       look {x, y} -1..1          looks [left, right] one for each eye, as gaze() gives them     wide 0..1 lids up
       blink 0..1, wink [l, r]    lids [l, r] how far they hang when nothing is going on
       gulp 0..1 the eyes go down into the head, both of them, or with side -1 the left one and 1 the right one
       lump 0..1 where in his throat it is just now, wings 0..1 how much of the fly still looks out
       squash -1..1, lean (sideways, 0.1 is a lot), flip, bob (pixels, the head alone), pump 0..1 the small beat of a throat, inside(c) somebody paints what is in the mouth,
       as: what fit() gave back, if he is there in more than one size */
  const TOAD = (() => {
    const HIGH = 230;
    let A = null, S = {}, k = 1, eyes = [];
    // fit(sheet, size): cuts him to this size (pixels) and draws him with that from now on. What it gives back can be kept: with pose.as one has him in several sizes at once
    function fit(sheet, size) {
      const k = size / HIGH, A = sheet.more, S = SHEETS.cut(sheet, k / sheet.k); return use({ A, S, k, eyes: A.eyes.map(([x, y], i) => { const b = S['ball' + i + '0'], [c, g] = paper(b.w + 24, b.h + 24); return { c, g, x: b.x - 12, y: b.y - 12, key: '' }; }) });
    }
    const use = as => { ({ A, S, k, eyes } = as); return as; };
    const near = (list, v) => { let b = 0; for (let i = 1; i < list.length; i++) if (Math.abs(list[i] - v) < Math.abs(list[b] - v)) b = i; return b; };
    // which way his eyes have to go to look at a point (u, v), in his own units. They are far apart: with something close in front of him he squints
    const gaze = (u, v) => A.eyes.map(([x, y]) => { const dx = u - x, dy = v - y, l = Math.hypot(dx, dy) || 1; return { x: clamp((dx / l) * 0.27 + Math.sign(u || 1) * 0.1, -0.33, 0.33) / 0.33, y: dy / l }; });
    // straight ahead, at whoever is sitting there, and a little past them on both sides
    const BORED = [{ x: -0.36, y: -0.33, p: 0.076 }, { x: 0.36, y: -0.33, p: -0.076 }];
    function eye(i, lid, look) {
      const E = eyes[i], W = A.W * k, H = A.H * k; if (lid > 0.9) return S['closed' + i];
      const n = near(A.lids, lid), at0 = look.x * 0.33, ix = Math.round(at0 * W), iy = Math.round((-0.08 + look.y * 0.12) * H), px = Math.round(at0 * W * 1.3 + (look.p || 0) * W), py = Math.round((-1 + 2 * A.lids[n] - 0.02) * H), key = n + ',' + ix + ',' + iy + ',' + px;
      if (E.key !== key) { E.key = key; const g = E.g, X = -E.x, Y = -E.y; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, E.c.width, E.c.height); put(g, S['ball' + i + n], X, Y); g.globalCompositeOperation = 'source-atop'; put(g, S['iris' + i], X + ix, Y + iy); put(g, S['pupil' + i], X + px, Y + py); g.globalCompositeOperation = 'source-over'; put(g, S['lines' + i + n], X, Y); }
      return E;
    }
    function draw(c, x, y, size, p = {}) {
      if (p.as) use(p.as); const z = size / HIGH / k, gape = near(A.gapes, p.open || 0), t = String(Math.round(A.gapes[gape] * 100)), at = A.at[gape], sq = p.squash || 0, sx = 1 - sq * 0.5 + (p.full || 0) * 0.05, sy = 1 + sq, lean = p.lean || 0, bob = Math.round(p.bob || 0), side = p.side || 0, gulp = p.gulp || 0;
      c.save(); c.transform((p.flip ? -1 : 1) * sx * z, 0, -lean * z, sy * z, x, y);
      // a breath is less than a pixel here and there: whole pixels move and nothing gets soft. When he throws himself about there is no time to see it, but the edges have to stay round
      const calm = Math.abs(sq) < 0.021 && Math.abs(lean) < 0.004 && Math.abs(z - 1) < 0.004; c.imageSmoothingEnabled = !calm;
      put(c, S.body);
      if (p.pump > 0.05 && !gape) { c.save(); c.translate(0, -112 * k + bob); c.scale(1, 1 + 0.034 * p.pump); put(c, S.throat0, 0, Math.round(112 * k)); c.restore(); } else put(c, S['throat' + t], 0, bob);
      const air = Math.round((p.puff || 0) * 4); if (air && !gape && S.puff1) put(c, S['puff' + Math.min(4, air)], 0, bob);
      if (p.lump > 0 && !gape && S.lump) { const u = p.lump, q = 1 - 0.22 * u; c.save(); c.imageSmoothingEnabled = true; c.translate(8 * k, (-72 + lerp(-22, 18, u)) * k); c.scale(q, q * (1 - 0.1 * u)); put(c, S.lump, Math.round(-8 * k), Math.round(72 * k)); c.restore(); }
      let face, sink = [0, 0];
      if (gape) { put(c, S['mouth' + t], 0, bob); if (p.inside) { c.save(); c.beginPath(); for (let i = 0, h = at.hole; i < h.length; i += 2) c.lineTo(h[i] * k, h[i + 1] * k + bob); c.closePath(); c.clip(); c.imageSmoothingEnabled = true; p.inside(c); c.restore(); } face = S['face' + t]; }
      else { const want = [(p.cheeks || 0), side <= 0 ? gulp * 14 : gulp * 1, side >= 0 ? gulp * 14 : gulp * 1]; let b = null, d0 = 1e9; for (const q of A.shut) { const d = Math.abs(q[1] - want[0]) * 7 + Math.abs(q[2] - want[1]) + Math.abs(q[3] - want[2]); if (d < d0) { d0 = d; b = q; } } face = S['shut' + b[0]]; sink = [b[2], b[3]]; }
      put(c, face, 0, bob);
      const looks = p.looks || (p.look ? [p.look, p.look] : BORED), lids = p.lids || [0.12, 0.06];
      for (let i = 0; i < 2; i++) { const [ex, ey] = A.eyes[i], lid = Math.max(clamp(lids[i] * (1 - (p.wide || 0))), p.blink || 0, (p.wink && p.wink[i]) || 0); put(c, eye(i, lid, looks[i]), Math.round(ex * k), Math.round((ey + at.up + sink[i] * 0.8) * k) + bob); }
      if (p.wings > 0 && S.wing) { const [wx, wy] = [79 * k, -110 * k], u = Math.min(1, p.wings); c.save(); c.imageSmoothingEnabled = u < 1; c.translate(wx, wy + bob); c.scale(u, u); put(c, S.wing, -wx, -wy); c.restore(); }
      c.restore();
    }
    return { HIGH, fit, draw, gaze, BORED, get k() { return k; }, get S() { return S; }, get A() { return A; },
      // how the mouth looks at this opening: where the lower lip is and where the upper one, in his units
      mouth: open => { const g = near(A.gapes, open); return { ...A.at[g], open: A.gapes[g] }; } };
  })();

  /* ================================================================ THE TONGUE
     It is fastened in the floor of his mouth, right behind the lower lip, as broad as the jaw. From there one strap goes to anywhere: up between his eyes and over, or out under one eye and round, never across one.
       path(root, target, size, { mouth, fly })   root: where he sits, the same x, y that TOAD.draw gets ; target: the middle of the fly, or where it should end if there is none ; mouth: TOAD.mouth(open) ; fly: how large the
                                           fly is, 1 is one of his units for one of its own, 0 there is none
       draw(c, path, far, on, part)        far 0..1 how much of it is out ; on: null, or the fly on its end { spr, s, mood } (spr: the sheet 'caught', cut) ; part: 'in' what lies in the mouth, 'out' the rest: the face
                                           goes between the two. Without it, all at once
                                           on.inside(c): the fly has come as far as the mouth, and whoever has the mouth paints it in there
       at(path, far)                       where its end is { x, y } ; fly(path, far, s): where the middle of the fly on it is, how it is turned and how large it is */
  const TONGUE = (() => {
    const HIGH = TOAD.HIGH, LIGHT = [0.5, -0.866], RAD = Math.PI / 180, STEP = 5, OFF = [22, 21], DIR0 = -26, // OFF: from the middle of the fly to the end of the strap, when the tongue arrives in the direction DIR0
      // the root, from the lip upwards: [x, y, width]. up: straight up ; out: to the right, under the eye ; low: to the right, over the lip and down
      UP = [[2, -40, 146], [2, -52, 124], [2, -60, 106], [2.2, -68, 90], [2.6, -78, 74], [3.2, -91, 59], [4, -108, 48.5], [5.6, -132, 39.5], [8, -158, 33]],
      OUT = [[-30, -8, 176], [-16, -28, 158], [-4, -45, 130], [8, -59, 104], [18, -71, 84], [28.5, -84, 66], [39.5, -97.4, 52], [51.6, -111, 42], [64.6, -123.6, 36], [79, -133.4, 32]],
LOW = OUT.slice(0, 8).concat([[66, -118.4, 36], [79, -114, 33], [87, -102, 31]]);
    const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
    const turn = (dir, sd) => sd * clamp((dir - DIR0) * 0.7, -40, 50) * RAD; // how the fly is turned if the tongue arrives in another direction
    function path(root, target, size, o = {}) {
      const k = size / HIGH, X = (target.x - root.x) / k, Y = (target.y - root.y) / k, sd = o.side || (X < 6 ? -1 : 1), fly = o.fly === undefined ? 1 : o.fly, m = o.mouth || { bottom: -48, top: -154.7 }, q = Math.min(1, (m.bottom - m.top) / 107), up = y => (y > m.top ? m.bottom + (y + 48) * q : y);
      const rise = Math.atan2(-(Y + 125), Math.abs(X - 4)) / RAD, low = Y > -120 && Math.abs(X) < 150, over = !low && (rise > 33 || (Math.abs(X) < 120 && Y < -225)), P = []; let sb, dir, ex, ey, z0 = 0; // z0: how much of the root lies under the lip before it begins
      const end = () => { const r = turn(dir, sd), c = Math.cos(r), n = Math.sin(r); ex = X + (sd * OFF[0] * c - OFF[1] * n) * fly; ey = Y + (sd * OFF[0] * n + OFF[1] * c) * fly; };
      if (over) { // up between the eyes, out to one side, and over
        const g = [9, -240], l0 = Math.max(30, Math.hypot(X - g[0], Y - g[1])), th = Math.atan2(Math.abs(X - g[0]), -(Y - g[1])) / RAD, wide = step(8, 62, th); dir = lerp(-22, 0, wide) - 34 * step(170, 40, l0); end();
        const l = Math.max(24, Math.hypot(ex - g[0], ey - g[1])), swing = Math.min(l * lerp(1.28, 0.55, wide), lerp(400, 460, wide)), rad = dir * RAD, c1 = [g[0] + sd * Math.min(30, l * 0.12) * (1 - wide), g[1] - Math.min(l * lerp(0.36, 0.42, wide), 240)], c2 = [ex - sd * Math.cos(rad) * swing, ey - Math.sin(rad) * swing];
        for (const [x, y, w] of UP) P.push([x, up(y), w]); P.push([9, -186, 0], [9.4, -213, 0]); for (let i = 0; i <= 18; i++) { const t = i / 18; P.push([bez(g[0], c1[0], c2[0], ex, t), bez(g[1], c1[1], c2[1], ey, t), 0]); } sb = 84; }
      else if (!low) { // out under one eye. It bends while it is still in the mouth
        for (const [x, y, w] of OUT) P.push([2 + sd * x, up(y), w]);
        const g = [2 + sd * 95, -139.4], l0 = Math.max(24, Math.hypot(X - g[0], Y - g[1])), al0 = Math.atan2(Y - g[1], (X - g[0]) * sd) / RAD; dir = clamp(al0 + lerp(8, 22, step(60, 260, l0)), -80, 70); end();
        const l = Math.max(20, Math.hypot(ex - g[0], ey - g[1])), al = Math.atan2(ey - g[1], (ex - g[0]) * sd) / RAD, a0 = clamp(al - 18, -13, 34) * RAD, rad = dir * RAD, c1 = [g[0] + sd * Math.cos(a0) * l * 0.38, g[1] + Math.sin(a0) * l * 0.38], c2 = [ex - sd * Math.cos(rad) * l * 0.4, ey - Math.sin(rad) * l * 0.4];
        for (let i = 0; i <= 14; i++) { const t = i / 14; P.push([bez(g[0], c1[0], c2[0], ex, t), bez(g[1], c1[1], c2[1], ey, t), 0]); } sb = 92 + (z0 = 26); }
      else { // right in front of him: over the lip and down
        for (const [x, y, w] of LOW) P.push([2 + sd * x, up(y), w]);
        const g = [2 + sd * 90, -86]; dir = 62; end(); const l = Math.max(20, Math.hypot(ex - g[0], ey - g[1])), rad = clamp(Math.atan2(ey - g[1], (ex - g[0]) * sd) / RAD, 40, 150) * RAD, c1 = [g[0] + sd * l * 0.05, g[1] + l * 0.36], c2 = [ex - sd * Math.cos(rad) * l * 0.36, ey - Math.sin(rad) * l * 0.36];
        for (let i = 0; i <= 12; i++) { const t = i / 12; P.push([bez(g[0], c1[0], c2[0], ex, t), bez(g[1], c1[1], c2[1], ey, t), 0]); } sb = 92 + (z0 = 26); }
      // every few units one place: x, y, and how far along it is
      let pts = []; const n = P.length, wid = []; let run = 0, next = 0;
      for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], len = Math.hypot(c[0] - b[0], c[1] - b[1]), m2 = Math.max(2, Math.ceil(len / 2)); if (b[2]) wid.push([run, b[2]]);
        let px = b[0], py = b[1]; for (let j = 1; j <= m2; j++) { const t = j / m2, t2 = t * t, t3 = t2 * t, h = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3), x = h(a[0], b[0], c[0], d[0]), y = h(a[1], b[1], c[1], d[1]), e = Math.hypot(x - px, y - py); if (!pts.length) { pts.push([b[0], b[1]]); next = STEP; }
          while (run + e >= next) { const f = (next - run) / e; pts.push([px + (x - px) * f, py + (y - py) * f]); next += STEP; } run += e; px = x; py = y; } }
      const e = P[n - 1]; if (run - (pts.length - 1) * STEP > 0.6) pts.push([e[0], e[1]]);
      // a tongue has no corners: where two bends meet they are drawn into one
      for (let z = 0; z < 2; z++) { const N = pts.length - 1, i0 = 13; pts = pts.map((q, i) => { const r = Math.min(6, i - i0, N - i); if (r < 1) return q; let x = 0, y = 0; for (let j = -r; j <= r; j++) { x += pts[i + j][0]; y += pts[i + j][1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; }); }
      // when he throws himself after it, the root goes with his head, and the rest of it does not
      if (o.lean || o.squash) { const l = o.lean || 0, z = o.squash || 0; pts = pts.map(([x, y], i) => { const w = step(300, 110, i * STEP); return w ? [x + (-x * z * 0.5 - l * y) * w, y + y * z * w] : [x, y]; }); }
      return { k, sd, dir, sb, z0, len: run, pts, wid, x: root.x, y: root.y, over, dark: over || sd < 0 ? 1 : -1, low, thin: clamp(31 - run * 0.014, 22, 28), seed: Math.abs(Math.round(X * 7 + Y * 3)) % 97 };
    }
    const place = (p, s) => { const N = p.pts.length - 1, u = clamp(s / STEP, 0, N), i = Math.min(N - 1, Math.floor(u)), f = u - i, a = p.pts[i], b = p.pts[i + 1], pa = p.pts[Math.max(0, i - 1)], pb = p.pts[Math.min(N, i + 2)], tx = lerp(b[0] - pa[0], pb[0] - a[0], f), ty = lerp(b[1] - pa[1], pb[1] - a[1], f), l = Math.hypot(tx, ty) || 1; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), tx / l, ty / l]; };
    const at = (p, far) => { const q = place(p, Math.max(0, far) * p.len); return { x: p.x + q[0] * p.k, y: p.y + q[1] * p.k }; };
    // on its way home it gets smaller, sits more and more in the middle of the strap, and turns no further than a fly can turn and still be read: between his eyes there is not much room
    const fly = (p, far, s) => { const run = Math.max(0, far) * p.len, e = place(p, run), u = step(p.sb + 20, p.sb + 260, run), near = far >= 1 ? 1 : u, dir = far >= 1 ? p.dir : Math.atan2(e[3], e[2] * p.sd) / RAD, r = turn(dir, p.sd) * lerp(p.over ? 0.35 : 0.8, 1, near), c = Math.cos(r), n = Math.sin(r), z = s * lerp(p.over ? 0.57 : 0.7, 1, near), ox = OFF[0] * lerp(p.over ? 0.1 : 0.5, 1, near); return { x: p.x + (e[0] - (p.sd * ox * c - OFF[1] * n) * z) * p.k, y: p.y + (e[1] - (p.sd * ox * n + OFF[1] * c) * z) * p.k, r, z }; };
    // how broad the strap is, s units from the root
    const broad = (p, s) => { const w = p.wid; let i = 0; while (i < w.length - 1 && w[i + 1][0] < s) i++; if (i >= w.length - 1) { const l = w[w.length - 1]; return p.thin + (l[1] - p.thin) * Math.pow(1 - clamp((s - l[0]) / Math.max(60, Math.min(240, p.len - l[0]))), 2); } return lerp(w[i][1], w[i + 1][1], (s - w[i][0]) / (w[i + 1][0] - w[i][0])); };
    // the shade in the root: it breaks up into flames towards the light. [how far up, how far across: -1 the dark side, 1 the light one]
    const FLAMES = [[-20, 1.3], [14, 1.2], [29, 0.93], [44, 0.8], [58, 0.85], [48, 0.74], [40, 0.7], [62, 0.62], [88, 0.66], [66, 0.54], [51, 0.46], [68, 0.36], [86, 0.28], [72, 0.2], [62, 0.08], [84, -0.1], [116, -0.34], [96, -0.44], [74, -0.54], [104, -0.62], [154, -0.72], [154, -1.3], [-20, -1.3]];
    let C = null, K = 1, OX = 0, OY = 0;
    const poly = (list, col) => { C.beginPath(); for (const q of list) C.lineTo(OX + q[0] * K, OY + q[1] * K); C.closePath(); C.fillStyle = col; C.fill(); };
    // a line that swells and ends in nothing: [x, y, width]
    const hair = (list, col) => { const a = [], b = [], n = list.length; for (let i = 0; i < n; i++) { const p = list[Math.max(0, i - 1)], q = list[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, [x, y, w] = list[i]; a.push([x + nx * w / 2, y + ny * w / 2]); b.push([x - nx * w / 2, y - ny * w / 2]); } poly(a.concat(b.reverse()), col); };
    // a closed shape through the points, round where it can be and sharp at the tips
    const smooth = (F, t = 0.12) => { const n = F.length, P = i => F[(i + n) % n]; C.moveTo(OX + F[0][0] * K, OY + F[0][1] * K); for (let i = 0; i < n; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); C.bezierCurveTo(OX + (b[0] + (c[0] - a[0]) * t) * K, OY + (b[1] + (c[1] - a[1]) * t) * K, OX + (c[0] - (d[0] - b[0]) * t) * K, OY + (c[1] - (d[1] - b[1]) * t) * K, OX + c[0] * K, OY + c[1] * K); } C.closePath(); };
    const blob = (F, col, t) => { C.beginPath(); smooth(F, t); C.fillStyle = col; C.fill(); };

    function draw(c, p, far, on, part) {
      C = c; K = p.k; OX = p.x; OY = p.y; const end = clamp(far) * p.len, home = on && end < p.sb + 34; if ((end < 12 && !on) || (home && part === 'out')) return; // home: the fly is in the mouth already
      const from = part === 'out' ? p.sb - 12 : 0, to = part === 'in' ? Math.min(end, p.sb + 14) : end, whole = part !== 'in' || to === end, load = on && !home && part !== 'in';
      if (load) sprite(c, p, far, on, 'behind');
      if (to - from > 8) strap(p, from, to, end, on, whole);
      if (load) { sprite(c, p, far, on, on.mood || 'home'); gums(p, far, end, on); }
      if (home && part !== 'out' && on.inside) on.inside(c);
    }
    function strap(p, from, to, end, on, whole) {
      const bare = !on, wide = bare ? 32 : 41 * on.s, long = bare ? 80 : 170, half = s => { let w = broad(p, s); const d = end - s, f = 1 - d / long; if (f > 0 && s > 70 + p.z0) w += (Math.max(wide, w) - w) * Math.pow(sm(f), 0.9) * step(70, 130, s - p.z0); return w / 2; };
      const z0 = p.z0, un = [-LIGHT[0], -LIGHT[1]], n = Math.max(3, Math.min(260, Math.ceil((to - from) * K / 9))), L = [], R = [], M = [], dk = p.dark;
      for (let i = 0; i <= n; i++) { const s = from + (to - from) * i / n, [x, y, tx, ty] = place(p, s), h = half(s), d = end - s, wob = step(20, 60, s - z0) * 1.1, a = h + (noise(d / 24, 3 + p.seed) - 0.5) * wob, b = h + (noise(d / 27, 5 + p.seed) - 0.5) * wob; L.push([x + ty * a, y - tx * a, ty, -tx, s]); R.push([x - ty * b, y + tx * b, -ty, tx, s]); M.push([x, y, tx, ty, h, s]); }
      const E = M[n], cap = whole && bare ? edge(E, end) : [], ring = L.concat(cap, R.slice().reverse()), in2 = from > 0 ? 3 : 0;
      // the dark round it: heavy where it turns its back on the Moon, nothing on the other side, and it runs out before the root. It starts a little further up than the colour, so that nobody sees where one piece goes over into the next
      const push = (amt, fade) => ring.map(q => { const nl = Math.max(0, q[2] * un[0] + q[3] * un[1]), e = nl * amt * (fade ? step(36, 84, q[4] - z0) * (0.8 + 0.4 * noise((end - q[4]) / 40, 9)) : 1), lift = q[4] === from ? in2 : 0; return [q[0] + q[2] * e + (lift ? M[0][2] * lift : 0), q[1] + q[3] * e + (lift ? M[0][3] * lift : 0)]; });
      poly(push(6.6, true), INK); poly(push(2.4, false), PINKD); poly(ring, PINK);
      // the side that is turned away from the Moon: one pass of a wide brush, wet at the edge, and beside it a few hairs of the same brush
      const S = (s, v) => { const [x, y, tx, ty] = place(p, s), h = half(s) * dk; return [x + -ty * h * v, y + tx * h * v]; }, a0 = Math.max(from, 40 + z0), a1 = Math.min(to, end - long * (bare ? 0.2 : 0.62));
      if (a1 - a0 > 24) { const m = Math.max(4, Math.min(70, Math.ceil((a1 - a0) / 12))), A = [], B = [], last = end - long * (bare ? 0.2 : 0.62); for (let i = 0; i <= m; i++) { const s = a0 + (a1 - a0) * i / m, d = end - s, v = lerp(-1, -0.34 + 0.24 * (noise(d / 46, 21 + p.seed) - 0.5), Math.sqrt(clamp((last - s) / 70))); A.push(S(s, -1.03)); B.push(S(s, v)); } poly(A.concat(B.reverse()), PINKD);
        for (const [v, b0, b1, w, col, sd] of [[-0.52, 0.02, 0.62, 1.7, PINK, 1], [-0.2, -0.1, 0.44, 1.6, PINKD, 2], [-0.07, 0.26, 0.74, 1.3, PINKD, 3], [-0.24, 0.62, 1.04, 1.6, PINKD, 4], [0.08, 0.66, 0.96, 1.1, PINKD, 5]]) { const s0 = Math.max(a0, p.sb + (p.len - p.sb) * b0), s1 = Math.min(to, last + 30, p.sb + (p.len - p.sb) * b1); if (s1 - s0 < 24) continue; const h = [], z = Math.max(8, Math.ceil((s1 - s0) / 16)); for (let i = 0; i <= z; i++) { const s = s0 + (s1 - s0) * i / z; h.push([...S(s, v + 0.05 * Math.sin(s / 37 + sd)), i === 0 || i === z ? 0.1 : w * (0.6 + 0.4 * Math.sin(Math.PI * i / z))]); } hair(h, col); } }
      // what is still in the mouth has the shade of the mouth on it
      if (from < 110 + z0) { const F = FLAMES.map(([s, v]) => S(Math.min(s > 0 ? s + z0 : s, Math.max(10, end - 6)), v)); C.save(); C.beginPath(); for (const q of ring) C.lineTo(OX + q[0] * K, OY + q[1] * K); C.closePath(); C.clip(); blob(F, PINKD); C.restore(); }
      if (whole && !bare && end > 190) for (const [u, v, r] of [[-45, -0.4, 1], [-44, 0.3, 1.1], [-54, -0.04, 1], [-55, 0.6, 0.9], [-65, -0.46, 0.84], [-67, 0.26, 0.9], [-77, -0.12, 0.76], [-79, 0.52, 0.66], [-91, 0.16, 0.56]]) { const s = end + u * on.s; if (s < from + 30) continue; const [x, y, tx, ty] = place(p, s), h = half(s) * v; C.beginPath(); C.ellipse(OX + (x - ty * h) * K, OY + (y + tx * h) * K, 2.7 * r * on.s * K, 2 * r * on.s * K, Math.atan2(ty, tx) + 0.4, 0, TAU); C.fillStyle = PINKD; C.fill(); }
      if (whole && bare) flap(E, p.over ? 1 : p.sd, p.lag, p.over ? step(-300, -370, E[1]) : 1); // between his eyes there is no room for it to swing to one side
    }

    /* THE BARE END. One sees it for two or three frames, on its way out. It is a broad wet strip and no more than that, as broad as the strap or a little broader. The front of it is a bend, a nearly straight edge. What comes after
       the bend has not noticed yet that anybody has left: it trails behind like a pancake that has been thrown, a little to one side, and one sees its darker underside.  lag 1: it has only just left .. 0: it is about to catch up */
    const loc = (E, sd) => { const [x, y, tx, ty, h] = E; return (u, v) => [x - tx * u - ty * v * h * sd, y - ty * u + tx * v * h * sd]; };
    const edge = (E, end) => { const G = loc(E, 1), [, , tx, ty] = E; return [[-3.4, -0.94, -0.7], [-5.4, -0.74, -0.25], [-6.4, -0.2, 0], [-6.4, 0.3, 0], [-5.2, 0.78, 0.3], [-3, 0.95, 0.7]].map(([u, v, a]) => { const q = G(u, v), b = Math.sqrt(1 - a * a); return [...q, tx * b - ty * a, ty * b + tx * a, end]; }); };
    const FLAP = [[3.4, -15.4], [-2.4, -8], [-6.2, 3], [-6.6, 12], [-3, 18.4], [6, 23], [18, 30], [31, 39], [45, 45], [58, 47], [66, 49], [67, 42], [63.6, 35], [68, 27], [63, 21], [52, 20], [40, 15], [29, 7], [18, -3], [9, -11]],
      BEND = [[3.4, -15.4], [-2.4, -8], [-6.2, 3], [-6.6, 12], [-3, 18.4], [4.4, 21], [2.4, 13], [2.8, 3], [1.4, -7]], WETS = [[[6, 9, 0.4], [20, 17, 2.2], [36, 27, 1.8], [54, 33, 0.2]], [[12, 0, 0.3], [24, 9, 1.5], [36, 17, 0.2]]];
    const flap = (E, sd, lag = 0.6, free = 1) => { const len = lerp(0.72, 1.3, lag) * lerp(0.56, 1, free), out = lerp(0.42, -0.06, lag), G = loc([E[0], E[1], E[2], E[3], 1], sd), B = ([u, v]) => (u > 0 ? G(u * len, (v + u * out * free - (1 - free) * u * 0.58) * lerp(0.8, 1, free)) : G(u, v)), F = FLAP.map(B); blob(F.map(([x, y]) => [x - LIGHT[0] * 2.8, y - LIGHT[1] * 4]), INK, 0.16); blob(F, PINKD, 0.16); blob(BEND.map(B), PINK, 0.12); for (const h of WETS) hair(h.map(q => [...B(q), q[2]]), PINK); };

    // the fly on the end of it, from the sheet: its wings lie behind the strap, the rest in front
    const sprite = (c, p, far, on, name) => { const q = fly(p, far, on.s), n = name + (p.sd > 0 ? 'r' : 'l'), s = on.spr[n], z = q.z / on.fit, hit = on.hit || 0; c.save(); c.translate(q.x, q.y); c.rotate(q.r); if (hit) c.scale(1 + 0.16 * hit, 1 - 0.14 * hit); c.scale(z, z); c.drawImage(s.c, s.x, s.y); c.restore(); };
    // two of its feet are held by the strap itself: gum, from the nearest place on the edge
    const gums = (p, far, end, on) => { const q = fly(p, far, on.s), z = q.z, c = Math.cos(q.r), n = Math.sin(q.r); for (const [fx, fy, side] of [[-49.7, -8.3, -1], [-10.1, 82.2, 1]]) { const F = [(q.x - OX) / K + (p.sd * fx * c - fy * n) * z, (q.y - OY) / K + (p.sd * fx * n + fy * c) * z]; let b = null, d0 = 1e9; for (let u = 34; u < 112; u += 6) { const s = end - u * z; if (s < 90) break; const [x, y, tx, ty] = place(p, s), h = (broad(p, s) / 2 + 5 * z) * side * p.sd, r = [x - ty * h, y + tx * h, -ty * side * p.sd, tx * side * p.sd], d = Math.hypot(r[0] - F[0], r[1] - F[1]) + u * 0.12; if (d < d0) { d0 = d; b = r; } } if (!b || d0 > 70) continue;
      const [x, y, nx, ny] = b, w = 5 * z, X = t => [lerp(x, F[0], t) - ny * Math.sin(Math.PI * t) * 2, lerp(y, F[1], t) + nx * Math.sin(Math.PI * t) * 2], P = (f, u) => [x - ny * f * w + nx * u, y + nx * f * w + ny * u]; blob([P(-1.1, -2), P(-0.42, 0.9), P(-0.16, 3.6), X(0.42), P(0.16, 3.6), P(0.42, 0.9), P(1.1, -2)], side < 0 ? PINK : PINKD, 0.1); hair([[...X(0.2), 0.3], [...X(0.36), 2], [...X(0.6), 1.7], [...X(0.86), 2.3], [...X(1), 3.4], [...X(1.05), 1.4]].map(q => [q[0], q[1], q[2] * z]), WET); } };
    return { path, draw, at, fly, place };
  })();

  /* ================================================================ WHAT HE DOES
     One tongue, and it is never in two places. A tap is never refused: whatever he is doing, he goes straight on from there.
       HIM.at(x, y, size)           where he sits
       HIM.lick(target)             target { x, y, s, fly }: s how large the fly is (0: there is nothing there) ; HIM.poke() a finger on him
       HIM.step(dt), HIM.draw(c)    HIM.on = { hit(target), swallow(n), gone() } what the page wants to hear about
       HIM.see = () => point        what there is to look at just now, or nothing */
  const HIM = (() => {
    const OUT = 0.6, STUCK = 0.05, SHUT = 0.045, G = { wing: 0.25, lump: [0.1, 0.4], open: 0.44, bored: 1.75 };
    let x = 0, y = 0, size = 200, U = 390, T = null, riders = [], gulp = -1, bored = 0, shut = -1, last = null, clock = 0;
    const on = {}, pose = { looks: null, lids: [0.12, 0.06] }, S = { sq: 0, v: 0, lean: 0, to: 0, look: null, aim: null, think: 0, blink: -1, next: 2, lids: [0.12, 0.06], you: 0 };
    const at = (a, b, z, u) => { x = a; y = b; size = z; U = u; }, unit = () => size / TOAD.HIGH, easeOut = t => 1 - Math.pow(1 - t, 3);
    const reset = () => { T = null; riders = []; gulp = -1; shut = -1; bored = 0; last = null; S.look = null; S.sq = S.v = S.lean = S.to = 0; };
    const route = (t, open) => TONGUE.path({ x, y }, t, size, { mouth: TOAD.mouth(open), fly: t.s, lean: S.lean, squash: S.sq });
    const mouthAt = () => ({ x: x + 2 * unit(), y: y - 125 * unit() });

    function lick(t) {
      const m = mouthAt(), d = Math.hypot(t.x - m.x, t.y - m.y) / U; let from = null, was = null;
      if (T) { if (!T.hit) land(T); if (T.load) riders.push({ far: Math.min(1, T.far), s: T.to.s, t: 0 }); const p = T.path; if (p) { const q = route(t, 1); if (p.over && q.over && T.far * p.len > 210) from = TONGUE.at(p, T.far); else if (T.far * p.len > 150) was = { to: T.to, far: T.far }; } }
      const b = from ? Math.hypot(t.x - from.x, t.y - from.y) / U : 0;
      T = { to: t, t: 0, far: 0, hit: false, load: false, from, was, open: shut >= 0 ? 0.6 : T ? 1 : 0, out: from ? clamp(0.03 + b * 0.06, 0.045, 0.09) : was ? 0.085 : clamp(0.045 + d * 0.05, 0.05, 0.078), back: clamp(0.085 + d * 0.03, 0.09, 0.13), path: null };
      gulp = shut = -1; bored = 0; S.to = clamp((t.x - x) / (U * 0.5), -1, 1) * 0.045; S.v += 0.9; S.blink = -1; S.next = rnd(1.5, 4); last = t;
      if (on.leave) on.leave(t, T.out * OUT, !!(from || was));
    }
    // somebody has put a finger on him. He gives a little, blinks, and that was all
    function poke() { if (T || shut >= 0) return; S.v -= 1.3; if (gulp < 0) { S.blink = 0; S.think = 0.3; S.aim = TOAD.BORED; S.lids = [0.3, 0.24]; } }
    function land(g) { g.hit = true; g.at = g.t; if (g.to.s) g.load = true; if (on.hit) on.hit(g.to); }
    function step2(dt) {
      clock += dt;
      // he is on springs, stiff ones
      for (let n = Math.ceil(dt / 0.008), i = 0; i < n; i++) { const h = dt / n; S.v += (-S.sq * 900 - S.v * 34) * h; S.sq = clamp(S.sq + S.v * h, -0.07, 0.06); }
      S.lean += (S.to - S.lean) * Math.min(1, dt * 34); if (Math.abs(S.lean) < 0.001 && !S.to) S.lean = 0;
      if (T) { const g = T; g.t += dt;
        if (!g.hit && g.t >= g.out * OUT) land(g);
        if (!g.hit) { const e = easeOut(clamp(g.t / (g.out * OUT))); g.e = e; g.far = g.from ? 1 : g.was && g.t < 0.024 ? g.was.far * 0.3 : lerp(0.12, 0.97, g.was ? clamp((g.t - 0.012) / (g.out * OUT - 0.012)) : 1 - Math.pow(1 - clamp(g.t / (g.out * OUT)), 1.7)); }
        else { const u = g.t - g.at - (g.load ? STUCK : 0.02); g.far = u <= 0 ? 1 : 1 - Math.pow(clamp(u / g.back), 2); if ((u >= g.back || (!g.load && g.path && u > 0 && g.far * g.path.len < g.path.sb + 20)) && !riders.length) { shut = 0; S.v -= 1.1; S.to = 0; g.far = 0; const load = g.load; T = null; last = load ? { s: g.to.s, sd: g.path ? g.path.sd : 1, load: true } : null; } }
        g.open = Math.max(g.open, g.t < 0.012 ? 0.35 : g.t < 0.03 ? 0.6 : 1); }
      else if (shut >= 0) { shut += dt; if (shut >= (last && last.load ? SHUT : 0.03)) { shut = -1; if (last && last.load) { gulp = 0; if (on.swallow) on.swallow(1, true); } else { bored = 0.8; } last = null; } }
      else if (gulp >= 0) { const was = gulp; gulp += dt; if (was < G.lump[0] && gulp >= G.lump[0]) S.v -= 0.5; if (gulp >= G.bored) { gulp = -1; if (on.gone) on.gone(); } }
      else if (bored > 0) bored -= dt;
      for (const r of riders) { r.t += dt; r.far = Math.max(0, Math.min(r.far - dt / 0.15, T && !T.from && T.far < 0.9 ? T.far * 0.86 : 1)); } const down = riders.filter(r => r.far <= 0.02).length; if (down) { riders = riders.filter(r => r.far > 0.02); if (on.swallow) on.swallow(down, false); }
      eyes(dt);
    }

    // ---------- his eyes. They jump, as eyes do, and in between they stay where they are. It is not worth more than that
    function eyes(dt) {
      const k = unit(), look = q => TOAD.gaze((q.x - x) / k, (q.y - y) / k); let aim, fast = 1;
      if (T) { const e = T.path ? TONGUE.at(T.path, T.far) : T.to; aim = look(T.hit ? e : T.to); S.lids = T.hit ? [0.16, 0.12] : [0.1, 0.04]; S.think = 0.3; }
      else if (shut >= 0 || (gulp >= 0) || bored > 0) { aim = TOAD.BORED; S.lids = [0.3, 0.24]; S.think = 0; S.you = 0; }
      else { S.think -= dt; if (S.think < 0 || !S.aim) { S.you = S.you > 0 ? 0 : Math.random() < 0.16 ? 1 : 0; S.think = S.you ? rnd(1.1, 2.2) : rnd(0.35, 1.1); const q = !S.you && (HIM.see ? HIM.see() : null); S.aim = q ? look(q) : TOAD.BORED; S.lids = q ? (q.y > y - 200 * k ? [0.24, 0.18] : [0.12, 0.06]) : [0.3, 0.24]; if (S.look && Math.random() < 0.3 && dist(S.look, S.aim) > 0.7 && S.blink < 0) S.blink = 0; } aim = S.aim; fast = 1 - Math.pow(0.00002, dt); }
      if (!S.look) S.look = aim.map(q => ({ ...q })); aim.forEach((q, i) => { const o = S.look[i]; o.x += (q.x - o.x) * fast; o.y += (q.y - o.y) * fast; o.p = (o.p || 0) + ((q.p || 0) - (o.p || 0)) * fast; });
      if (S.blink >= 0) { S.blink += dt; if (S.blink > 0.2) S.blink = -1; } else if (!T && gulp < 0 && shut < 0 && bored <= 0 && (S.next -= dt) < 0) { S.blink = 0; S.next = Math.random() < 0.15 ? 0.3 : rnd(2.2, 6.5); }
    }
    const dist = (a, b) => Math.abs(a[0].x - b[0].x) + Math.abs(a[0].y - b[0].y);
    const lid = t => (t < 0 ? 0 : t < 0.034 ? 0.52 : t < 0.1 ? 1 : t < 0.134 ? 0.66 : t < 0.167 ? 0.4 : 0.24);

    function draw(c) {
      const k = unit(), p = pose, br = Math.sin(clock * 1.75), g = gulp; p.lids = S.lids; p.looks = S.look; p.open = 0; p.inside = null; p.wings = p.cheeks = p.gulp = p.lump = 0; p.blink = lid(S.blink); p.lean = S.lean; p.squash = S.sq + (T ? 0 : br * 0.0105); p.pump = !T && shut < 0 && g < 0 && clock % 7.3 > 3.9 ? Math.max(0, Math.sin((clock % 7.3 - 3.9) * 11.6)) : 0; p.bob = T ? 0 : -Math.round((br > 0.35 ? 1 : 0) * Math.max(1, k)); p.full = 0;
      if (T) { p.open = T.open; let t = T.to, far = T.far; if (T.from && !T.hit) { t = { x: lerp(T.from.x, t.x, T.e), y: lerp(T.from.y, t.y, T.e), s: 0 }; far = 1; } else if (T.was && !T.hit && T.t < 0.024) t = T.was.to; T.path = route(t, p.open); T.path.lag = clamp(1.05 - T.t / (T.out * OUT) * 0.8); }
      const load = T && T.load ? { spr: HIM.spr, fit: 1, s: T.to.s, mood: T.t - T.at < STUCK ? 'shock' : 'home', hit: T.t - T.at < 0.012 ? 1 : 0, inside: q => mouthful(q, T.to.s, TOAD.mouth(p.open), T.path.sd) } : null, P = T && T.path;
      if (P) p.inside = q => { q.setTransform(1, 0, 0, 1, 0, 0); TONGUE.draw(q, P, T.far, load, 'in'); for (const r of riders) if (r.far * P.len < P.sb + 34) mouthful(q, r.s, TOAD.mouth(1), P.sd); };
      else if (shut >= 0) { p.open = shut < (last && last.load ? SHUT : 0.03) * 0.4 ? 0.6 : 0.35; if (last && last.load) p.inside = q => { q.setTransform(1, 0, 0, 1, 0, 0); mouthful(q, last.s, TOAD.mouth(p.open), last.sd); }; }
      else if (g >= 0) { p.cheeks = g < 0.07 ? 1 : g < 0.14 ? 0.6 : g < 0.2 ? 0.25 : 0; p.wings = g < G.wing ? 1 : clamp(1 - (g - G.wing) / 0.07); p.gulp = g < 0.03 ? 0 : g < 0.3 ? step(0.03, 0.1, g) : 1 - step(0.3, G.open, g); p.blink = g < 0.016 ? 0.52 : g < G.open ? 1 : g < G.open + 0.034 ? 0.66 : g < G.open + 0.068 ? 0.4 : 0; p.lump = g > G.lump[0] && g < G.lump[1] ? (g - G.lump[0]) / (G.lump[1] - G.lump[0]) : 0; }
      TOAD.draw(c, x, y, size, p);
      if (P) { TONGUE.draw(c, P, T.far, load, 'out'); for (const r of riders) if (r.far * P.len >= P.sb + 34) { const q = TONGUE.fly(P, r.far, r.s * 0.86), n = P.sd > 0 ? 'r' : 'l'; for (const m of ['behind', 'home']) { const s = HIM.spr[m + n]; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(q.z, q.z); c.drawImage(s.c, s.x, s.y); c.restore(); } } }
    }
    // the fly is in the mouth and does not like it
    function mouthful(c, s, m, sd = 1) { const k = unit(), z = s * 0.7, cy = (m.top + m.bottom) / 2 + 2; for (const n of ['behind', 'home']) { const q = HIM.spr[n + (sd > 0 ? 'r' : 'l')]; c.save(); c.translate(x + (4 - S.lean * cy) * k, y + cy * k); c.rotate(-0.12 * sd); c.scale(z, z); c.drawImage(q.c, q.x, q.y); c.restore(); } }
    return { at, lick, poke, step: step2, draw, reset, on, spr: null, see: null, mouth: mouthAt, get busy() { return !!T; }, get tongue() { return T && T.path ? { path: T.path, far: T.far } : null; }, get state() { return { T, gulp, shut, bored, S, riders }; }, get place() { return { x, y, size }; } };
  })();

  /* ================================================================ THE PLAN
     Where everything is in a window of W x H (css pixels). Nothing is stretched: sky, bank, water, leaves and reeds are laid out anew.
     s: how many css pixels a unit of each sheet is just now. tall: a phone held upright ; low: a phone lying on its side ; wide: everything else */
  function plan(W, H) {
    const P = { W, H, others: [], stars: [] }, put2 = (who, x, y, o = {}) => P.others.push({ who, x, y, ...o });
    if (H > W * 1.12) { // he is three quarters as wide as the window and sits low, and the sky is as tall as there is room
      const z = W >= 372 && W <= 436 ? 1 : W / 390, q = W > 560 ? 0.8 : 1, u = v => v * z; P.kind = 'tall'; P.flies = W > 560 ? 10 : 7;
      P.s = { you: 0.58 * z, sky: 0.643 * z * (q < 1 ? 0.72 : 1), land: 0.8 * z * q, pool: 0.60417 * z, crowd: 0.85 * z * q, flies: 0.68 * z * (q < 1 ? 0.76 : 1), words: 0.85 * z * q };
      P.him = { x: W / 2 - u(1), y: H - u(66) }; P.hz = Math.max(H - u(364), H * 0.4); P.moon = { x: W - u(88), y: q < 1 ? Math.min(P.hz * 0.46, u(150)) : clamp(H * 0.212, u(128), u(196)), r: 84 * P.s.sky };
      const b = P.hz, gap = (H - u(66) - b) / u(298); P.land = { treeL: u(-84), treeR: W + u(10), pops: [[W - u(112), 0], [W - u(90), 0]], house: u(31), cow: null, woodL: u(-150), woodR: W + u(150) };
      put2('chair', u(106), b + u(1)); put2('sofa', u(171), b + u(5)); put2('tall', W - u(70), b + u(4)); put2('blue', u(48), b + u(84 * gap)); put2('red', W - u(59), b + u(112 * gap)); put2('singer', u(52), b + u(186 * gap)); put2('bull', W - u(40), b + u(206 * gap));
      P.reeds = { l: u(-7), r: W + u(6), s: 0.8 * z }; P.stars = [[0.05, 0.16, 1], [0.36, 0.15, 0], [0.12, 0.27, 2], [0.045, 0.39, 0], [0.27, 0.31, 1], [0.5, 0.045, 2], [0.4, 0.42, 0], [0.18, 0.47, 1], [0.62, 0.02, 0]];
      P.air = { x0: u(30), x1: W - u(30), y0: u(92), y1: b - u(84) }; P.hud = { x: u(18), y: u(64), w: u(190), h: u(76) }; P.knob = { x: W - u(35), y: u(37) }; }
    else if (H < 520) { // a phone on its side
      const z = clamp(H / 390, 0.8, 1.1), q = z > 0.92 ? 1 : z, u = v => v * q, e = (W - u(844)) / 2; P.kind = 'low'; P.flies = 7;
      P.s = { you: 0.58 * q, sky: 0.643 * q, land: 0.62 * q, pool: 0.60417 * q, crowd: 0.8 * q, flies: 0.66 * q, words: 0.78 * q };
      P.him = { x: W / 2, y: H - u(52) }; P.hz = H - u(222); P.moon = { x: W - u(172), y: clamp(P.hz * 0.44, u(64), u(100)), r: 54 * q }; const b = P.hz;
      P.land = { treeL: u(-6), treeR: W + u(4), pops: [[W - u(118), 0], [W - u(98), 0]], house: u(150) + e * 0.4, cow: u(204) + e * 0.4, woodL: 0, woodR: W };
      put2('chair', W / 2 - u(152), b + u(1)); put2('sofa', W / 2 - u(92), b + u(5)); put2('tall', W / 2 + u(112), b + u(4)); put2('dream', W / 2 + u(168), b + u(5)); put2('blue', u(74), b + u(74)); put2('step', u(196) + e * 0.5, b + u(56)); put2('singer', u(120) + e * 0.3, b + u(168)); put2('sleep', W - u(222) - e * 0.5, b + u(66)); put2('red', W - u(96), b + u(96)); put2('bull', W - u(118) - e * 0.3, b + u(192));
      P.reeds = { l: u(-4), r: W + u(4), s: 0.7 * q }; P.stars = [[0.24, 0.06, 1], [0.31, 0.2, 2], [0.18, 0.26, 0], [0.42, 0.08, 0], [0.36, 0.3, 1]];
      P.air = { x0: u(120), x1: W - u(34), y0: u(34), y1: b - u(26) }; P.hud = { x: u(20), y: u(56), w: u(176), h: u(66) }; P.knob = { x: W - u(36), y: u(35) }; }
    else { // the approved picture in the middle, and more of the pond on both sides of it
      const z = Math.min(H / 800, W / 860), u = v => v * z, WU = W / z, HU = H / z, e = (WU - 840) / 2, dy = HU - 800, L = (x, b) => u(x + e * b), R = (x, b) => W - u(840 - x + e * b); P.kind = 'wide'; P.flies = 10;
      P.s = { you: 0.96 * z, sky: z, land: z, pool: z, crowd: z, flies: 1.06 * z, words: z }; const h0 = 443 + dy * 0.62, b = u(h0), w = y => u(y + dy * (0.62 + 0.38 * (y - 443) / 290)); P.hz = b;
      P.him = { x: W / 2, y: u(702 + dy) }; P.moon = { x: R(664, 0.36), y: u(176 + dy * 0.2), r: 84 * z }; const m = P.moon.x;
      P.land = { treeL: u(e * 0.05), treeR: W, pops: [[m + u(40), 0], [m + u(67), 0]], house: L(57, 0.42), cow: L(135, 0.44), woodL: 0, woodR: W };
      put2('chair', L(231, 0.8), u(h0 + 0.6)); put2('sofa', L(308, 0.8), u(h0 + 7)); put2('dream', R(642, 0.62), u(h0 + 6)); put2('tall', R(564, 0.66), u(h0 + 4)); put2('nap', R(755, 0.12), u(h0 + 8));
      put2('step', L(222, 0.56), w(506)); put2('blue', L(75, 0.2), w(525)); put2('grey', L(80, 0.36), w(623), { pad: 'duo', dx: 54, dy: -4 }); put2('singer', L(187, 0.36), w(619), { pad: 0 }); put2('flat', L(88, 0.12), w(731));
      put2('sleep', R(594, 0.62), w(531)); put2('red', R(724, 0.24), w(562)); put2('bull', R(744, 0.2), w(725)); if (WU > 1100) put2('diver', R(650, 0.62), w(640)); P.others.sort((p, q) => p.y - q.y);
      P.reeds = { l: 0, r: W, s: z }; for (const [x, y, r] of [[13, 24, 1], [150, 14, 0], [316, 24, 2], [336, 96, 0], [14, 118, 1], [176, 124, 2], [216, 150, 0], [60, 140, 0], [286, 140, 1], [232, 112, 0], [132, 156, 0], [338, 52, 0], [420, 30, 1], [402, 118, 0]]) if (y > 92 || x > 300) P.stars.push([x * z / W, y * z / H, r]);
      P.air = { x0: u(230), x1: W - u(60), y0: u(70), y1: b - u(96) }; P.hud = { x: u(26), y: u(74), w: u(330), h: u(104) }; P.knob = { x: W - u(40), y: u(40) }; }
    P.him.size = P.s.you * TOAD.HIGH; return P;
  }

  /* ================================================================ THE POND
     What stands still is laid out once and kept as one picture. In front of it only what moves is drawn. All of it in device pixels */
  const POND = (() => {
    const BAND = '#413f69', WATER = '#35365c'; let P = null, D = 1, W = 0, H = 0, bg = null, set = null, X = {}, others = [], clock = 0, moonNext = 12, moonT = -1;
    const LOOK = { up: 'up', in: 'in' }, at = v => Math.round(v * D);
    // which sheets are large enough for this window. The small ones, if nothing would have to be made larger than it was painted
    const NEED = { you: 1.16, sky: 1.286, land: 1.6, pool: 1.2083, crowd: 1.7, flies: 1.36, words: 1.7 }, MOST = { you: 2.6, sky: 2.7, land: 2.7, pool: 2.7, crowd: 2.7, flies: 2.95, words: 2.7 };
    // the density of the screen, but never so high that anything would have to be made larger than it was painted
    const density = (p, dpr) => Math.min(dpr, 4096 / Math.max(p.W, p.H), ...Object.keys(MOST).map(n => MOST[n] / p.s[n]));
    const which = (p, dpr) => (Object.keys(NEED).every(n => p.s[n] * dpr <= NEED[n] * 1.012) ? 's' : 'l');
    function lay(p, dpr, sheets) {
      P = p; D = dpr; set = sheets; W = Math.round(p.W * D); H = Math.round(p.H * D); X = {}; const f = (n, s = n) => Math.min(1, (p.s[s] * D) / set[n].k);
      TOAD.fit(set.you, p.him.size * D); HIM.spr = SHEETS.cut(set.caught, f('caught', 'you')); X.star = SHEETS.cut(set.star, f('star', 'you')); X.flies = SHEETS.cut(set.flies, f('flies')); X.words = SHEETS.cut(set.words, f('words'));
      const names = Object.keys(set.crowd.at), used = names.filter(n => p.others.some(q => q.who === n.split('.')[0])); X.crowd = SHEETS.cut(set.crowd, f('crowd'), used); X.front = SHEETS.cut(set.water, Math.min(1, (p.reeds.s * D) / set.water.k), ['reedsL', 'reedsR']); X.moon = SHEETS.cut(set.sky, f('sky'), ['moon.shut']); X.pool = SHEETS.cut(set.pool, f('pool'), ['drop0', 'drop1', 'drop2']);
      // a strip that is not long enough goes on as its own mirror image
      const strip = (g, s, x, y) => { put(g, s, x, y); const l = x + s.x, r = l + s.w, o = Math.ceil(6 * p.s.land * D); for (const [need, m] of [[r < W, r - o], [l > 0, l + o]]) if (need) { g.save(); g.translate(2 * m, 0); g.scale(-1, 1); put(g, s, x, y); g.restore(); } };
      const [c, g] = paper(W, H, false); bg = c; g.fillStyle = BAND; g.fillRect(0, 0, W, H); const mx = at(p.moon.x), my = at(p.moon.y), hz = at(p.hz);
      { const s = SHEETS.cut(set.sky, f('sky'), ['rings', 'moon', 'star0', 'star1', 'star2']); put(g, s.rings, mx, my); for (const [x, y, r] of p.stars) if (Math.hypot(x * p.W - p.moon.x, y * p.H - p.moon.y) > p.s.sky * 330) put(g, s['star' + r], at(x * p.W), at(y * p.H)); put(g, s.moon, mx, my); }
      { const n = ['hills', 'hedge', 'bank', 'treeL', 'treeR', 'popA', 'popB', 'house', 'cow'], s = SHEETS.cut(set.land, f('land'), n), l = p.land, x = Math.round(mx - 984 * p.s.land * D), w = SHEETS.cut(set.water, f('water', 'land'), ['woodL', 'woodR', 'woodM', 'road']); strip(g, s.hills, x, hz); strip(g, s.hedge, x, hz); put(g, s.treeL, at(l.treeL), hz); put(g, s.popA, at(l.pops[0][0]), hz); put(g, s.popB, at(l.pops[1][0]), hz); put(g, s.treeR, at(l.treeR), hz);
        g.fillStyle = WATER; g.fillRect(0, hz, W, H - hz); const o = SHEETS.cut(set.pool, f('pool'), ['pools', 'leaf']), hx = at(p.him.x), hy = at(p.him.y); g.save(); g.beginPath(); g.rect(0, hz, W, H - hz); g.clip(); put(g, o.pools, hx, hy - at(8 * p.s.pool)); g.restore();
        for (let q = at(0); q < W; q += Math.round(w.woodM.w * 0.98)) put(g, w.woodM, q, hz); put(g, w.woodL, at(l.woodL), hz); put(g, w.woodR, at(l.woodR), hz); put(g, w.road, mx, hz); strip(g, s.bank, x, hz); if (l.house !== null) put(g, s.house, at(l.house), hz - at(13 * p.s.land)); if (l.cow !== null) put(g, s.cow, at(l.cow), hz - at(12 * p.s.land)); X.leaf = o.leaf; }
      const pads = SHEETS.cut(set.pads, f('pads', 'crowd')); others = p.others.map((q, i) => { const n = q.pad === undefined ? q.who : q.pad; if (n && pads[n]) put(g, pads[n], at(q.x + (q.dx || 0) * p.s.crowd), at(q.y + (q.dy || 0) * p.s.crowd)); return { ...q, X: at(q.x), Y: at(q.y), s: X.crowd[q.who], h: X.crowd[q.who].h, seed: i * 2.3 + 1, look: '', want: '', wait: 0, blink: -1, next: rnd(1, 7), puff: 0, sing: rnd(3, 8), hold: 0 }; });
      put(g, X.leaf, at(p.him.x), at(p.him.y)); HIM.at(at(p.him.x), at(p.him.y), p.him.size * D, Math.min(p.W, p.H * 1.15) * D);
    }
    // the others: they breathe, they blink, and when the tongue goes past they look at it. No more than that
    function step(dt, tip, quiet = 9) {
      clock += dt; for (const q of others) { const S = X.crowd; if ((q.next -= dt) < 0) { q.blink = 0; q.next = rnd(2.5, 8); } if (q.blink >= 0 && (q.blink += dt) > 0.13) q.blink = -1;
        if (tip) { const dx = Math.abs(tip.x - q.X), want = tip.y < q.Y - q.h * 0.6 - dx * 0.55 ? LOOK.up : LOOK.in; q.want = S[q.who + '.' + want] ? want : S[q.who + '.up'] ? 'up' : ''; q.hold = 0.7 + (q.seed % 1) * 0.9; if (!q.look && !q.wait) q.wait = 0.03 + (q.seed * 0.37 % 1) * 0.12; } else if (q.hold > 0 && (q.hold -= dt) <= 0) { q.want = ''; q.wait = 0.05; }
        if (q.wait > 0 && (q.wait -= dt) <= 0) { q.wait = 0; q.look = q.want; } else if (q.look && q.want && q.look !== q.want) q.look = q.want;
        if (q.who === 'singer') { if ((q.sing -= dt) < 0) { q.t = 0; q.sing = rnd(6, 13); } if (q.t >= 0) { q.t += dt; const t = q.t, u = t < 0.3 ? t / 0.3 : t < 1.25 ? 1 - 0.18 * Math.max(0, Math.sin((t - 0.3) * 13)) : 1 - (t - 1.25) / 0.4; q.puff = Math.max(0, Math.min(4, Math.round(u * 4))); if (t > 1.65) { q.t = -1; q.puff = 0; } } } }
      if (moonT >= 0) { moonT += dt; if (moonT > 0.17) moonT = -1; } else if ((moonNext -= dt) < 0 && quiet > 3) { moonNext = rnd(14, 30); moonT = 0; }
    }
    function back(c) { c.drawImage(bg, 0, 0); if (moonT >= 0) put(c, X.moon['moon.shut'], at(P.moon.x), at(P.moon.y)); }
    function crowd(c) {
      const S = X.crowd; c.imageSmoothingEnabled = false; for (const q of others) { const br = Math.sin(clock * (1.5 + (q.seed % 1) * 0.5) + q.seed * 2), k = 1 + 0.012 * br, name = q.who; c.setTransform(1 - 0.004 * br, 0, 0, k, q.X, q.Y); put(c, q.s); if (q.puff) put(c, S[name + '.p' + q.puff]); const e = q.blink >= 0 && S[name + '.shut'] ? S[name + '.shut'] : q.look ? S[name + '.' + q.look] : null; if (e) put(c, e); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; }
    function front(c) { put(c, X.front.reedsL, at(P.reeds.l), H); put(c, X.front.reedsR, at(P.reeds.r), H); }
    const spot = who => { const q = others.find(o => o.who === who); return q; };
    return { which, density, lay, step, back, crowd, front, spot, get X() { return X; }, get P() { return P; }, get D() { return D; }, get others() { return others; }, get size() { return [W, H]; }, drop: () => { bg = null; others = []; X = {}; set = null; }, wink: () => (moonT = 0) };
  })();

  /* ================================================================ THE FLIES
     Each kind has a manner of its own. In css pixels ; u: how large everything is just now */
  const FLIES = (() => {
    let list = [], P = null, u = 1, t = 0, due = []; const KIND = ['a', 'g', 'b', 'i', 'o', 'n', 'm', 'c', 'e', 'j'], NEAR = 34;
    // where a fly may hang about: in the air, but not behind the number, the button or the Moon, and not in front of his face
    function free(x, y, room = 0) { const a = P.air, h = P.hud, r = room + 26 * u; if (x < a.x0 || x > a.x1 || y < a.y0 || y > a.y1) return false; if (x < h.x + h.w + r && y < h.y + 14 * u + r) return false; if (Math.hypot(x - P.knob.x, y - P.knob.y) < 30 * u + r) return false; return Math.hypot(x - P.moon.x, y - P.moon.y) > P.moon.r + r * 0.7; }
    function home(f) { let best = null, far = -1; for (let i = 0; i < 26; i++) { const x = rnd(P.air.x0, P.air.x1), y = rnd(P.air.y0, P.air.y1); if (!free(x, y)) continue; let d = 1e9; for (const o of list) if (o !== f) d = Math.min(d, Math.hypot((o.hx ?? o.x) - x, ((o.hy ?? o.y) - y) * 1.15)); if (d > far) { far = d; best = [x, y]; } if (d > 120 * u) break; } if (!best) best = [P.W * 0.45, (P.air.y0 + P.air.y1) / 2]; [f.hx, f.hy] = best; }
    function make(n, first) { const side = Math.random() < 0.5 ? -1 : 1, f = { n, z: 1, x: 0, y: 0, vx: 0, vy: 0, t: rnd(0, 9), rot: 0, flip: 1, state: 'fly', next: rnd(3, 7), beat: rnd(0, 4), dir: side, sit: null, a: rnd(0, 6), kick: 0 }; home(f); if (first) { f.x = f.hx; f.y = f.hy; } else { const top = Math.random() < 0.3; f.x = top ? clamp(f.hx + rnd(-90, 90), 0, P.W) : side < 0 ? -40 * u : P.W + 40 * u; f.y = top ? -40 * u : f.hy + rnd(-60, 40) * u; f.enter = 1; } if (n === 'g') { const p = perch(f); if (p) { f.sit = p; if (first) { f.state = 'sit'; f.stay = rnd(6, 11); } } } return f; }
    // somebody's head. The chairman's first of all: he knows that there is a fly on it
    const HEAD = { chair: [-2, -112, 0.58], sofa: [44, -120, 0.58], tall: [8, -156, 0.57], bull: [0, -122, 0.645], red: [6, -112, 0.74], blue: [8, -124, 0.54] };
    function perch(f) { const c = Object.keys(HEAD).filter(n => POND.spot(n) && !(f.sat === n)); const n = !f.sat && c.includes('chair') ? 'chair' : pick(c); f.sat = n; return n; }
    const headOf = n => { const q = POND.spot(n), [dx, dy, s] = HEAD[n]; return [q.x + dx * s * P.s.crowd, q.y + dy * s * P.s.crowd]; };
    function start(p, n) { P = p; u = p.s.flies / 0.68; due = []; list = []; for (const k of KIND.slice(0, n)) list.push(make(k, true)); t = 0; }

    function step(dt) {
      t += dt; for (const d of due) d.t -= dt; for (const d of due.filter(d => d.t <= 0)) list.push(make(d.n)); due = due.filter(d => d.t > 0);
      const him = { x: P.him.x, y: P.him.y - 150 * P.s.you, a: 190 * P.s.you, b: 150 * P.s.you };
      for (const f of list) { f.t += dt; f.beat += dt * 30; if (f.state === 'seen') { f.fright += dt; continue; }
        if (f.state === 'sit') { const [x, y] = headOf(f.sit); f.x = x; f.y = y; f.vx = f.vy = 0; f.rot = 0; if ((f.stay -= dt) < 0) { f.state = 'fly'; f.sit = null; f.next = rnd(2.5, 5); home(f); f.vy = -150 * u; } continue; }
        // where it wants to be just now, and how badly
        let tx = f.hx, ty = f.hy, pull = 3.4, top = 95 * u, rot = 0; const s = Math.sin, w = f.t; f.next -= dt;
        if (f.enter) { top = 330 * u; pull = 6; if (Math.hypot(f.x - tx, f.y - ty) < 60 * u) f.enter = 0; }
        else if (f.sit) { [tx, ty] = headOf(f.sit); ty -= 2 * u; top = 130 * u; pull = 5; if (Math.hypot(f.x - tx, f.y - ty) < 7 * u) { f.state = 'sit'; f.stay = rnd(6, 12); continue; } }
        else if (f.n === 'a') { tx += 7 * u * s(w * 1.3); ty += 5 * u * s(w * 2.1); if (f.next < 0) { home(f); f.next = rnd(5, 9); } top = 70 * u; }
        else if (f.n === 'g') { tx += 26 * u * s(w * 1.7); ty += 14 * u * s(w * 2.6); if (f.next < 0) { f.sit = perch(f); } top = 120 * u; }
        else if (f.n === 'b') { tx = f.dir > 0 ? (Math.abs(f.hy - P.moon.y) < P.moon.r + 24 * u ? P.moon.x - P.moon.r - 34 * u : P.air.x1 - 8 * u) : P.air.x0 + 8 * u; ty = f.hy + 9 * u * s(w * 3.1); if (Math.abs(f.x - tx) < 26 * u) { f.dir *= -1; let far = -1, best = f.hy; for (let i = 0; i < 9; i++) { const y = lerp(P.air.y0 + 60 * u, P.air.y1, (i + Math.random()) / 9); let d = 1e9; for (const o of list) if (o !== f) d = Math.min(d, Math.abs((o.hy || o.y) - y)); if (d > far) { far = d; best = y; } } f.hy = best; } top = 78 * u; pull = 2.4; rot = f.vy / (160 * u); }
        else if (f.n === 'i') { tx += (s(w * 0.9) > 0.93 ? 12 : 0) * u; ty += 2.4 * u * s(w * 2.3); if (f.next < 0) { home(f); f.next = rnd(7, 12); } top = 60 * u; pull = 5; rot = 0.07 * s(w * 0.8); }
        else if (f.n === 'o') { const r = 25 * u; f.a += dt * 3.9; tx += r * Math.cos(f.a) * f.dir; ty += r * s(f.a); pull = 14; top = 190 * u; rot = (f.a + Math.PI / 2 * 0) * f.dir + Math.PI * 0.5 * f.dir; if (f.next < 0) { home(f); f.next = rnd(6, 10); f.dir *= -1; } }
        else if (f.n === 'n') { if (!f.up) { f.hy += 13 * u * dt; if (f.hy > P.air.y1 + 26 * u || f.next < 0) { f.up = 1; f.hy = clamp(f.hy - rnd(70, 130) * u, P.air.y0 + 20 * u, P.air.y1); f.hx = clamp(f.hx + rnd(-60, 60) * u, P.air.x0, P.air.x1); f.next = rnd(4, 8); } top = 30 * u; } else { f.beat += dt * 26; top = 170 * u; pull = 7; if (Math.abs(f.y - ty) < 6 * u) f.up = 0; } tx += 3 * u * s(w * 1.1); rot = f.up ? -0.2 : 0.1; }
        else if (f.n === 'm') { if ((f.kick -= dt) < 0) { f.kick = rnd(0.35, 0.8); f.jx = rnd(-34, 34) * u; f.jy = rnd(-22, 22) * u; } tx += f.jx || 0; ty += f.jy || 0; pull = 9; top = 150 * u; f.beat += dt * 12; if (f.next < 0) { home(f); f.next = rnd(5, 9); } }
        else if (f.n === 'c') { const q = (w * 0.23) % 1, d = f.dir; tx = f.hx + d * (q < 0.72 ? lerp(-46, 46, q / 0.72) : lerp(46, -46, (q - 0.72) / 0.28)) * u; ty = f.hy + (q < 0.72 ? lerp(34, -34, q / 0.72) : lerp(-34, 34, (q - 0.72) / 0.28)) * u; pull = 6; top = 230 * u; rot = q < 0.72 ? -0.1 * d : 0.42 * -d * -1; if (f.next < 0) { home(f); f.next = rnd(9, 14); } }
        else if (f.n === 'e') { tx += 16 * u * s(w * 0.7); ty += 8 * u * s(w * 1.6); rot = -0.1 + 0.08 * s(w * 0.7); if (f.next < 0) { home(f); f.next = rnd(5, 10); } top = 66 * u; }
        else { tx += 18 * u * s(w * 0.42); ty += 7 * u * s(w * 0.9); rot = 0.24 * s(w * 0.6); if (f.next < 0) { home(f); f.next = rnd(10, 16); } top = 26 * u; }
        if (!f.sit) { tx = clamp(tx, P.air.x0 - 6 * u, P.air.x1 + 6 * u); ty = Math.max(ty, P.air.y0 - 30 * u); }
        const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(top, d * pull), k = Math.min(1, dt * (f.n === 'm' || f.n === 'o' ? 12 : 5)); f.vx += ((dx / d) * sp - f.vx) * k; f.vy += ((dy / d) * sp - f.vy) * k;
        // room for a thumb between any two of them, and nobody flies in front of his face
        { const ex = f.x - P.moon.x, ey = f.y - P.moon.y, q = Math.hypot(ex, ey) || 1, need = P.moon.r + 16 * u; if (q < need && !f.enter) { f.vx += (ex / q) * 260 * u * dt; f.vy += (ey / q) * 260 * u * dt; } }
        for (const o of list) if (o !== f && !(f.sit && o.state !== 'sit')) { const ex = f.x - o.x, ey = f.y - o.y, q = Math.hypot(ex, ey) || 1, need = (o.state === 'sit' ? 66 : 62) * u; if (q < need) { const g = (1 - q / need) * 900 * u * dt; f.vx += (ex / q) * g; f.vy += (ey / q) * g; } }
        const hx = (f.x - him.x) / him.a, hy = (f.y - him.y) / him.b, r = Math.hypot(hx, hy); if (r < 1) { f.vx += (hx / (r || 1)) * 700 * u * dt; f.vy += (hy / (r || 1) - 0.4) * 700 * u * dt; }
        f.x += f.vx * dt; f.y += f.vy * dt; if (f.n === 'o') f.rot = rot; else f.rot += (rot - f.rot) * Math.min(1, dt * 7); const face = f.n === 'c' ? -1 : 1; if (f.n !== 'o' && f.n !== 'a' && f.n !== 'i' && f.n !== 'j' && f.n !== 'c' && Math.abs(f.vx) > 14 * u) f.flip = Math.sign(f.vx) * face; if (f.n === 'c') f.flip = f.dir; }
    }
    // the nearest one within reach of a thumb
    function under(x, y) { let b = null, d0 = NEAR; for (const f of list) { if (f.state === 'seen') continue; const d = Math.hypot(f.x - x, f.y - y); if (d <= d0) { d0 = d; b = f; } } return b; }
    const see = f => { f.state = 'seen'; f.fright = 0; f.was = f.sit; }, gone = f => { list = list.filter(o => o !== f); due.push({ n: f.n, t: 1 }); };
    function draw(c, D, S) { for (const f of list) { const seen = f.state === 'seen', n = f.state === 'sit' || (seen && f.was && f.sit) ? (seen ? 'sits' : 'sit' + (Math.sin(f.t * 2.1) > -0.35 && Math.floor(f.t * 11) % 2 ? 1 : 0)) : seen ? f.n + 's' : f.n + [1, 0, -1, 0][Math.floor(f.beat) % 4], s = S[n] || S[f.n + '0'], x = Math.round((f.x + (seen ? Math.sin(f.fright * 190) * 1.2 : 0)) * D), y = Math.round(f.y * D); if (Math.abs(f.rot) < 0.03) { c.setTransform(f.flip, 0, 0, 1, x, y); c.imageSmoothingEnabled = false; } else { const q = Math.cos(f.rot), r = Math.sin(f.rot); c.setTransform(q * f.flip, r * f.flip, -r, q, x, y); c.imageSmoothingEnabled = true; } put(c, s); } c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; }
    return { start, step, draw, under, see, gone, NEAR, get list() { return list; }, make, move: p => { P = p; u = p.s.flies / 0.68; for (const f of list) { home(f); if (!f.sit) { f.x = clamp(f.x, 0, p.W); f.y = clamp(f.y, 0, p.air.y1); } } }, drop: () => { list = []; due = []; } };
  })();

  /* ================================================================ THE NUMBER, the +1, the star, the button */
  const HUD = (() => {
    let n = 0, cv = null, at = { x: 0, y: 0 }, bump = 9, stars = [], pops = [], drops = [];
    function write(P, D, W, adv, k) { const t = n.toLocaleString('en-US'), word = W[n === 1 ? 'fly' : 'flies'], fx = k; let w = 0; for (const ch of t) w += adv[ch] * fx; const h = W.a0.h, [c, g] = paper(w + word.w + 30 * fx, h * 1.6); let x = 14, y = Math.round(h * 1.25), last = ''; for (const ch of t) { const s = ch === ',' ? W.comma : W[(ch === last ? 'b' : 'a') + ch]; put(g, s, Math.round(x), y); last = ch === last ? '' : ch; x += adv[ch] * fx; } put(g, word, Math.round(x + 3 * fx), y); cv = c; at = { x: Math.round(P.hud.x * D) - 14, y: Math.round(P.hud.y * D) - y, w: x + word.w, h }; }
    return { get n() { return n; }, set n(v) { n = v; cv = null; }, more() { n++; cv = null; bump = 0; }, star: (x, y, s) => stars.push({ x, y, s, t: -1, a: rnd(-0.5, 0.5) }), pop: (x, y) => { if (pops.length > 12) pops.shift(); pops.push({ x, y, t: 0 }); }, drip: (x, y) => { if (drops.length < 8) drops.push({ x, y, t: 0 }); },
      step(dt) { bump += dt; for (const l of [stars, pops, drops]) for (const q of l) q.t = q.t < 0 ? 0 : q.t + dt; stars = stars.filter(q => q.t < 0.049); pops = pops.filter(q => q.t < 0.8); drops = drops.filter(q => q.t < 0.7); },
      low(c, S) { for (const q of drops) put(c, S['drop' + Math.min(2, Math.floor(q.t / 0.2))], q.x, q.y); },
      stars(c, S) { for (const q of stars) { const s = S['s' + Math.min(2, Math.floor(q.t / 0.0165))]; c.setTransform(q.s * Math.cos(q.a), q.s * Math.sin(q.a), -q.s * Math.sin(q.a), q.s * Math.cos(q.a), q.x, q.y); put(c, s); } c.setTransform(1, 0, 0, 1, 0, 0); },
      draw(c, P, D, W, adv, k, loud) { if (!cv) write(P, D, W, adv, k); const b = bump < 0.09 ? 1 + 0.07 * Math.sin((bump / 0.09) * Math.PI) : 1; if (b === 1) c.drawImage(cv, at.x, at.y); else { const px = at.x + 14, py = Math.round(P.hud.y * D); c.setTransform(b, 0, 0, b, px - px * b, py - py * b); c.drawImage(cv, at.x, at.y); c.setTransform(1, 0, 0, 1, 0, 0); }
        for (const q of pops) { const e = 1 - Math.pow(1 - q.t / 0.8, 2.2); c.globalAlpha = q.t > 0.62 ? (0.8 - q.t) / 0.18 : 1; put(c, W.plus, q.x, Math.round(Math.max(W.plus.h + 4, q.y - e * 46 * D * P.s.flies))); } c.globalAlpha = 1; put(c, loud ? W.loud : W.quiet, Math.round(P.knob.x * D), Math.round(P.knob.y * D)); },
      drop() { cv = null; stars = []; pops = []; drops = []; } };
  })();

  /* ================================================================ THE PAGE */
  let live = null; // whatever is running: everything that has to be stopped again hangs on this
  function start(canvas, base = 'sheets/') {
    stop(); const L = (live = { on: true, raf: 0, off: [], loud: true, most: 3 }), c = canvas.getContext('2d', { alpha: false }), ptr = { x: 0, y: 0, in: false, down: false, mouse: false, t: -9 }; let last = 0, now = 0, ready = false, kept = null, P = null, D = 1, slow = 0; // slow: how many of the last frames came late
    const box = () => { const r = canvas.getBoundingClientRect(); return [Math.max(120, r.width || innerWidth), Math.max(120, r.height || innerHeight)]; };
    async function size() {
      const [w, h] = box(), p = plan(w, h), d = POND.density(p, Math.min(window.devicePixelRatio || 1, L.most)), which = POND.which(p, d), sheets = kept && kept.which === which ? kept.sheets : await SHEETS.load(base, which); if (!L.on || live !== L) return; const [w2, h2] = box(); if (Math.abs(w2 - w) > 0.5 || Math.abs(h2 - h) > 0.5) return size();
      kept = { which, sheets }; P = p; D = d; POND.lay(p, d, sheets); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); HUD.n = HUD.n; if (!ready) { FLIES.start(p, p.flies); ready = true; last = performance.now(); } else FLIES.move(p); paint();
      if (!L.raf) L.raf = requestAnimationFrame(tick);
    }
    // ---------- what he hears about
    Object.assign(HIM.on, { hit: q => { if (!q.fly) { SOUND.play('miss', q.x / canvas.width); return; } FLIES.gone(q.fly); HUD.more(); HUD.star(q.x, q.y, 1); HUD.pop(q.x, Math.round(q.y - (ptr.mouse ? 26 : 44) * D)); SOUND.play('lick', q.x / canvas.width); }, leave: (q, out, on) => SOUND.play('flick', q.x / canvas.width, out, on), swallow: () => SOUND.play('glp', 0.5), gone: () => {} });
    // what there is to look at: a finger, or else the nearest fly. He does not change his mind every moment
    let dear = null, asked = -9; HIM.see = () => { if (ptr.in && (ptr.down || now - ptr.t < 1.6)) return { x: ptr.x * D, y: ptr.y * D }; if (!dear || !FLIES.list.includes(dear) || Math.random() < 0.25) { dear = null; let b = 1e9; for (const f of FLIES.list) { const d = Math.hypot(f.x - P.him.x, f.y - P.him.y) * (f.state === 'sit' ? 1.6 : 1); if (d < b) { b = d; dear = f; } } } return dear ? { x: dear.x * D, y: dear.y * D } : null; };

    function tap(x, y) {
      asked = now;
      if (Math.hypot(x - P.knob.x, y - P.knob.y) < Math.max(26, 26 * P.s.words)) { L.loud = !L.loud; SOUND.mute(!L.loud); return; }
      const f = FLIES.under(x, y); if (f) { FLIES.see(f); HIM.lick({ x: Math.round(f.x * D), y: Math.round(f.y * D), s: clamp(sizeOf() * kept.sheets.flies.more.z[f.n], 0.68, 1.12), fly: f }); return; }
      const k = P.s.you, ux = (x - P.him.x) / k, uy = (y - P.him.y) / k; if (y > P.hz + 8 || (Math.abs(ux) < 170 && uy > -262)) { if (Math.abs(ux) > 250 || uy > 40 || uy < -240) { HUD.drip(Math.round(x * D), Math.round(y * D)); SOUND.play('tick', x / P.W); } else HIM.poke(); return; }
      HIM.lick({ x: Math.round(x * D), y: Math.round(y * D), s: 0, fly: null }); }
    const sizeOf = () => clamp((P.s.flies / P.s.you) * 0.76, 0.72, 1.05);
    const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, hear = (el, k, f, o) => { el.addEventListener(k, f, o); L.off.push(() => el.removeEventListener(k, f, o)); };
    hear(canvas, 'pointerdown', e => { if (e.button > 0) return; e.preventDefault(); SOUND.wake(); if (!ready) return; [ptr.x, ptr.y] = at(e); ptr.mouse = e.pointerType === 'mouse'; ptr.down = ptr.in = true; ptr.t = now; tap(ptr.x, ptr.y); });
    hear(canvas, 'pointermove', e => { [ptr.x, ptr.y] = at(e); ptr.mouse = e.pointerType === 'mouse'; ptr.in = true; ptr.t = now; }); const up = e => { ptr.down = false; SOUND.wake(); if (e.pointerType !== 'mouse') ptr.t = Math.min(ptr.t, now - 0.9); }; hear(canvas, 'pointerup', up); hear(canvas, 'pointercancel', up); hear(canvas, 'pointerleave', () => { ptr.in = ptr.down; }); hear(canvas, 'contextmenu', e => e.preventDefault()); hear(canvas, 'touchstart', e => e.preventDefault(), { passive: false });
    const first = () => size().catch(e => console.error('ink: the sheets did not come from ' + base, e)); let again = 0; const resized = () => { clearTimeout(again); again = setTimeout(first, 60); }; hear(window, 'resize', resized); if (window.ResizeObserver) { const o = new ResizeObserver(() => { if (ready) { const [w, h] = box(); if (Math.abs(w - P.W) > 0.5 || Math.abs(h - P.H) > 0.5) resized(); } }); o.observe(canvas); L.off.push(() => o.disconnect()); } L.off.push(() => clearTimeout(again));
    hear(document, 'visibilitychange', () => { last = performance.now(); SOUND.sleep(document.hidden); });

    function step(dt) { now += dt; HIM.step(dt); const g = HIM.tongue; FLIES.step(dt); POND.step(dt, g && g.far > 0.2 ? TONGUE.at(g.path, g.far) : null, now - asked); HUD.step(dt); }
    function paint() { const X = POND.X; c.setTransform(1, 0, 0, 1, 0, 0); POND.back(c); HUD.low(c, X.pool); POND.crowd(c); FLIES.draw(c, D, X.flies); HUD.stars(c, X.star); HIM.draw(c); POND.front(c); HUD.draw(c, P, D, X.words, kept.sheets.words.more.adv, P.s.words * D, L.loud); }
    function tick(t) { if (!L.on) return; L.raf = requestAnimationFrame(tick); let dt = Math.min(0.1, Math.max(0, (t - last) / 1000)); last = t; if (!ready || !dt) return; if (D > 2 && L.most > 2 && now > 1) { slow = slow * 0.96 + (dt > 0.021 ? 0.04 : 0); if (slow > 0.6) { L.most = 2; first(); } } const n = Math.ceil(dt / 0.034 - 0.01) || 1; for (let i = 0; i < n; i++) step(dt / n); paint(); }
    let early = 0; const tune = () => { early = setTimeout(() => { if (SOUND.next()) tune(); }, 420); }; tune(); L.off.push(() => clearTimeout(early));
    L.probe = { step, paint, tap, get P() { return P; }, get D() { return D; }, c, ptr }; first();
  }
  function stop() { const L = live; if (!L) return; live = null; L.on = false; cancelAnimationFrame(L.raf); for (const f of L.off) f(); L.off = []; for (const k in HIM.on) delete HIM.on[k]; HIM.see = null; HIM.reset(); FLIES.drop(); HUD.n = 0; HUD.drop(); POND.drop(); SOUND.stop(); }

  /* ================================================================ THE SOUND
     Lifted out of the game (js/audio.js and js/sounds.js): the mixer, the little room it is in, and the three sounds of a catch. Nothing is recorded. It is put together beforehand without a sound, and the first tap switches it on */
  const SOUND = (() => {
    const DAY = [0, 2, 4, 7, 9], ROOT = 73.42, deg = d => { d = Math.round(d); return DAY[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5); }, hz = n => ROOT * Math.pow(2, n / 12), at = d => hz(deg(d) + 24);
    let ctx = null, bus = null, rush = null, off = false, waiting = [], left = -9, landed = -9, swallowed = -9, said = 5, streak = 0, lately = {};
    // three small steps, so that nobody has to wait for them: the mixer, a second of noise, the room (noise that dies away and gets duller as it goes)
    const STEPS = [() => { const C = window.AudioContext || window.webkitAudioContext; ctx = new C({ latencyHint: 'interactive' }); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18; comp.connect(ctx.destination); const master = gain(comp, 0.55); bus = { master, sfx: gain(master, 0.8) }; ctx.onstatechange = late; },
      () => { rush = ctx.createBuffer(1, Math.floor(ctx.sampleRate), ctx.sampleRate); const b = rush.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; },
      () => { const rate = ctx.sampleRate, n = Math.floor(rate * 0.6), B = ctx.createBuffer(2, n, rate), a = 1 - Math.exp((-2 * Math.PI * 2600) / rate); for (let k = 0; k < 2; k++) { const x = B.getChannelData(k); let y = 0, e = 1; const f = Math.exp(-6.9 / n); for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * a * (1 - (0.6 * i) / n); x[i] = y * e; e *= f; } } const v = ctx.createConvolver(); v.buffer = B; bus.sfx.connect(gain(v, 0.5)); v.connect(gain(bus.master, 0.42)); }], gain = (to, v = 1) => { const g = ctx.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
    let done = 0; const next = () => { if (done > 2 || done < 0) return false; try { STEPS[done](); done++; } catch (e) { ctx = done ? ctx : null; done = -1; } return done > 0 && done < 3; };
    const ready = () => { while (done >= 0 && done < 2) next(); return !!ctx && done > 1; }; // what a sound cannot do without
    const shape = (p, t, a, h, e, l) => { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(l, a); p.setValueAtTime(l, h); p.exponentialRampToValueAtTime(l / 1000, e); }, path = (q, t, l) => l.forEach(([ms, f], i) => (i ? q.exponentialRampToValueAtTime(Math.max(1, f), t + ms / 1000) : q.setValueAtTime(f, t + ms / 1000)));
    // something struck, and the same for noise. a, h, d: ms to come, to stay and to go ; l how loud
    function hit(d, t, o) { if (!(o.l > 0.0004)) return; const s = ctx.createOscillator(), g = ctx.createGain(), a = t + (o.a || 1) / 1000, h = a + (o.h || 0) / 1000, e = h + o.d / 1000; s.type = o.type || 'sine'; path(s.frequency, t, typeof o.f === 'number' ? [[0, o.f]] : o.f); shape(g.gain, t, a, h, e, o.l); s.connect(g); g.connect(d); s.start(t); s.stop(e + 0.005); }
    function grit(d, t, o) { if (!(o.l > 0.0004)) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), a = t + (o.a || 0.5) / 1000, h = a + (o.h || 0) / 1000, e = h + o.d / 1000; s.buffer = rush; s.loop = true; f.type = 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, t); if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, e); shape(g.gain, t, a, h, e, o.l); s.connect(f); f.connect(g); g.connect(d); s.start(t, Math.random()); s.stop(e + 0.005); }
    function tone(d, t, type, pitch, loud, dull) { const o = ctx.createOscillator(), g = ctx.createGain(); let n = o; o.type = type; path(o.frequency, t, pitch); g.gain.setValueAtTime(0.0001, t); for (const [s, l] of loud) g.gain.linearRampToValueAtTime(Math.max(0.0001, l), t + s); if (dull) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 4; path(f.frequency, t, dull); o.connect(f); n = f; } n.connect(g); g.connect(d); o.start(t); o.stop(t + loud[loud.length - 1][0] + 0.02); }
    // the note counts tongues in eights: seven of them wander, and the eighth comes home
    const WAYS = [[0, 1, 2, 1, 3, 2, 1, 0], [0, 2, 1, 3, 2, 4, 2, 0], [2, 1, 0, 1, 2, 3, 1, 0], [4, 3, 2, 3, 1, 2, 1, 0], [0, 1, 3, 2, 4, 3, 1, 0], [3, 2, 3, 1, 2, 0, 1, 0], [2, 3, 4, 3, 2, 1, 2, 0], [1, 2, 0, 1, 3, 1, 2, 0], [0, -1, 0, 2, 1, 3, 2, 0], [4, 2, 3, 1, 2, 1, -1, 0]]; let turn = 0, way = 0, was = 0;
    function tune(n) { if (n < was || n < 2) turn = 0; was = n; const i = turn % 8, p = Math.floor(turn / 8) % 6, to = [5, 5, 7, 7, 8, 10][p]; if (!i) way = (way + 1 + Math.floor(Math.random() * 9)) % 10; turn++; return { d: p > 3 ? to - WAYS[way][i] : to + WAYS[way][i], home: i === 7 }; }
    const SFX = {
      flick(d, t, o) { const ms = Math.round((o.out || 0.08) * 1000), v = (o.on ? 0.6 : 1) * (t - left < 0.25 ? 0.4 : 1); left = t; hit(d, t, { f: [[0, 430], [16, 820]], a: 1, d: 34, l: 0.16 * v }); grit(d, t + 0.002, { f: 650, f1: 2900, q: 1.5, a: ms * 0.75, d: ms * 0.5 + 18, l: 0.36 * v }); },
      lick(d, t) { streak = t - landed < 1.8 ? streak + 1 : 1; landed = t; const w = tune(streak), f = at(w.d), v = rnd(0.94, 1.06), b = rnd(1500, 2100); said = w.d; grit(d, t, { f: rnd(3500, 4300), f1: 2500, q: 0.8, a: 0.4, d: 17, l: 0.52 * v }); hit(d, t, { f: [[0, f * 2.1], [13, f], [150, f * 0.95]], a: 1.2, h: 9, d: 175, l: 0.46 * v }); hit(d, t, { type: 'triangle', f: [[0, f * 3.6], [9, f * 2]], a: 0.8, d: 60, l: 0.095 * v }); hit(d, t + 0.008, { f: [[0, b], [22, b * 1.8]], a: 1, d: 30, l: 0.13 * v }); hit(d, t + rnd(0.024, 0.038), { f: [[0, b * 1.5], [18, b * 2.5]], a: 1, d: 24, l: 0.08 * v });
        if (w.home) { hit(d, t, { type: 'triangle', f: f / 2, a: 2, h: 15, d: 380, l: 0.24 * v }); hit(d, t + 0.004, { f: f * 2, a: 2, d: 300, l: 0.06 * v }); } },
      // down it goes: the same note, folded into a throat
      glp(d, t) { let x = hz(deg(said) + 12); while (x > 560) x /= 2; while (x < 280) x *= 2; const v = t - swallowed < 0.35 ? 0.6 : 1; swallowed = t; tone(d, t, 'sawtooth', [[0, x * 1.2], [34, x * 0.7], [100, x * 1.5]], [[0.005, 0.17 * v], [0.03, 0.05 * v], [0.058, 0.15 * v], [0.115, 0]], [[0, 900], [34, 560], [100, 1700]]); hit(d, t + 0.092, { f: [[0, x * 2], [24, x * 3.4]], a: 1, d: 30, l: 0.09 * v }); },
      miss(d, t) { hit(d, t, { type: 'triangle', f: [[0, 360], [55, 250]], a: 2, d: 90, l: 0.42 }); grit(d, t, { f: 1500, f1: 700, q: 1.1, a: 1, d: 45, l: 0.62 }); },
      tick(d, t) { tone(d, t, 'triangle', [[0, 900], [20, 600]], [[0.002, 0.2], [0.03, 0]]); } }, GAP = { flick: 0.05, lick: 0.045, glp: 0.16, miss: 0.05, tick: 0.03 };
    function out(pan) { if (!ctx.createStereoPanner || Math.abs(pan) < 0.06) return bus.sfx; const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -0.8, 0.8); p.connect(bus.sfx); return p; }
    function now(name, x, a, b, t) { const gap = GAP[name], last = lately[name] ?? -9; if (t - last < gap) { if (name !== 'lick' || last - t > 0.09) return; t = last + gap; } lately[name] = t; SFX[name](out(x * 1.2 - 0.6), t, { out: a, on: b }); }
    // the first tap is what switches it on, and that takes a moment. The first fly is not to be lost in it
    const clock = () => performance.now() / 1000, late = () => { if (!ctx || ctx.state !== 'running') return; const l = waiting.filter(q => clock() - q[4] < 1.2); waiting = []; for (const q of l) now(q[0], q[1], q[2], q[3], ctx.currentTime + 0.01 + q[4] - l[0][4]); };
    return {
      ready, next, play(name, x = 0.5, a, b) { if (off || !ctx || done < 2) return; if (ctx.state === 'running') now(name, x, a, b, ctx.currentTime + 0.004); else { waiting.push([name, x, a, b, clock()]); if (waiting.length > 8) waiting.shift(); } },
      wake() { if (off || !ready()) return; if (ctx.state !== 'running') ctx.resume().then(late, () => {}); },
      mute(m) { off = m; if (!ctx) return; bus.master.gain.setTargetAtTime(m ? 0 : 0.55, ctx.currentTime, 0.02); if (!m) this.wake(); },
      sleep(hidden) { if (ctx && !off && ctx.state !== 'closed') (hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); },
      stop() { if (ctx) { ctx.onstatechange = null; ctx.close().catch(() => {}); } ctx = bus = rush = null; done = 0; waiting = []; off = false; streak = 0; lately = {}; left = landed = swallowed = -9; }, get ctx() { return ctx; } };
  })();

  // ---------------------------------------------------------------- for the test bench only: it asks for these, the page never does
  const parts = { SHEETS, TOAD, TONGUE, HIM, POND, FLIES, HUD, SOUND, plan, paper, put, get live() { return live; } };
  if (window.INK_BENCH) window.INK_BENCH(parts);
  return { start, stop };
})();
