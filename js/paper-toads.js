/* Toadal Eclipse: the animals, out of paper. toads.js asks here first; whoever has no sheet yet is painted by hand there.
   Nothing in here does anything unless there is a table of sheets (sheets.js, TE.sheets.any).

   There are two kinds of animal. You are a large one, and so is every kind you can be: that one is put together out of a dozen pieces in every
   frame, and its mouth, its lids and its stomach go by themselves. Everybody else is one picture. Whatever he is doing, there is a picture of it.

   Nothing is said here about any one kind. What there is of somebody, and where, stands in the table (sheet-table.js): things by their names
   (common.P.rest, you.L.head), and a row for each in casts. So a kind that has just been cut turns up by itself. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    P = (TE.paperToads = {}),
    T = () => TE.sheetTable,
    TAU = Math.PI * 2,
    D = Math.PI / 180,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) });

  /* ---------- what there is of whom ---------- */
  const sheetOf = id => (T().things[id] || {}).in,
    // the sheet on which the large one is, if it can be played as
    largeSheet = id => sheetOf(id + '.L.body') || sheetOf(id + '.L.rest'),
    smallSheet = id => sheetOf(id + '.P.rest') || sheetOf(id + '.far'),
    names = new Map();
  // Is there such a picture, by its name? A sheet gives the first one for a name it does not know.
  function has(id, frame) {
    if (!TE.sheets.has(id)) return false;
    let q = names.get(id);
    if (!q) names.set(id, (q = new Set(T().things[id].names || [])));
    return frame === undefined || q.has(frame);
  }
  // The first large one, whoever sits in the pond already, and the toad that everybody has first. After that a sheet is fetched when somebody
  // shows up in the shop, and at the latest when he is to be painted.
  if (TE.sheets)
    TE.sheets.first(save => {
      const { toads = {}, body = 'you', me, rares } = save || {}, // nobody has played yet
        rare = me && Array.isArray(rares) && rares.find(r => r && r.u === me), // a rare common toad is nobody's body: there the save says 'you'
        own = Object.keys(toads).filter(id => toads[id] > 0);
      return [largeSheet((rare && rare.k) || body) || largeSheet(body), 'cast', save && save.flags && save.flags.moonless && sheetOf('belly.moon'), ...['common', ...own].map(smallSheet)].filter(Boolean);
    });
  // Then everybody else, in the order in which one can have them, and yourself as whoever you may be next.
  if (TE.sheets && TE.sheets.soon)
    TE.sheets.soon(save => {
      const { toads = {}, life = {} } = save || {},
        all = TE.data.TOADS.map(t => t.id),
        rest = all.filter(id => !toads[id]);
      return [...rest.slice(0, 5).map(smallSheet), 'fx', 'faces-first', ...(life.metas ? all.map(largeSheet) : []), ...rest.map(smallSheet), 'faces-later'];
    });
  // Nobody can be one of these, and so far nobody shows them large either.
  if (TE.sheets && T()) for (const id of ['axolotl', 'golden']) TE.sheets.seldom(sheetOf(id + '.L.open'));
  // Whose eyes are close together, and as high as the top of his head, would have the brim of every hat in front of them. On him it lies on top of them.
  if (T())
    for (const A of Object.values(T().casts)) {
      if (!A.hat || !A.eyes) continue;
      const [a, b] = A.eyes,
        k = A.hat[3] || 1,
        gap = Math.min(-a[0] - a[2], b[0] - b[2]);
      if (gap > 0 && gap < 30 * k && A.hat[1] + 7 * k > (a[1] + b[1]) / 2) A.hat[1] = Math.round((a[1] - a[3] + b[1] - b[3]) / 2);
    }
  const want = (name, slot, need) => name && TE.sheets.want(name, slot, need);
  let body = '',
    had = 0; // and so many dots for one of his units
  // The kind you are, as whichever rare one.
  function yours() {
    const name = TE.variants.me() || TE.scene.hero.id;
    return (TE.toads.LOOKS[name] || {}).base || name;
  }
  function bodyOf(id) {
    const V = TE.scene,
      much = (V.hero.size * V.dpr) / 100; // as he sits there, and not as somebody makes him jump at the glass
    if ((id === body && much <= had) || id !== yours()) return;
    body = id;
    had = much;
    want(largeSheet(id), 'body', fineness(id, much) / 1.04); // for so little nobody is fetched and cut twice
  }

  // How fine the sheet has to be for so many dots for one of his units, as the table counts it.
  const fineness = (P.fineness = (id, much) => much / T().things[id + (T().things[id + '.L.body'] ? '.L.body' : '.L.rest')].unit);
  // Somebody who is shown larger than the small sheet can carry, on a card, in the box, on his way out of an egg, is cut from the large one as well, and
  // from a finer one if he is as large as that. It is only fetched when he is, so for a moment he is there out of the small one. There is room for
  // three of them, and whoever has not been seen for a while makes room. A fourth has to wait: otherwise they would throw each other out in every frame.
  const lent = {}, // by slot: { name, at: when he was last seen }
    queue = new Map(); // whoever has to wait: his large sheet, and what he wants of it. A picture on a page is painted once, and then again when it comes
  let clock = 0;
  function lend(id, much) {
    const name = largeSheet(id),
      now = performance.now();
    if (!name) return;
    const slots = ['page 1', 'page 2', 'page 3'],
      slot = slots.find(s => lent[s] && lent[s].name === name) || slots.find(s => !lent[s]) || slots.find(s => now - lent[s].at > 1200);
    if (!clock) clock = root.setInterval(sweep, 700);
    if (!slot) {
      if (!queue.has(name)) queue.set(name, [id, much]);
      return TE.sheets.later();
    }
    queue.delete(name);
    lent[slot] = { name, at: now };
    want(name, slot, fineness(id, much));
    if (TE.sheets.ready(name)) TE.sheets.wake(name); // he may have been looked at a while ago. As long as he is, it stays up
  }
  function sweep() {
    const now = performance.now();
    for (const [name, [id, much]] of [...queue].slice(0, 1)) {
      queue.delete(name);
      lend(id, much);
    }
    for (const s in lent)
      if (now - lent[s].at > 9000) {
        TE.sheets.letGo(lent[s].name, s);
        delete lent[s];
      }
    if (!Object.keys(lent).length) clock = root.clearInterval(clock) || 0;
  }
  // Somebody is going to be shown like that in a moment (nest.js, box.js), with so many dots for 100 of his units. Has his sheet come, as fine as he needs it?
  P.expect = (id, px) => {
    if (painted || !TE.sheets || !TE.sheets.any || !T().casts[id]) return true;
    lend(id, px / 100);
    return TE.sheets.sharp(largeSheet(id), fineness(id, px / 100), 'page');
  };

  /* ---------- one picture, cut to size ---------- */
  // Whoever sits still keeps his size, so he is cut to it exactly, and one dot of him is one dot of the screen. If somebody is growing there is a new
  // size in every frame, and then the next larger one of a few steps will do. px: dots for 100 of his units.
  const sizes = new Map(),
    lately = {},
    STEP = Math.log(1.12);
  function snug(id, px) {
    const key = id + px.toFixed(2);
    if (sizes.has(key)) return px; // it is not the first time, so he is sitting there
    if (sizes.size > 900) sizes.clear();
    sizes.set(key, 1);
    const now = performance.now(),
      q = lately[id] || (lately[id] = { t: 0, n: 0 });
    q.n = now - q.t < 250 ? q.n + 1 : 1;
    q.t = now;
    if (q.n < 7) return px;
    return Math.exp(Math.ceil(Math.log(px) / STEP) * STEP);
  }
  const lit = (key, cv, z, u, o) => (z ? TE.light.lit(key, cv, z, 1, 1, { paper: u, ...o }) : cv);

  /* ---------- where somebody stands ---------- */
  // Everything is laid down in dots, seen from the ground under his middle. While nobody pushes him about that is a whole dot, and nothing gets
  // blurred. { M: from there to the canvas, plain }. k: how many of its dots are one pixel
  function stand(c, x, y, k, pose, squash, flip) {
    const m = c.getTransform(),
      lean = Math.abs(pose.lean || 0) < 0.004 ? 0 : pose.lean,
      q = Math.abs(squash) < 0.012 ? 0 : squash;
    if (!lean && !q && !flip && !m.b && !m.c && Math.abs((k * m.a) / 1 - 1) < 0.004 && Math.abs(m.a - m.d) < 1e-6)
      return { plain: true, M: [1, 0, 0, 1, Math.round(m.e + x * m.a), Math.round(m.f + y * m.d)] };
    const sx = k * (1 + q * 0.1) * (flip ? -1 : 1),
      sy = k * (1 - q * 0.16),
      // lean first, then his size
      a = m.a * sx,
      b = m.b * sx,
      cx = (-lean * m.a + m.c) * sy,
      d = (-lean * m.b + m.d) * sy;
    return { plain: false, M: [a, b, cx, d, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] };
  }

  /* ---------- hats ---------- */
  // A tower of them is painted ten times a second at most and stamped in between (as in toads.js, where they were at home before). u: dots in one
  // unit. x, y, turn, k: where the first one sits, in units, and how large it is on this head.
  const towers = TE.lost.keep(new Map()),
    MOVES = new Set(['raincloud', 'toucan', 'toad', 'snail', 'bowl']);
  function hats(c, list, u, x, y, turn, k, pose, z, share) {
    const { HATS, HAT_TALL, stackOf } = TE.toads,
      stack = stackOf(list),
      turning = stack[stack.length - 1] === 'propeller' && TE.propeller;
    let tall = 60;
    for (const h of stack) tall += HAT_TALL[h] || 24;
    const step = u * k,
      key = stack.join() + '@' + step.toFixed(3),
      now = stack.some(h => MOVES.has(h)) ? Math.floor((pose.t || 0) * 10) : 0;
    let s = towers.get(key);
    if (!s || s.now !== now) {
      if (!s) {
        if (towers.size > 60) towers.clear();
        towers.set(key, (s = { cv: canvas(Math.ceil(170 * step), Math.ceil((tall + 80) * step)) }));
      }
      s.now = now;
      const q = s.cv.getContext('2d');
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.clearRect(0, 0, s.cv.width, s.cv.height);
      q.scale(step, step);
      q.translate(85, tall);
      let h0 = 0;
      for (const h of stack)
        if (HATS[h]) {
          q.save();
          q.translate(0, h0);
          HATS[h](q, pose.t || 0, turning && h === 'propeller' ? turning.CAP : undefined);
          q.restore();
          h0 -= HAT_TALL[h] || 24;
        }
    }
    c.save();
    c.translate(Math.round(x * u), Math.round((y - (pose.lift || 0)) * u)); // lift: how far they are off the head
    if (turn) c.rotate(turn * D);
    c.drawImage(z ? TE.light.lit('paperhat' + key, s.cv, z, 1, 1, { paper: share, fresh: now }) : s.cv, Math.round(-85 * step), Math.round(-tall * step));
    if (turning) {
      c.scale(step, step);
      c.translate(
        0,
        stack.slice(0, -1).reduce((h0, h) => h0 - (HAT_TALL[h] || 24), 0)
      );
      HATS.propeller(c, pose.t || 0, turning.P, z ? h => TE.light.veiled(h, z, share) : undefined);
    }
    c.restore();
    return [s.cv, Math.round(-85 * step), Math.round(-tall * step), Math.round(x * u), Math.round((y - (pose.lift || 0)) * u), turn * D]; // what he has on, and where
  }

  /* ---------- the large one ---------- */
  // How far each pair of lids is open, from up to shut.
  const LIDS = { wide: 0.95, up: 0.72, half: 0.5, rise: 0.43, bored: 0.34, low: 0.2, drop: -0.08, shut: -1, tight: -2 },
    REST = 0.34,
    GROW = 0.16, // a full stomach makes him so much wider,
    // from the elbows down. On the shoulders lies the head, and that does not grow
    swell = y => {
      const t = clamp((y + 72) / 40);
      return t * t * (3 - 2 * t);
    },
    // The first dot of an open mouth is a fifth of it. There are six of them, the shut one among them.
    level = open => (open <= 0.06 ? 0 : clamp(Math.round(open * 5), 1, 5)),
    paths = new Map();
  function trace(key, pts, u) {
    let p = paths.get(key);
    if (p) return p;
    if (paths.size > 400) paths.clear();
    paths.set(key, (p = new Path2D()));
    pts.forEach((q, i) => (i ? p.lineTo(q[0] * u, q[1] * u) : p.moveTo(q[0] * u, q[1] * u)));
    p.closePath();
    return p;
  }
  // The pairs of lids of this one that have a hole for the pupil, and those that are shut. From open to shut.
  const lidsOf = new Map();
  function lids(A) {
    let L = lidsOf.get(A);
    if (L) return L;
    L = Object.keys(LIDS)
      .filter(n => n !== 'tight' && (n === 'shut' || (A.holes[0] || {})[n]))
      .sort((a, b) => LIDS[b] - LIDS[a]);
    lidsOf.set(A, L);
    return L;
  }
  const nearest = (L, v) => L.reduce((a, b) => (Math.abs(LIDS[b] - v) < Math.abs(LIDS[a] - v) ? b : a));

  // One piece of him, with everything that belongs on it for longer than a frame: how wide his stomach is, and his warts.
  // h: { id, px, u, z, A, grow: 0..8, warts }
  function piece(h, part, frame, on, wide, lv = 0, limp) {
    const id = h.id + '.L.' + part;
    if (!has(id, frame)) return null;
    const grown = wide && h.grow ? 'g' + h.grow : '',
      warty = h.warts && on !== undefined && h.A.warts && h.A.warts.places && has(h.id + '.L.wart');
    // As soon as that is made nobody needs what it has been made of, and at his size that is a megabyte each time
    let s = grown || warty ? pile().get(TE.sheets.keyOf(id, h.px, frame, 100) + grown + (warty ? 'w' + h.warts : '')) : null;
    if (!s) {
      s = TE.sheets.cut(id, h.px, frame, 100);
      if (grown) s = wider(h, s);
      if (warty) {
        const plain = s;
        s = dotted(h, s, on, lv, limp);
        if (grown) pile().drop(plain.key);
      }
    }
    return { cv: lit(s.key, s.cv, h.z, 1), x: s.x, y: s.y, base: s.cv };
  }
  const pile = () => TE.sheets.pile,
    worn = () => (TE.paperKin ? TE.paperKin.now() : ''); // what a rare one looks like (paper-kin.js)
  // Cut anew for each of the eight steps of his stomach, one row of dots after the other.
  function wider(h, s) {
    const key = s.key + 'g' + h.grow,
      old = pile().get(key);
    if (old) return old;
    const grow = (GROW * h.grow) / 8,
      w = s.cv.width,
      l = Math.floor(Math.min(s.x, s.x * (1 + grow))) - 1,
      r = Math.ceil(Math.max(s.x + w, (s.x + w) * (1 + grow))) + 1,
      cv = canvas(r - l, s.cv.height),
      c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    for (let j = 0; j < s.cv.height; j++) {
      const k = 1 + grow * swell((j + s.y) / h.u);
      c.drawImage(s.cv, 0, j, w, 1, s.x * k - l, j, w * k, 1);
    }
    return pile().put(key, { key, cv, x: l, y: s.y, of: s.of, base: s.cv, free: true });
  }
  // One wart for every achievement, always in the same place. on: 0 those on the body, 1 on the head, 2 on the arms. lv: how far the mouth is open, for
  // the head goes up with it. limp: which way his arms hang, if they do.
  function dotted(h, s, on, lv, limp) {
    const W = h.A.warts,
      key = s.key + 'w' + h.warts,
      cv = canvas(s.cv.width, s.cv.height),
      c = cv.getContext('2d'),
      up = on === 1 ? h.A.heads[lv].eyes[0][1] - h.A.heads[0].eyes[0][1] : 0,
      grow = on === 1 ? 0 : (GROW * h.grow) / 8;
    c.drawImage(s.cv, 0, 0);
    c.imageSmoothingQuality = 'high';
    for (let i = 0; i < h.warts && i < W.places.length; i++) {
      const w = W.places[i];
      if ((w[4] || 0) !== on) continue;
      const at = limp === undefined || on === 1 ? w : on === 2 ? [W.limp && W.limp[i] ? W.limp[i][limp] : null, w[1]] : W.hung && W.hung[i] ? W.hung[i] : w,
        q = at && at[0] !== null && TE.sheets.cut(h.id + '.L.wart', h.px, 'w' + w[3], 100);
      if (!q) continue;
      const z = w[2] / W.sizes[(w[3] % 6) >> 1],
        x = at[0] * (1 + grow * swell(at[1])) * h.u - s.x,
        y = (at[1] + up) * h.u - s.y;
      c.drawImage(q.cv, x + q.x * z, y + q.y * z, q.cv.width * z, q.cv.height * z);
    }
    return pile().put(key, { key, cv, x: s.x, y: s.y, of: s.of, base: s.cv, free: true });
  }

  // What he remembers from one frame to the next. Portraits have none of it. Somebody in the pond has a memory of his own.
  const minds = new WeakMap();
  function mind(who) {
    let m = minds.get(who);
    if (!m || (m.of && m.of !== who.id)) minds.set(who, (m = { of: who.id, open: 0, at: 0, lid: ['', ''], out: -9, front: -9, n: 0 })); // in another body he has another mouth
    return m;
  }
  // A tongue that is no longer than his mouth is high is in his mouth: it is not painted, and his jaw is not the one that hangs in a point, cut round
  // a tongue. With only a stub of pink in it that one is a roar of laughter. Everybody asks here, for the jaw as well as for the tongue.
  const gapes = new WeakMap();
  function gape(who) {
    const A = T().casts[who.id],
      H = A && A.heads && A.heads[5];
    if (!A) return 0;
    let h = gapes.get(A);
    if (h === undefined) {
      const y = H && H.rim ? H.rim.map(p => p[1]) : [0];
      gapes.set(A, (h = H && H.rim ? Math.max(...y) - Math.min(...H.roof.map(p => p[1])) : 24));
    }
    return (h * who.size) / 100;
  }
  // How far out the end of this one is, 1 is as far as his mouth is high: a lick, or the long one. Whatever is closer than that is reached all the same.
  function stub(g) {
    const m = g.m,
      e = g.from && g.t < g.out ? 1 : g.k, // it goes from one fly to the next, and not by way of his mouth
      far = Math.hypot(g.tx - m.x, g.ty - m.y);
    return (far * e) / Math.max(1, Math.min(gape(g.q), far * 0.6));
  }
  // Your finger has it, and is so close to your mouth that it only hangs out over the lip.
  const dangles = w => !!w.by && w.home < 0 && w.fx !== undefined && Math.hypot(w.fx - w.m.x, w.fy - w.m.y) < gape(TE.scene.hero) * 0.64;
  function stubby(w) {
    if (dangles(w)) return 1;
    const back = w.home >= 0 && w.from,
      far = back ? Math.hypot(w.from[0] - w.m.x, w.from[1] - w.m.y) * (1 - Math.pow(clamp(w.home / (w.back || 0.17)), 2)) : Math.hypot(w.x - w.m.x, w.y - w.m.y);
    return far / Math.max(1, gape(TE.scene.hero) * (w.by && !back ? 0.55 : 0.8));
  }
  // { out: his tongue is out, part: it is on its way through his mouth just now, 1 to 0, or -1 }
  const JAW = { out: false, part: -1 };
  function jaw(who, m) {
    const V = TE.scene,
      own = m.out === m.n++;
    let far = -1;
    for (const g of V.tongues) if (g.q === who && !g.over) far = Math.max(far, stub(g));
    if (who.hero && V.whip) far = Math.max(far, stubby(V.whip));
    if (m.in === m.n - 1 && !own) far = Math.max(far, 0.5);
    JAW.out = own || far >= 1;
    JAW.part = !JAW.out && far >= 0 ? far : -1;
    return JAW;
  }

  // look, lids and all that, from the words of drawToad.
  function face(A, pose, who, m) {
    const felt = pose.look || { x: 0, y: 0 },
      each = felt.each,
      gulp = pose.gulp || 0,
      L = lids(A),
      rest = A.lid === undefined ? REST : A.lid,
      F = { look: [], lid: [], sink: [], rise: [] };
    for (const i of [0, 1]) {
      const e = each ? each[i] : pose.looks ? pose.looks[i] : felt,
        sunk = !gulp || (pose.side && pose.side !== (i ? 1 : -1)) ? 0 : gulp,
        blink = Math.max(pose.wink ? pose.wink[i] : pose.blink || 0, (each && e.lid) || 0),
        wide = Math.max(pose.awake ? 0.75 : 0, +pose.wide || 0, (each && e.wide) || 0),
        y = e.y || 0,
        deep = Math.max(sunk, each ? (e.sink || 0) / 12.5 : 0);
      let v = lerp(rest, 0.95, wide);
      // a lid goes where the eye goes
      if (y < -0.55) v = Math.max(v, 0.72);
      else if (y < -0.2) v = Math.max(v, rest + 0.09);
      else if (y > 0.62 && !wide) v = Math.min(v, 0.2);
      let lid;
      if (blink > 0.78) lid = pose.felt && /sneeze|ow/.test(pose.felt.act) && A.lids.includes('tight') ? 'tight' : 'shut';
      else {
        v = Math.min(v, lerp(v, -0.12, clamp(blink * 1.3)));
        lid = nearest(L, v);
        // and it does not tremble between two of them
        const was = m && m.lid[i];
        if (was && was !== lid && L.includes(was) && LIDS[was] > -0.5 && !blink && Math.abs(LIDS[was] - v) < Math.abs(LIDS[lid] - v) + 0.06) lid = was;
      }
      if (m) m.lid[i] = lid;
      F.look.push([e.x || 0, y]);
      F.lid.push(lid);
      F.sink.push(clamp(deep));
      F.rise.push(each && e.sink < 0 ? -e.sink : 0);
    }
    return F;
  }
  // How far his mouth is open just now. It opens at once. When his tongue is home it is half open for a moment, and then it is shut, whatever the
  // game may think: open and empty he would be shouting at what he has just eaten.
  const SHUT = 0.35;
  function mouthOf(pose, who, m, A) {
    let open = pose.open || 0;
    if (!A.sac && !pose.gulp) open = Math.max(open, 0); // his throat fills with his chest
    if (!m) return { open, out: !!pose.out };
    const V = TE.scene,
      dt = clamp(V.t - m.at, 0, 0.1),
      { out, part } = jaw(who, m);
    if (V.t < m.at) m.open = 0;
    m.at = V.t;
    if (out) {
      m.since = m.was ? m.since : V.t;
      m.open = V.t - m.since < 0.012 ? 0.6 : 1;
      m.home = 0;
    } else {
      if (m.was) m.home = V.t;
      if (part >= 0) m.open = 0.2 + 0.3 * part;
      else m.open = m.home && V.t - m.home < SHUT && !(who.eats > V.t) ? Math.max(0, Math.min(m.open, 0.5) - 15 * dt) : open;
    }
    m.was = out;
    return { open: m.open, out };
  }

  function big(c, id, x, y, size, pose, dots, z, who) {
    const A = T().casts[id],
      V = TE.scene,
      only = pose.only || '', // back: him alone. front: whatever lies on him. moon: what shines in him
      m = who && !only ? mind(who) : null,
      px = pose.cut || snug(id, size * dots), // cut: it is the size it is, and he has a drawer of his own
      u = px / 100,
      h = { id, px, u, z, A, grow: Math.round(clamp((pose.full || 0) / 5) * 8), warts: Math.min(pose.warts || 0, A.warts && A.warts.places ? A.warts.places.length : 0) },
      airs = who ? who.breath || 0 : 0,
      breath = who ? clamp((airs / 0.055 + 1) / 2) : 0.3,
      at = stand(c, x, y, size / px, pose, clamp((pose.squash || 0) - airs, -1.2, 1.4), pose.flip),
      F = face(A, pose, who, m),
      J = mouthOf(pose, who, m, A),
      puff = Math.max(pose.puff || 0, (pose.gulp || 0) * 0.3),
      lv = level(J.open),
      full = !lv && (pose.cheeks || 0) > 0.5 && has(id + '.L.head', 'cheeks'),
      H = A.heads[lv],
      hangs = !!pose.dangle || (who && who.dropY < -2),
      swing = hangs ? Math.sin((pose.t || 0) * 7) : 0,
      side = swing < 0 ? 0 : 1,
      aloft = hangs && has(id + '.L.hung', 'hung'),
      lamp = !!who && who.hero && V.lampK > 0 && V.lit,
      nod = (pose.nod || 0) - 0.9 * (hangs ? 0 : breath),
      up = nod + H.eyes[0][1] - A.heads[0].eyes[0][1],
      lay = (s, dx = 0, dy = 0) => s && c.drawImage(s.cv, Math.round(dx * u) + s.x, Math.round(dy * u) + s.y),
      put = (part, frame, dx, dy, ...o) => lay(piece(h, part, frame, ...o), dx, dy);
    // while he hangs there is one picture of legs and arms for each side, and each is pulled over towards the middle as far as the swing wants it
    const swung = (part, fn) => {
      const q = hangs && A.swing && A.swing[part],
        k = q ? (swing - (side ? 1 : -1)) * q[1] : 0;
      if (Math.abs(k) < 0.004) return fn();
      c.save();
      c.transform(1, 0, k, 1, -k * q[0] * u, 0);
      fn();
      c.restore();
    };
    const stirs = m && !V.calm && (who.hop > 1 || Math.abs(who.sqv || 0) > 4);
    if (stirs) m.flap = V.t + 0.22; // and it takes a moment to come down
    const cape = (layer, dy) => pose.cape && TE.cape.paper(c, h, layer, hangs ? 'hung' : m && m.flap > V.t && !V.calm ? 'up' : 'rest', h.grow && layer === 'back' ? s => wider(h, s) : undefined, dy, pose.cape);
    function trunk() {
      cape('back');
      // behind him: legs that hang, or toes
      if (hangs) swung('legs', () => put('legs', 'legs' + side, 0, 0, undefined, true));
      else if (A.ankles)
        for (const i of [0, 1]) {
          const n = i ? 'toeR' : 'toeL',
            up = clamp(((pose.felt && pose.felt.toes) || 0) * (i ? 1 : -1)),
            [ax, ay, far = 0] = A.ankles[i],
            out = ((GROW * h.grow) / 8) * ax * 1.15;
          if (!up) {
            put(n, n, out, 0);
            continue;
          }
          c.save();
          c.translate((ax + out + far * up * (i ? 1 : -1)) * u, ay * u);
          c.rotate(up * 31 * D * (i ? -1 : 1));
          c.translate(-ax * u, -ay * u);
          put(n, n);
          c.restore();
        }
      // the body, as it is while he breathes, sings, or has his jaw on it
      if (aloft) put('hung', 'hung', 0, 0, 0, true, 0, side);
      else put('body', lv ? 'sag' + lv : airOf(A, breath, puff), 0, 0, 0, true);
      cape('over');
    }
    if (who && who.hero && (V.moon.gone || (TE.finale && TE.finale.on))) want(sheetOf('belly.moon')); // she is on her way
    if (m) Object.assign(m, { id, u, lv, H, A, nod, z, M: at.M, plain: at.plain, seen: V.t, pose, size, dots });
    c.save();
    c.setTransform(...at.M);
    if (only !== 'front') {
      if (only !== 'moon') trunk();
      if (only || (lamp && !before(id))) moon(c, h, aloft, breath, 0);
    }
    if (only && only !== 'front') return void c.restore();
    cape('front', nod);
    const sits = ['capybara', 'fox', 'monstera', 'bicycle', 'camera', 'gi'].includes(pose.holds); // in front of him, and not in his arm: a satsuma would be gone under his chin
    if (pose.holds && !hangs && !sits) glass(c, h, pose.holds);
    swung('arms', () => put('arms', hangs && has(id + '.L.arms', 'limp' + side) ? 'limp' + side : 'arms', 0, 0, 2, true, 0, hangs ? side : undefined));
    if (A.sac && puff > 0.1) {
      const n = A.sac.reduce((a, q, i) => (Math.abs(q - puff) < Math.abs(A.sac[a] - puff) ? i : a), 0);
      put('sac', 'sac' + (n + 1));
    }
    // the mouth
    const funnel = lv && J.out, // cut round a tongue. Without one in it that would be a broad laugh
      heavy = lv && !funnel && piece(h, 'mouth', 'm' + lv);
    if (heavy) lay(heavy, 0, nod);
    else put('jaw', full ? 'cheeks' : 'jaw' + lv, 0, nod);
    if (lv < 2 && pose.wings > 0 && A.last) {
      const l = m && m.from < 0,
        kind = (m && m.last) || 'blue';
      put('last', kind + (l ? 'L' : ''), l ? -4 - A.last[0] : A.last[0], A.last[1] - (lv ? 6 : 0) - (1 - pose.wings) * 26 + nod);
    }
    if (lv && !heavy) put('shade', 's' + lv, 0, nod);
    // the head, and the eyes in it
    const s = Math.max(F.sink[0], F.sink[1]),
      one = Math.abs(F.sink[0] - F.sink[1]) > 0.4,
      down = lv || s < 0.25 ? '' : one ? (F.sink[0] > F.sink[1] ? 'sinkL' : 'sinkR') : s > 0.75 ? 'sink2' : 'sink1';
    put('head', full ? 'cheeks' : down && has(id + '.L.head', down) ? down : 'head' + lv, 0, nod, 1, false, lv);
    for (const i of [0, 1]) eye(c, h, H, i, F, lv, nod);
    const y0 = helmet(c, id + '.L.helmet', px, pose, null, z, 1, up * u);
    if (pose.hats && pose.hats.length) {
      const [hx, hy, turn = 0, k = 1] = A.hat;
      hats(c, pose.hats, u, hx, y0 === null ? hy + up : y0, turn, k, pose, z, 1);
    }
    if (J.out) put('lip', 'lip' + lv, 0, nod);
    if (sits && !hangs) glass(c, h, pose.holds);
    if (pose.felt && pose.felt.tip > 0.02 && !lv) tip(c, h, pose.felt, nod);
    if (lamp && !only && before(id)) moon(c, h, aloft, breath, lv);
    if (pose.glow > 0.02) glint(c, h, pose.glow, lv, nod, breath, puff);
    c.restore();
    return true;
  }
  // What he is holding stands in front of his belly, and his arm goes round it (js/names.js).
  function glass(c, h, what) {
    if (!has('drink.' + what)) return want('drinks');
    // somebody small is there, instead of a glass: one of them blinks, and the other breathes in her sleep
    const t = TE.scene.t,
      now = what === 'capybara' ? +(t % 5.3 < 0.16) : what === 'fox' && !TE.scene.calm ? (t % 17 < 0.22 ? 3 : [0, 1, 2, 1][Math.floor(t * 1.1) % 4]) : 0,
      s = TE.sheets.cut('drink.' + what, h.px * TE.names.scale(what), now, 100),
      [x, y] = TE.names.at(h.id, what);
    c.drawImage(lit(s.key, s.cv, h.z, 1), Math.round(x * h.u) + s.x, Math.round(y * h.u) + s.y);
  }
  // Which picture of his body: the nearest step of breath, or of a full chest, or the plain one.
  function airOf(A, breath, puff) {
    if (!A.air) return 'body';
    if (A.sac && puff > 0.1) return 'air' + A.air.length;
    let best = 0,
      d = puff > 0.1 ? 9 : breath;
    A.air.forEach(([b, f], i) => {
      if (puff > 0.1 !== f > 0) return;
      const e = Math.abs(puff > 0.1 ? f - puff : b - breath);
      if (e < d - 1e-6) {
        d = e;
        best = i + 1;
      }
    });
    return best ? 'air' + best : 'body';
  }
  // The pupil is painted here, in the hole between the lids. And the hour of the day does not touch what is in that hole.
  function eye(c, h, H, i, F, lv, nod) {
    const { A, u, px } = h,
      e = H.eyes[i],
      [rx, ry, tilt = 0] = A.eyes[i].slice(2),
      deep = lv ? 0 : F.sink[i],
      lid = deep > 0.75 ? 'shut' : deep > 0.25 ? nearest(lids(A), -0.08) : F.lid[i],
      s = piece(h, 'eye' + i, lid),
      dy = nod - F.rise[i] + deep * 3,
      X = Math.round(e[0] * u),
      Y = Math.round((e[1] + dy) * u),
      hole = (A.holes[i] || {})[lid];
    if (!s) return;
    c.drawImage(s.cv, X + s.x, Y + s.y);
    if (!hole || !A.pupil) return;
    const v = LIDS[lid],
      [lx, ly] = F.look[i],
      ox = clamp(lx * 0.33 + 0.02, -0.33, 0.34) * rx,
      oy = clamp(ly < 0 ? lerp(0.04, -0.26, -ly) : lerp(0.04, 0.24, ly), Math.max(-0.3, 0.12 - v), 0.3) * ry;
    c.save();
    c.translate(X, Y);
    c.clip(trace(h.id + i + lid + px, hole, u));
    if (s.cv !== s.base) c.drawImage(s.base, s.x, s.y);
    // where there is a light in the eye and no pupil, that light is a window, and there is one for each way he can look
    const W = A.windows,
      pts = W ? W[Math.abs(lx) > 0.45 && Math.abs(lx) > Math.abs(ly) ? (lx < 0 ? 'left' : 'right') : ly < -0.5 ? 'up' : ly > 0.6 ? 'down' : 'rest'] || A.pupil : A.pupil;
    c.rotate(tilt * D);
    if (!W) c.translate(ox * u, oy * u);
    if (lid === 'wide' && !W) c.scale(0.76, 0.76); // startled
    c.fillStyle = A.ink || '#0c181b';
    c.fill(
      trace(
        h.id + 'pupil' + i + px + (W ? pts[0] : ''),
        pts.map(q => [q[0] * rx, q[1] * ry]),
        u
      )
    );
    c.restore();
  }
  // A light goes over him: the same pieces once more, on top.
  function glint(c, h, much, lv, nod, breath, puff) {
    const a = c.globalAlpha;
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = a * much;
    for (const [part, frame, dy] of [
      ['body', lv ? 'sag' + lv : airOf(h.A, breath, puff), 0],
      ['head', 'head' + lv, nod]
    ]) {
      const s = piece(h, part, frame, undefined, part === 'body');
      if (s) c.drawImage(s.cv, s.x, Math.round(dy * h.u) + s.y);
    }
    c.globalAlpha = a;
    c.globalCompositeOperation = 'source-over';
  }
  // The Moon inside him, between his stomach and his hands. The hour has no hold on her: she is the light. Round her lies as much of him as she
  // lights up, and that is cut anew when his stomach grows. She is touched, and has one lid half up.
  // Where she lies in him. Somebody measured that before most of them had been cut, so it only counts if it is still in his belly.
  function placeOf(h, places) {
    let p = seats.get(h.A);
    if (p) return (h.hats && p.beside) || p; // whoever has her on their back has hats in front of her
    const [x, y, rx, ry] = h.A.belly;
    p = places[h.id];
    if (!p || (p.from !== 'cut' && Math.hypot((p.at[0] - x) / rx, (p.at[1] - y) / ry) > 0.6)) {
      const r = clamp(Math.min(rx * 0.72, ry * 1.25), 13, 26),
        up = Math.min(y, y + ry - r - 1);
      p = { at: [x, up], hung: [x, up + 24], r };
    }
    seats.set(h.A, p);
    return p;
  }
  const seats = new Map();
  // One of them has nothing below her chin. There she shines through that, and through everything else in front of it.
  const before = id => {
    const Q = T().data.light && T().data.light.belly,
      p = Q && Q.places[id];
    return !!(p && p.front);
  };
  // What shines through his skin round about her: two sheets that let the light through, if nobody has cut any for him.
  function shine(h, aloft, p, touched) {
    const part = aloft ? 'hung' : 'body',
      key = 'shine' + [h.id, part, +touched, h.px.toFixed(2), p.r],
      old = pile().get(key);
    if (old) return old;
    const s = has(h.id + '.L.' + part) ? TE.sheets.cut(h.id + '.L.' + part, h.px, 0, 100) : TE.sheets.cut(h.id + '.L.rest', h.px, 'rest', 100),
      [x, y] = aloft ? p.hung : p.at,
      cv = canvas(s.cv.width, s.cv.height),
      k = cv.getContext('2d');
    [
      [2.25, 0.2],
      [1.55, touched ? 0.62 : 0.46]
    ].forEach(([far, much], j) => {
      k.beginPath();
      for (let i = 0; i < 13; i++) {
        const a = ((i + j * 0.4) / 13) * TAU,
          r = p.r * far * (1 + 0.05 * Math.sin(i * 2.4 + j * 2));
        k[i ? 'lineTo' : 'moveTo']((x + Math.cos(a) * r) * h.u - s.x, (y + Math.sin(a) * r) * h.u - s.y);
      }
      k.closePath();
      k.fillStyle = `rgba(243,214,138,${much})`;
      k.fill();
    });
    k.globalCompositeOperation = 'destination-in';
    k.drawImage(s.cv, 0, 0);
    return pile().put(key, { key, cv, x: s.x, y: s.y, of: s.of });
  }
  function moon(c, h, aloft, breath, lv) {
    const { u } = h,
      Q = T().data.light && T().data.light.belly;
    if (!Q || !TE.sheets.has('belly.moon')) return;
    const V = TE.scene,
      p = placeOf(h, Q.places),
      [mx, my] = aloft ? p.hung : p.at,
      at = [mx, my + (p.front ? lv * 3.4 : 0)], // out of the way of an open mouth
      touched = V.t - (V.pressed || -9) < 0.26,
      glow = TE.sheets.cut('belly.glow' + (h.id === 'you' ? '' : '.' + h.id), h.px, aloft ? 4 : touched ? 2 : breath > 0.6 ? 1 : 0, 100), // there may be none for this one yet
      G = glow ? (h.grow ? wider(h, glow) : glow) : shine(h, aloft, p, touched);
    if (G) c.drawImage(G.cv, G.x, G.y);
    const s = TE.sheets.cut('belly.moon', p.r * u, touched ? 1 : 0, 100),
      x = Math.round(at[0] * u * (1 + ((GROW * h.grow) / 8) * swell(at[1]))),
      y = Math.round(at[1] * u),
      last = TE.planets ? TE.planets.eaten() : 'moon'; // on top lies whoever went down last
    if (last === 'moon') return c.drawImage(s.cv, x + s.x, y + s.y);
    const q = TE.planets.asleep(last),
      r = (p.r * u * (touched ? 1.06 : 1) * 0.5) / q.half;
    c.drawImage(q.cv, x - r, y - r, r * 2, r * 2);
  }
  // For light.belly, once he has been painted: she is in him already. bare: the dark has come down over him, and then she lies on top of it, with
  // whatever of him she lights up, and his hands and his jaw in front of her.
  const spare = [];
  P.belly = function (c, q, at, k, bare) {
    const m = TE.toads.cutOut(q) && minds.get(q);
    const flat = !has(q.id + '.L.body'); // she who is only one piece
    if (!m || !m.pose || (flat && !has(q.id + '.L.rest'))) return false;
    if (!bare || k < 0.3) return true;
    const w = Math.ceil(m.u * 170),
      y = Math.ceil(m.u * 150),
      sheet = (i, only, times = 1) => {
        const cv = spare[i] || (spare[i] = canvas(1, 1)),
          g = cv.getContext('2d');
        cv.width = w * 2; // which empties it as well
        cv.height = y + Math.ceil(m.u * 60);
        g.setTransform(m.dots, 0, 0, m.dots, 0, 0);
        const pose = { ...m.pose, squash: 0, lean: 0, only };
        for (let n = 0; n < times; n++)
          flat ? lies(g, q.id, w / m.dots, y / m.dots, m.size, pose, m.dots, '', q, '.L.', 1) : big(g, q.id, w / m.dots, y / m.dots, m.size, pose, m.dots, '', only ? q : null);
        g.setTransform(1, 0, 0, 1, 0, 0);
        return [cv, g];
      },
      through = before(q.id),
      [cv, g] = sheet(0, through ? '' : 'back');
    if (through) g.drawImage(sheet(1, 'moon')[0], 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(sheet(1, 'moon', 6)[0], 0, 0);
    g.globalCompositeOperation = 'destination-out';
    if (!through) g.drawImage(sheet(1, 'front')[0], 0, 0);
    c.save();
    c.setTransform(1, 0, 0, 1, Math.round(m.M[4]), Math.round(m.M[5]));
    c.drawImage(cv, -w, -y);
    c.restore();
    return true;
  };

  // The end of his tongue, just showing under a shut mouth. felt: { tip: how much of it, side }
  function tip(c, h, felt, nod) {
    const { A, u } = h,
      [l, r] = A.mouth.corners,
      w = clamp((r[0] - l[0]) * 0.085, 5, 9),
      x = (l[0] + r[0]) / 2 + (felt.side ? 1 : -1) * (r[0] - l[0]) * 0.1,
      y = (A.last ? A.last[1] : (l[1] + r[1]) / 2 + 3) + nod;
    c.save();
    c.beginPath();
    c.rect((x - 30) * u, y * u, 60 * u, 60 * u);
    c.clip();
    TE.tongue.strip(c, [[x * u, (y - 9) * u, 1.2], [x * u, (y + 13 * felt.tip - w) * u, 1.05]], w * u, { ...TE.scene.PINK, k: 1 });
    c.restore();
  }
  // Whatever has been caught lies flat on the tongue. f: { id, size, .. }, as the game keeps it.
  const fly =
    (f, t = 0) =>
    (c, x, y, k, turn) =>
      TE.flies.drawFly(c, f.id, x, y, 100 * k, t, turn, undefined, '', f);

  /* ---------- everybody else ---------- */
  // Whatever is not one of these is a way of sitting there while nothing happens: from the side, asleep, with folded arms.
  const DOES = new Set(['rest', 'open', 'puff', 'sunk', 'hang', 'fold', 'young', 'spots', 'swims', 'climbs']),
    idles = new Map();
  function idle(id) {
    let q = idles.get(id);
    if (!q) {
      const pre = id + '.P.';
      idles.set(id, (q = ['rest', ...Object.keys(T().things).filter(k => k.startsWith(pre) && !DOES.has(k.slice(pre.length)) && !k.includes('@') && has(k, 'rest')).map(k => k.slice(pre.length))]));
    }
    return q;
  }
  // Some have a picture for one thing that only they do. It is used if it is there, whoever it is: [thing, frame], or nothing.
  function moment(id, pose, who, m, blink, small) {
    const V = TE.scene,
      e = who.show && who.show.on ? who.show : null,
      pre = id + '.P.';
    if (who.away && e && has(id + '.swim')) return [id + '.swim', 'swim'];
    if (who.hop > who.size * 0.1 && has(id + '.leap')) return [id + '.leap', 'leap'];
    if (small || pose.dangle) return null;
    // the arrival of the first ones
    if (e && !e.falling) {
      if (has(pre + 'rest', 'wake1') && e.t > 0.62 && e.t < 0.86) return [pre + 'rest', 'wake' + (1 + Math.floor((e.t - 0.62) / 0.06))];
      if (e.tap && has('arrive.' + id, 'up') && e.t - e.tap < 0.34) return ['arrive.' + id, e.t - e.tap < 0.07 || e.t - e.tap > 0.2 ? 'down' : 'up'];
      if (pose.puff > 0.8 && has('arrive.' + id, 'full')) return ['arrive.' + id, 'full'];
    }
    // she has no tongue: when she has caught something she eats with both hands
    if (has(id + '.eats') && !who.hop && !who.at) {
      if (who.sqv > 2 && V.t - (m.ate || -9) > 2.4 && !e) m.ate = V.t;
      const s = V.t - (m.ate || -9);
      if (s < 1.5) return [id + '.eats', s < 0.35 ? 'both' : Math.floor(s / 0.19) % 2 ? 'left' : 'right'];
    }
    // asleep, but now and then one eye wants to know what year it is
    if (blink > 0.5 && who.i !== undefined && has(pre + 'peek', 'peek') && !pose.gulp) {
      const s = (V.t + who.i * 7.3) % 17;
      if (s < 1.5) return [pre + 'peek', s < 0.9 ? 'peek' : 'other'];
    }
    // gills go back one after the other
    if (blink <= 0.5 && !V.calm && !(pose.open > 0.06) && !(pose.puff > 0.1) && has(id + '.wave', 'one')) {
      const s = (V.t + (who.seed || 0)) % 4.6;
      if (s < 0.48) return [id + '.wave', s < 0.16 || s > 0.32 ? 'one' : 'two'];
    }
    return null;
  }
  // Which picture of him: [thing, frame], for what he is doing. small: he is so far away that the few pieces of the small cut are better.
  const pair = [];
  function figure(id, pose, who, m, small, of = '.P.') {
    const pre = id + of,
      V = TE.scene,
      set = (thing, frame) => {
        pair[0] = thing;
        pair[1] = frame;
        return pair;
      },
      j = who && jaw(who, m),
      out = who ? j.out : !!pose.out,
      hangs = pose.dangle || (who && who.dropY < -2),
      gulp = pose.gulp || 0,
      puff = pose.puff || 0,
      blink = Math.max(pose.wink ? Math.min(...pose.wink) : pose.blink || 0, gulp > 0.3 ? 1 : 0),
      l = pose.look || { x: 0, y: 0 };
    let open = pose.open || 0;
    if (who) {
      // his tongue is just leaving, or just home: then his mouth is half open and no more, and after that it is shut
      if (m.was && !out) m.home = V.t;
      m.was = out;
      if (j.part >= 0) open = 0.4;
      else if (!out && m.home && V.t - m.home < SHUT && !(who.eats > V.t)) open = V.t - m.home < 0.03 ? 0.3 : 0;
    }
    if (puff > 0.3 && !has(pre + 'puff', 'puff1')) open = Math.max(open, 0.5);
    const busy = out || hangs || open > 0.06 || gulp > 0.1 || puff > 0.1 || (pose.hats && pose.hats.length) || pose.awake || pose.wide > 0.3 || (who && (who.hop > 1 || who.at || who.away || who.show || who.on));
    if (m && busy) m.front = V.t;
    // Whatever else he is doing: a tongue comes out of an open mouth, and there is one picture that has it.
    if (out && has(pre + 'open', 'lick')) return set(pre + 'open', 'lick');
    if (who) {
      const own = moment(id, pose, who, m, blink, small);
      if (own) return set(own[0], own[1]);
    }
    if (hangs && small && has(id + '.far', 'hanging')) return set(id + '.far', 'hanging');
    if (hangs && has(pre + 'hang', 'hang1')) return set(pre + 'hang', Math.sin((pose.t || 0) * 7) < 0 ? 'hang1' : 'hang2');
    if (open > (has(pre + 'open') ? 0.6 : 0.3) && small && has(id + '.far', 'open')) return set(id + '.far', 'open');
    if (open > 0.06 && has(pre + 'open', 'half')) return set(pre + 'open', open > 0.6 ? 'all' : 'half');
    if (puff > 0.1 && has(pre + 'puff', 'puff1')) return set(pre + 'puff', puff < 0.3 ? 'puff1' : puff < 0.55 ? 'puff2' : 'puff3');
    // how he sits: each of them in his own way, and to the front for a while after he has done something
    let how = 'rest';
    if (of === '.L.') how = 'rest'; // that is all there is of them
    else if (pose.sits) how = idle(id)[pose.sits % idle(id).length];
    else if (m && who.i && V.t - m.front > 1.6) how = idle(id)[who.i % idle(id).length];
    const thing = pre + how;
    if (how === 'asleep') return set(thing, 'rest');
    if (small && how === 'rest' && has(id + '.far')) return set(id + '.far', blink > 0.5 ? 'shut' : l.y < -0.6 || pose.wide > 0.5 ? 'up' : 'rest');
    if (blink > 0.5) return set(thing, 'shut');
    if (pose.wide > 0.5 && has(thing, 'up')) return set(thing, 'up');
    const way = Math.abs(l.x) > 0.5 && Math.abs(l.x) > Math.abs(l.y) * 0.8 ? (l.x < 0 ? 'left' : 'right') : l.y < -0.5 ? 'up' : l.y > 0.6 ? 'down' : 'rest';
    return set(thing, has(thing, way) ? way : 'rest');
  }
  // Somebody a few dots across is made of fewer pieces. But that cut is for so many dots, and larger than that it would be blurred.
  const tiny = (id, px) => has(id + '.far') && (px < TE.sheets.grain(id + '.far') * 110 || !has(id + '.P.rest'));
  // One picture, on his own dots. up: so many of them his upper part has gone up with a breath.
  function lay(c, { cv, x, y, up }) {
    if (!up) return void c.drawImage(cv, x, y);
    const h = Math.round(cv.height * 0.62);
    c.drawImage(cv, 0, h - up, cv.width, cv.height - h + up, x, y + h - up, cv.width, cv.height - h + up);
    c.drawImage(cv, 0, 0, cv.width, h, x, y - up, cv.width, h);
  }
  // Who has been painted just now, from the back to the front: a tongue has to know who sits in front of the mouth it comes out of, and what he has
  // on his head (on: [[picture, x, y, its place on him: x, y, turn]]).
  const row = [];
  function sits(c, m, it) {
    const V = TE.scene;
    if (c !== V.c) return;
    if (row.t !== V.t || row.length > 300) row.length = 0;
    row.t = V.t;
    m.no = row.push(it);
  }
  const wears = (m, on) => {
    const it = m && row[m.no - 1];
    if (it && it === row[row.length - 1] && it.M === m.M) (it.on || (it.on = [])).push(on);
  };
  // A new face has to be cut out first. There are a few of those in a frame, and whoever is not among them keeps the one he has for a moment longer: when
  // the whole pond looks up for the first time nobody waits for sixty pairs of scissors. A tongue waits for nobody.
  const CUTS = 3,
    LATE = 0.2,
    WAKING = 0.6,
    cuts = { t: -1, n: 0 };
  // The sheet with his faces may be asleep (sheets.js). Then he keeps the one he has until it is up, tongue or no tongue: that is a few frames.
  function patient(m, thing, frame, px) {
    const { t } = TE.scene,
      f = m.face;
    if (f && f.thing === thing && f.frame === frame && f.px === px) f.t = t;
    else if (TE.sheets.there(thing, px, frame, 100)) m.face = { thing, frame, px, t };
    else if (f && !TE.sheets.handy(thing, px, frame, 100) && TE.sheets.there(f.thing, f.px, f.frame, 100) && t >= f.t && t - f.t < WAKING) return f;
    else {
      if (cuts.t !== t) Object.assign(cuts, { t, n: 0 });
      if (cuts.n >= CUTS && f && f.px === px && f.frame !== 'lick' && frame !== 'lick' && t >= f.t && t - f.t < LATE) return f;
      cuts.n++;
      m.face = { thing, frame, px, t };
    }
    return m.face;
  }
  function small(c, id, x, y, size, pose, dots, z, who, fit, of) {
    const A = T().casts[id],
      V = TE.scene,
      m = who ? mind(who) : null,
      long = size * fit,
      thin = who && !pose.dangle && c.globalAlpha < 0.99 && has(id + '.clear') ? 1 - c.globalAlpha : 0; // it fades, and that has a picture of its own
    if (thin && m) m.front = V.t;
    let [thing, frame] = figure(id, pose, who, m, !thin && !of && tiny(id, long * dots), of);
    if (!has(thing, frame)) return false;
    let px = snug(id, long * dots);
    // Somebody on a page, or who has only just come: he is there as soon as his sheet is up
    if (!(m && m.face) && !TE.sheets.handy(thing, px, frame, 100) && TE.sheets.later(T().things[thing].in, c)) return true;
    if (m && !thin && !pose.dangle) ({ thing, frame, px } = patient(m, thing, frame, px));
    const u = px / 100,
      airs = who ? who.breath || 0 : 0,
      share = z && V.W ? clamp(x / V.W) : 1,
      at = stand(c, x, y, long / px, pose, clamp((pose.squash || 0) - airs, -1.2, 1.4), pose.flip),
      s = TE.sheets.cut(thing, px, frame, 100),
      cv = lit(s.key, s.cv, z, share);
    if (m) Object.assign(m, { id, u, lv: frame === 'lick' ? 5 : 0, H: A.heads && A.heads[5], A, nod: 0, z, M: at.M, plain: at.plain, seen: V.t });
    c.save();
    c.setTransform(...at.M);
    // He breathes by a dot: his upper part goes up, and the row it stood on is laid down twice. Nothing gets blurred by that.
    const up = !who || !at.plain || frame === 'lick' || pose.dangle || V.calm ? 0 : Math.round(clamp((airs / 0.055 + 1) / 2) * Math.max(1, u * 0.9));
    const it = { q: who, M: at.M, cv, x: s.x, y: s.y, up, clear: !!thin || c.globalAlpha < 0.95 }; // clear: one sees through him
    if (thin && thing === id + '.P.rest') {
      // what is left of it: an outline, two eyes and its lunch
      const f = Math.min(1, thin / 0.62),
        g = TE.sheets.cut(id + '.clear', px, frame === 'shut' ? 'shut' : 'rest', 100);
      c.globalAlpha = 1 - f;
      c.drawImage(cv, s.x, s.y);
      c.globalAlpha = Math.min(1, f * 1.6);
      c.drawImage(lit(g.key, g.cv, z, share), g.x, g.y);
    } else lay(c, it);
    if (m) sits(c, m, it);
    if (pose.glow > 0.02) {
      const a = c.globalAlpha;
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = a * pose.glow;
      c.drawImage(cv, s.x, s.y - up);
      c.globalAlpha = a;
      c.globalCompositeOperation = 'source-over';
    }
    if (pose.hats && pose.hats.length) {
      const [hx, hy, turn = 0, k = 1] = A.hat,
        lv = frame === 'half' ? 2 : frame === 'all' || frame === 'open' || frame === 'lick' ? 5 : 0,
        lift = A.heads && A.heads[lv] ? A.heads[lv].eyes[0][1] - A.heads[0].eyes[0][1] : 0,
        y0 = helmet(c, id + '.helmet', px, pose, m, z, share, -up);
      wears(m, hats(c, pose.hats, u, hx, y0 === null ? hy + lift - up / u : y0, turn, k, pose, z, share));
    } else helmet(c, id + '.helmet', px, pose, m, z, share, -up);
    c.restore();
    return true;
  }
  // One of them has been to space, and wears what one wears there. A hat goes on top of that: says where, in units, or null. She lifts it to eat.
  function helmet(c, thing, px, pose, m, z, share, dy = 0) {
    if (!has(thing, 'on')) return null;
    const u = px / 100,
      s = TE.sheets.cut(thing, px, 'on', 100),
      t = m && m.ate ? TE.scene.t - m.ate : 9,
      off = Math.max(pose.helm || 0, t < 1.6 ? 30 * clamp(t / 0.12) * clamp((1.6 - t) / 0.16) : 0),
      y = Math.round(dy - off * u);
    c.drawImage(lit(s.key, s.cv, z, share), s.x, s.y + y);
    wears(m, [s.cv, s.x, s.y + y, 0, 0, 0]);
    return (s.y + y) / u + 5;
  }

  /* ---------- where it all comes in ---------- */
  // For drawToad (toads.js), with all of its words. Says whether there was anybody to lay down.
  // Who that is, the pond says itself (pose.who). Somebody without a place in the pond is a portrait: then the large cut is taken if it is there and
  // there is room for it, and he has his full size, because nobody sits beside him.
  let painted = 0; // somebody is painting something in which there is no paper
  P.draw = function (c, id, x, y, size, pose, dpr, z) {
    if (painted || !TE.sheets || !TE.sheets.any || !T().casts[id]) return false;
    const who = pose.who,
      V = TE.scene,
      hero = who ? who.hero : z === 'hero';
    if (hero && V && V.hero) bodyOf(id);
    let dots = dpr;
    if (!z) {
      const m = c.getTransform();
      dots = Math.hypot(m.a, m.b);
    }
    if (pose.part && TE.sheets.ready(smallSheet(id)) && part(c, id, x, y, size, pose.part, dots, z)) return true;
    const most = [id + '.P.rest', id + '.far'].find(q => T().things[q]); // even if it has not come yet: the large one may be here before it
    if (z && !who && TE.paperGiants && TE.paperGiants.stands(c, id, x, y, size, pose, dots, z)) return true; // a giant who has got up
    const much = most && !who ? (size * dots * (hero || pose.whole ? 1 : PAGE)) / 100 : 0, // dots for one of his units
      dressed = !!(pose.cape || pose.holds), // only the large one has a place for that
      large = !!much && z !== 'far' && (dressed || much > TE.sheets.grain(most) * (z && !hero ? 1.25 : 1.05));
    if (large) lend(id, much);
    if (large && !who && !hero && TE.sheets.ready(largeSheet(id)) && !TE.sheets.awake(largeSheet(id)) && TE.sheets.later(largeSheet(id), c)) return true;
    if (hero || large || !smallSheet(id) || (!z && most && size * dots > TE.sheets.grain(most) * 110)) {
      const k = hero || pose.whole ? size : size * PAGE;
      if (has(id + '.L.body')) return big(c, id, x, y, k, pose, dots, z, who);
      if (has(id + '.L.open')) return small(c, id, x, y, k, pose, dots, z, who, 1, '.L.'); // nobody can be one of those, and they are not in pieces
      if (has(id + '.L.rest')) return lies(c, id, x, y, k, pose, dots, z, who, '.L.', 1);
    }
    const from = smallSheet(id);
    if (!from) return false;
    if (!TE.sheets.ready(from)) {
      want(from);
      return TE.sheets.coming(from);
    }
    const fit = hero || pose.whole ? 1 : Math.min(PAGE, T().casts[id].fit);
    return has(id + '.P.open') || !has(id + '.P.fold') ? small(c, id, x, y, size, pose, dots, z, who, fit) : lies(c, id, x, y, size, pose, dots, z, who, '.P.', fit);
  };

  /* ---------- only the look of somebody ---------- */
  // Him at rest, all in one piece, for whoever wants his outline or what the water makes of him: { key, cv, x, y }, as sheets.js cuts it.
  // large: the one you play. Nothing, as long as there is no paper of him.
  function whole(id, px, large, grow = 0) {
    if (!large) {
      const name = ['.P.rest', '.far'].map(q => id + q).find(q => TE.sheets.has(q));
      return name && TE.sheets.cut(name, px, 'rest', 100);
    }
    if (!has(id + '.L.body')) return has(id + '.L.rest') ? TE.sheets.cut(id + '.L.rest', px, 'rest', 100) : null;
    const key = id + '.L@' + px.toFixed(2) + 'g' + grow + worn(),
      old = pile().get(key);
    if (old) return old;
    const x = Math.ceil(px * 1.6),
      y = Math.ceil(px * 1.5),
      cv = canvas(x * 2, y + Math.ceil(px * 0.5));
    big(cv.getContext('2d'), id, x, y, px, { full: grow }, 1, '', null);
    return pile().put(key, { key, cv, x: -x, y: -y, of: largeSheet(id) });
  }
  // For bodySprite (toads.js): the same in its box, if there is somebody. px: dots for 100 units, among those who sit in the pond.
  P.sprite = function (id, px, full = 0) {
    if (painted || !TE.sheets || !TE.sheets.any || !T().casts[id]) return null;
    const little = !!whole(id, 40),
      BOX = TE.toads.BOX,
      step = Math.max(24, Math.ceil(px / 24) * 24),
      key = 'box' + id + '@' + step + 'f' + full + worn(),
      old = pile().get(key);
    if (old) return old.cv;
    const s = whole(id, step * (little ? T().casts[id].fit : 1), !little, full);
    if (!s) return null;
    const cv = canvas(Math.ceil((BOX.w * step) / 100) + 1, Math.ceil((BOX.h * step) / 100)); // one dot wider than the painted one, so that nobody takes it for that
    cv.getContext('2d').drawImage(s.cv, Math.round((-BOX.x * step) / 100) + s.x, Math.round((-BOX.y * step) / 100) + s.y);
    return pile().put(key, { key, cv, of: s.of }).cv;
  };
  // Upside down in the water (mirror.js). f: dots of k for one of its pixels. y: how far he is above or below the edge of it, in pixels
  P.mirrored = function (k, q, z, f, y) {
    if (!TE.toads.cutOut(q)) return false;
    const A = T().casts[q.id],
      s = whole(q.id, snug(q.id, q.size * (q.hero ? 1 : A.fit) * f), q.hero, q.hero ? q.full || 0 : 0);
    if (!s) return false;
    k.setTransform(1, 0, 0, -0.8, Math.round(q.x * f), Math.round(y * f));
    k.drawImage(lit(s.key, s.cv, z, q.hero ? 1 : clamp(q.x / TE.scene.W)), s.x, s.y);
    return true;
  };
  // Nothing of him but his eyes, because it is dark (lives.js). lid: how far they are shut, 0 to 1. one: only the right one
  P.eyes = function (c, q, at, look, lid, k, one) {
    if (!TE.toads.cutOut(q)) return false;
    const A = T().casts[q.id],
      { iris, pupil } = TE.toads.LOOKS[TE.variants.of(q)].eye,
      u = at.size / 100;
    c.save();
    c.globalAlpha = k;
    TE.toads.at(q, 'eyes', at).forEach((e, i) => {
      if (one && !i) return;
      const [rx, ry, tilt = 0] = A.eyes[i].slice(2),
        w = Math.max(e.rx, 4.5 * u), // the smallest ones would not be seen
        h = (w * ry) / rx;
      c.save();
      c.translate(e.x, e.y);
      c.rotate(tilt * D);
      c.beginPath();
      c.rect(-w * 2, lerp(-h, h, lid), w * 4, h * 3);
      c.clip();
      c.beginPath();
      c.ellipse(0, 0, w, h, 0, 0, TAU);
      c.fillStyle = pupil === 'none' ? '#a5ddcf' : iris;
      c.fill();
      c.translate(((look && look.x) || 0) * 0.3 * w, ((look && look.y) || 0) * 0.22 * h);
      c.beginPath();
      (A.pupil || [[0.5, 0], [0, 0.5], [-0.5, 0], [0, -0.5]]).forEach((p, n) => c[n ? 'lineTo' : 'moveTo'](p[0] * w, p[1] * h));
      c.fillStyle = '#0c181b';
      c.fill();
      c.restore();
    });
    c.restore();
    return true;
  };
  // Some have been cut for one moment only: the smallest, who climb out of somebody's back, the ones that walk past, the prince. p: [name, which picture,
  // how far down its middle is, in units]. Whoever paints one of those says so (pose.part).
  function part(c, id, x, y, size, p, dots, z) {
    let name = id + '.' + p[0];
    if (!has(name)) return false;
    const long = size * T().casts[id].fit;
    if (has(name + '.far') && long * dots < TE.sheets.grain(name + '.far') * 110) name += '.far';
    return TE.sheets.draw(c, name, x, y - ((p[2] || 0) * size) / 100, long, { units: 100, grow: true, keep: 1, frame: p[1], z, u: TE.scene.W ? clamp(x / TE.scene.W) : 1 });
  }
  // The heap of mud that two of them live in (mud in scene.js): one half of it behind him, the other one in front, and he is cut off where that
  // begins. put: paints him, so much lower.
  P.mud = function (c, q, up, sleepy, put) {
    if (!TE.sheets || !TE.sheets.any) return false;
    if (!has('mud.lip') || !has(q.id + '.P.rest') || !TE.sheets.ready(smallSheet(q.id))) return TE.sheets.coming(smallSheet(q.id));
    const V = TE.scene,
      own = Object.values(T().data).map(d => d.mud && d.mud[q.id]).find(Boolean) || {},
      h = q.heap === undefined ? 1 : q.heap,
      long = q.size * T().casts[q.id].fit;
    if (h <= 0) return true;
    const u = long / 100,
      x = q.x + (own.x || 0) * u,
      o = { units: 100, keep: 1, grow: h !== 1, z: TE.light.zone(q), u: clamp(q.x / V.W) },
      wide = long * (own.heap || 1) * h;
    TE.sheets.draw(c, 'mud.heap', x, q.y, wide, o);
    c.save();
    c.beginPath();
    c.rect(q.x - long * 2, q.y - long * 4, long * 4, long * 4 + 3 * u);
    c.clip();
    put(c, q, (1 - up) * TE.toads.at(q, 'bed'));
    c.restore();
    TE.sheets.draw(c, 'mud.lip', x, q.y, wide, o);
    if (sleepy && up < 0.5 && !q.show)
      for (let i = 0; i < 2; i++) {
        const p = (V.t * 0.3 + q.seed + i * 0.5) % 1;
        TE.sheets.draw(c, 'mud.z', q.x + q.size * (0.42 + p * 0.2), q.y - q.size * (0.5 + p * 0.5), long * (0.8 + 0.5 * p), { units: 100, frame: i, keep: 1, grow: 1, alpha: Math.min(1, (1 - p) * 2.4) });
      }
    return true;
  };
  // The block of ice round somebody: two sheets of tracing paper, one behind the other, cut with straight cuts, and where the lamp strikes them one
  // sees how thick they are. Whatever it has caught lies between them. Three blocks, so that two next to each other are two.
  const BLOCKS = [
      // the outline, from the lower left on, in shares of how far he reaches and of how high he is; then the plane that is turned to the light
      [[[-1, 0.06], [-1.05, -0.42], [-0.83, -0.94], [-0.12, -1.08], [0.66, -1.01], [1.02, -0.6], [0.95, 0], [0.5, 0.2], [-0.62, 0.21]], [[0.24, -1.045], [0.66, -1.01], [1.02, -0.6], [0.985, -0.3], [-0.1, 0.205], [-0.42, 0.208]]],
      [[[-0.93, 0.02], [-1.03, -0.66], [-0.6, -1.03], [0.2, -1.09], [0.9, -0.88], [1.04, -0.3], [0.97, 0.1], [0.3, 0.21], [-0.7, 0.18]], [[-0.24, -1.06], [0.2, -1.09], [0.4, -1.03], [-0.42, 0.19], [-0.7, 0.18], [-0.8, 0.11]]],
      [[[-1, -0.02], [-1, -0.74], [-0.42, -1.05], [0.44, -1.09], [0.97, -0.78], [1.03, -0.16], [0.86, 0.14], [0.08, 0.21], [-0.8, 0.15]], [[0.44, -1.09], [0.76, -0.9], [0.2, 0.2], [0.08, 0.21], [-0.26, 0.19]]]
    ],
    CRACKS = [
      [[-0.9, -0.6], [-0.52, -0.44], [-0.38, -0.62], [-0.02, -0.42]],
      [[0.5, -1], [0.3, -0.76], [0.38, -0.6], [-0.02, -0.42]],
      [[0.86, 0.06], [0.52, -0.12], [0.4, -0.3], [-0.02, -0.42]]
    ];
  // How high his ice is, in units. Over somebody who lies in the water it is only a sheet.
  const thickOf = (q, A) => Math.min(-A.top[1] + 6, 126) * (swims(q) ? FLAT : 1);
  function block(q, px, much) {
    const n = (q.i || 0) % BLOCKS.length,
      key = 'ice' + [q.id, n, much, px.toFixed(2), swims(q)],
      old = pile().get(key);
    if (old) return old;
    const A = T().casts[q.id],
      u = px / 100,
      w = Math.min(A.half * 1.03, 112) * u,
      h = thickOf(q, A) * u,
      x = Math.ceil(w * 1.1 + 3),
      y = Math.ceil(h * 1.12 + 3),
      low = Math.max(1, ((A.low + 5) * u) / (0.21 * h)), // down to the tips of his fingers
      cv = canvas(x * 2, y + Math.ceil(0.21 * h * low + 6)),
      k = cv.getContext('2d'),
      at = ([a, b]) => [x + a * w, y + b * h * (b > 0 ? low : 1)],
      [rim, plane] = BLOCKS[n].map(p => p.map(at)),
      path = (p, dx = 0, dy = 0) => {
        k.beginPath();
        p.forEach((v, i) => k[i ? 'lineTo' : 'moveTo'](v[0] + dx, v[1] + dy));
        k.closePath();
      },
      thick = Math.max(1, 1.5 * u);
    // the sheet behind, which shows on the side away from the lamp
    k.fillStyle = 'rgba(108,158,176,.5)';
    path(rim, -thick * 1.5, thick * 1.2);
    k.fill();
    k.globalCompositeOperation = 'destination-out';
    k.fillStyle = '#000';
    path(rim);
    k.fill();
    k.globalCompositeOperation = 'source-over';
    k.fillStyle = `rgba(186,218,228,${0.3 + much * 0.07})`;
    k.fill();
    k.fillStyle = `rgba(232,244,246,${0.26 + much * 0.03})`;
    path(plane);
    k.fill();
    // how thick it is, towards the lamp
    k.save();
    path(rim);
    k.clip();
    k.beginPath();
    k.rect(0, 0, cv.width, cv.height);
    rim.forEach((v, i) => k[i ? 'lineTo' : 'moveTo'](v[0] - thick, v[1] + thick));
    k.closePath();
    k.fillStyle = 'rgba(243,250,250,.85)';
    k.fill('evenodd');
    k.restore();
    // when there is a lot in there already, there is a cut in it: thin, with one side of it in the light
    if (much > 2)
      for (const [d, col] of [
        [0, 'rgba(70,118,138,.55)'],
        [thick * 0.8, 'rgba(247,252,252,.9)']
      ]) {
        k.beginPath();
        [[-0.62, -0.22], [-0.4, -0.36], [-0.47, -0.5], [-0.2, -0.72], [-0.44, -0.54], [-0.34, -0.36], [-0.58, -0.2]].forEach((v, i) => {
          const [X, Y] = at([v[0] * (n === 1 ? -0.8 : 1), v[1]]);
          k[i ? 'lineTo' : 'moveTo'](X + d, Y - d);
        });
        k.closePath();
        k.fillStyle = col;
        k.fill();
      }
    return pile().put(key, { key, cv, x: -x, y: -y, of: smallSheet(q.id) });
  }
  // o: since it broke, back: how much of it there is again, fill: how much it has caught, x, y: where he is
  P.ice = function (c, q, o) {
    if (!TE.sheets || !TE.sheets.any || !smallSheet(q.id)) return false;
    if (!TE.sheets.ready(smallSheet(q.id))) return TE.sheets.coming(smallSheet(q.id));
    const V = TE.scene,
      A = T().casts[q.id],
      long = q.size * A.fit,
      z = TE.light.zone(q),
      m = c.getTransform(),
      dots = Math.hypot(m.a, m.b),
      s = block(q, snug(q.id, long * dots), Math.round(o.fill * 4)),
      w = (Math.min(A.half * 1.03, 112) * long) / 100,
      h = (thickOf(q, A) * long) / 100,
      broke = o.since >= 0 && o.since < 0.2;
    c.save();
    if (!broke && o.back < 1) {
      c.beginPath();
      c.rect(o.x - w * 1.2, o.y + h * 0.4 - h * 1.6 * o.back, w * 2.4, h * 1.8);
      c.clip();
    }
    if (q.id === 'wood' && o.back >= 1 && o.fill > 0.25)
      for (let i = 0; i < Math.floor(o.fill * 3.9); i++)
        TE.flies.drawFly(c, 'fly', o.x + w * [0.72, -0.76, 0.1][i], o.y - h * [0.3, 0.56, 0.98][i], long * 0.3, 0, [0.9, -0.7, 2.6][i], 0.2);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(lit(s.key, s.cv, z, clamp(o.x / V.W)), Math.round(m.a * o.x + m.e) + s.x, Math.round(m.d * o.y + m.f) + s.y);
    c.setTransform(m);
    if (broke) {
      const k = clamp(o.since / 0.05);
      c.fillStyle = '#f3fafa';
      for (const p of CRACKS) {
        const line = p.map(([a, b]) => [o.x + lerp(p[0][0], a, k) * w, o.y + lerp(p[0][1], b, k) * h]);
        c.beginPath();
        line.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0], v[1]));
        for (let i = line.length - 2; i > 0; i--) c.lineTo(line[i][0] + long * 0.045, line[i][1] + long * 0.02);
        c.closePath();
        c.fill();
      }
    }
    c.restore();
    return true;
  };
  // A piece of it that flies off. The path of it is there already.
  P.flake = function (c, p) {
    if (!TE.sheets || !TE.sheets.any) return false;
    c.fillStyle = p.p[0][0] + p.p[1][0] > 0 ? 'rgba(232,244,246,.92)' : 'rgba(186,218,228,.92)';
    c.fill();
    return true;
  };
  // What somebody had for lunch, before there is anything else of him to be seen (arrivals.js).
  P.lunch = function (c, q) {
    const name = q.id + '.lunch';
    return has(name) && TE.sheets.draw(c, name, q.x, q.y + q.dropY - q.hop, q.size * T().casts[q.id].fit, { units: 100, keep: 1, z: TE.light.zone(q), u: clamp(q.x / TE.scene.W) });
  };
  // Out of paper they are half as wide again as they were, and in the old places every third face was behind somebody. So these are other ones: the same
  // corners of the pond, but worked out in such a way that in a full one, on a telephone and on a large screen, everybody can be seen, and so can you.
  // A kind that is not in here stays where it was.
  const PLACES = {
    // the last one used to be behind your hat, and it looked as if that had a tongue
    common: [[0.392, -0.02], [0.64, -0.02], [0.845, -0.02], [0.743, -0.02], [0.285, -0.02]],
    peeper: [[0.177, 0.283], [0.265, 0.248], [0.15, 0.327], [0.11, 0.339], [0.113, 0.102]],
    redeye: [[0.7, 0.209], [0.863, 0.206], [0.952, 0.136], [0.73, 0.306]],
    bullfrog: [[0.972, 0.562], [0.903, 0.68], [0.873, 0.78]],
    dart: [[0.083, 0.123], [0.169, 0.099], [0.047, 0.157], [0.273, 0.097]],
    surinam: [[0.811, 0.481], [0.263, 0.375], [0.915, 0.337]],
    wood: [[0.728, 0.076], [0.873, 0.107], [0.668, 0.077]],
    cane: [[0.126, 0.28], [0.036, 0.317], [0.151, 0.552], [0.043, 0.462], [0.046, 0.63]],
    spadefoot: [[0.243, 0.776], [0.215, 1.06], [0.046, 0.76]],
    glass: [[0.675, 0.117], [0.849, 0.226], [0.799, 0.331]],
    goliath: [[0.138, 0.096], [0.951, 0.104]],
    clawed: [[0.919, 0.189], [0.054, 0.1]],
    axolotl: [[0.76, 1.046], [0.902, 1.09], [0.619, 1.042]],
    purple: [[0.228, 0.699]]
  };
  // And whoever reigns has a place that nobody else has: beside you, a little further back, with nobody in front of his face, his crown or his belly, and
  // nobody's face behind the crown. It is kept free while there is no king.
  P.THRONES = { king: [0.225, 0.199], queen: [0.794, 0.196] };
  P.sit = function (seats) {
    if (!TE.sheets || !TE.sheets.any) return seats;
    P.sat = true;
    for (const id in seats) if (PLACES[id] && T().casts[id]) seats[id] = seats[id].map((p, i) => PLACES[id][i] || p);
    return seats;
  };
  // How high he is with all of his hats on, in shares of his size, for whoever cuts out a sheet for him.
  P.high = (id, hats) => (TE.toads.cutOut(id) ? (12 - T().casts[id].hat[1] + TE.toads.tall(hats)) / 100 : 0);
  // On a page there is as much room as a painted toad took up, and he had shorter arms. So by how much is this one smaller there?
  const PAGE = 0.72;
  // As large as he can be in a picture that is so wide, with all of his toes on it. whole: he is drawn as large as in the pond (pose.whole).
  P.widest = (id, w, whole) => (T().casts[id] && TE.sheets.any ? ((w / 2 - 1) * 100) / (T().casts[id].half * (whole ? 1 : PAGE)) : Infinity);
  // Where the ground is in a picture of the one who lies flat, in shares of its height. was: for the painted one, whose middle was there.
  P.lying = (was, now = 0.79) => (TE.toads.cutOut({ id: 'surinam' }) ? now : was);
  P.room = id => (TE.toads.cutOut(id) ? PAGE : 1);
  // Your face, very near, with something on its nose at x, y (the first postcard, ui.js).
  P.card = function (c, id, x, y, hats) {
    if (!TE.toads.cutOut(id)) return false;
    const [nx, ny] = T().casts[id].nose;
    TE.toads.drawToad(c, id, x - nx * 1.2, y - ny * 1.2 + 8, 120, { look: { x: 0, y: 0.5 }, hats, whole: true }, 2);
    return true;
  };

  /* ---------- the one who lies in the water ---------- */
  // She was a sticker on the pond. So whatever of her is under water is laid down before anybody else is, half clear, and it is never in front of a
  // neighbour; and her back, which is dry, comes when it is her turn. As soon as she leaves the water she is all one picture again.
  const FLAT = 0.76; // so much flatter than from straight above (kin-redeye-surinam-2.js)
  const floats = q => has(q.id + '.W.rest') && !q.hero && (!q.at || !!q.reigns || TE.scene.others.includes(q)) && !q.away && !q.on && !q.up && !q.hidden && !q.dropY && !q.home,
    swims = (P.swims = q => floats(q) && !(q.hop > 1));
  P.wet = id => has(id + '.W.rest'); // whoever stands for king does that in the water as well, and needs no leaf (court.js)
  P.under = function (c) {
    const V = TE.scene;
    for (const q of V.others.length ? [...V.toads, ...V.others] : V.toads) {
      if (!floats(q) || !TE.sheets.ready(smallSheet(q.id))) continue;
      const long = q.size * T().casts[q.id].fit,
        x = q.x + (q.dx || 0),
        y = q.y + (q.dip || 0),
        px = snug(q.id, long * V.dpr),
        t = V.t + (q.seed || 0) * 3,
        kicks = !V.calm && (t % 9 < 0.3 || Math.abs(q.sqv || 0) > 4),
        m0 = mind(q),
        now = [q.id + (tiny(q.id, long * V.dpr) ? '.W.few' : '.W.legs'), px, kicks ? 'half' : 'rest', 100],
        had = m0.legs && TE.sheets.there(...m0.legs) && m0.legs, // the last ones, while her sheet is asleep
        legs = TE.sheets.handy(...now) ? (m0.legs = now) : had || (TE.sheets.later(T().things[now[0]].in, c) ? null : now),
        s = legs && TE.sheets.cut(...legs),
        m = c.getTransform(),
        k = V.calm ? 0.45 : (t * 0.19) % 1;
      if (!TE.paperPond.deep(q.x, q.y - long * 0.25)) TE.paperPond.hole(c, x, y - long * 0.2, long * 1.34, long * 0.62);
      if (!swims(q) || !s) continue; // she has leapt, and the hole is still there
      TE.paperPond.ring(c, x, y - long * 0.24, long * (0.62 + 0.5 * k), k, 0.8);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha *= 0.58 * (q.show && q.show.t < 1.1 ? clamp((q.show.t - 0.85) / 0.23) : 1); // she is just coming up (arrivals.js)
      c.drawImage(lit(s.key, s.cv, TE.light.zone(q), clamp(q.x / V.W)), Math.round(m.a * x + m.e) + s.x, Math.round(m.d * y + m.f) + s.y);
      c.restore();
    }
  };

  /* ---------- the one who is seen from above ---------- */
  // She has no mouth that opens and nothing that hangs. She has a back, and there is somebody in it.
  function lies(c, id, x, y, size, pose, dots, z, who, set, fit) {
    const A = T().casts[id],
      V = TE.scene,
      only = pose.only || '', // as in big
      lamp = set === '.L.' && (only || (who && who.hero && V.lampK > 0 && V.lit)),
      long = size * fit,
      px = pose.cut || snug(id, long * dots),
      u = px / 100,
      airs = who ? who.breath || 0 : 0,
      share = z && V.W ? clamp(x / V.W) : 1,
      wet = who && set === '.P.' && swims(who),
      at = stand(c, x, y, long / px, pose, clamp((pose.squash || 0) - airs, -1.2, 1.4) * (wet ? 0.5 : 1), pose.flip),
      pre = id + (wet ? '.W.' : set),
      l = pose.look || { x: 0, y: 0 },
      e = l.each ? { x: (l.each[0].x + l.each[1].x) / 2, y: (l.each[0].y + l.each[1].y) / 2, lid: Math.min(l.each[0].lid, l.each[1].lid) } : l,
      shut = Math.max(pose.blink || 0, pose.gulp > 0.3 ? 1 : 0, e.lid || 0) > 0.5,
      kick = who && !wet && (who.hop > 1 || Math.abs(who.sqv || 0) > 4),
      far = set === '.P.' && tiny(id, long * dots),
      way = shut ? 'shut' : Math.abs(e.x) > 0.5 && Math.abs(e.x) > Math.abs(e.y) * 0.8 ? (e.x < 0 ? 'left' : 'right') : e.y < -0.5 ? 'up' : e.y > 0.6 ? 'down' : 'rest',
      had = who && !only ? mind(who) : {},
      put = (thing, frame, dx = 0, dy = 0, k = 1) => {
        if (!has(thing, frame)) return;
        let long = px * k;
        // Her sheet is asleep, so she stays as she is until it is up. What moves on her back can wait, and so can a page
        if (!TE.sheets.handy(thing, long, frame, 100)) {
          const f = had.lain;
          if ((dx || !who || !f) && TE.sheets.later(T().things[thing].in, c)) return;
          if (f && TE.sheets.there(f[0], f[1], f[2], 100)) [thing, long, frame] = f;
        } else if (who && !only && !dx) had.lain = [thing, long, frame];
        const s = TE.sheets.cut(thing, long, frame, 100),
          cv = lit(s.key, s.cv, z, share);
        c.drawImage(cv, Math.round(dx * u) + s.x, Math.round(dy * u) + s.y);
        if (who && !only && !dx) sits(c, mind(who), { q: who, M: at.M, cv, x: s.x, y: s.y, up: 0, clear: c.globalAlpha < 0.95 });
      };
    if (who && !only) Object.assign(mind(who), { id, u, lv: 0, H: A.heads && A.heads[0], A, nod: 0, z, M: at.M, plain: at.plain, seen: V.t, pose, size, dots });
    c.save();
    c.setTransform(...at.M);
    const herself = only !== 'moon' && only !== 'front';
    if (herself && far) put(wet ? id + '.W.far' : id + '.far', kick ? 'folded' : shut ? 'shut' : 'rest');
    else if (herself) {
      put(pre + (kick ? 'fold' : 'rest'), kick ? 'half' : way);
      // now and then a lid on her back goes up
      const places = Object.values(T().data)
          .map(q => q.places && q.places[id])
          .find(Boolean),
        t = who ? V.t + (who.seed || 0) * 7 : 0;
      if (pose.cape) TE.cape.paper(c, { id, px, u, z }, 'over', 'rest', undefined, 0, pose.cape);
      else if (places && who && !V.calm && !lamp) {
        const n = Math.floor(t / 11),
          s = t - n * 11,
          p = places[(n * 3) % places.length];
        if (s < 3) put(id + set + 'young', s < 0.25 || s > 2.75 ? 'peek' : s < 1 || s > 2.4 ? 'look' : Math.floor(s * 6) % 2 ? 'wave' : 'wave2', p[0], p[1] * (wet ? FLAT : 1), p[2] || 1);
      }
    }
    if (lamp && only !== 'front') moon(c, { id, px, u, z, A, grow: 0, hats: !!(pose.hats && pose.hats.length) }, false, 0.3, 0);
    if (only && only !== 'front') return void c.restore();
    if (pose.holds) glass(c, { id, px, u, z }, pose.holds);
    if (pose.hats && pose.hats.length) {
      const [hx, hy, turn = 0, k = 1] = A.hat;
      wears(who && !only && mind(who), hats(c, pose.hats, u, hx, wet ? hy * FLAT - 15 : hy, turn, k, pose, z, share)); // wet: further back, or it is in front of her eyes
    }
    c.restore();
    return true;
  }

  /* ---------- tongues ---------- */
  // They are laid down when all the animals have been, so nobody sits in front of one. Until then his mouth hangs open round the place where it is
  // going to be, and what is laid down here goes by where he stood when he was painted: his own dots, from the ground under his middle.
  const HOLD = 0.1;
  // Somebody's own space on this canvas. at: where the mouth of q is on it, if it is not the pond: the page has a sheet of glass of its own.
  function space(c, q, m, at) {
    const V = TE.scene;
    if (!at) return m.M;
    const t = c.getTransform(),
      p = V.mouthOf(q),
      [a, b, cx, d, e, f] = m.M.map(v => v / V.dpr),
      x = e + at[0] - p.x,
      y = f + at[1] - p.y;
    return [t.a * a + t.c * b, t.b * a + t.d * b, t.a * cx + t.c * d, t.b * cx + t.d * d, t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f];
  }
  // Where a place on the canvas is, in that space.
  function into(c, M, x, y) {
    const t = c.getTransform(),
      X = t.a * x + t.c * y + t.e - M[4],
      Y = t.b * x + t.d * y + t.f - M[5],
      n = M[0] * M[3] - M[1] * M[2] || 1;
    return [(M[3] * X - M[2] * Y) / n, (M[0] * Y - M[1] * X) / n];
  }
  // He has been painted just now, and he is somebody who has a mouth that opens.
  const ready = q => {
    const m = minds.get(q);
    return m && TE.scene.t - m.seen < HOLD && m.H && m.H.rim && m.A.mouth ? m : null;
  };
  // Somebody whose mouth is only a line, and who was never meant to put anything out of it (the Surinam toad). But whoever plays as her licks what is
  // new on the way to the Moon. Then the line opens a little, as wide as the tongue needs it, and that is where it comes from.
  const slits = new WeakMap();
  function slit(A) {
    let H = slits.get(A);
    if (!H) {
      const [l, r] = A.mouth.corners,
        [rx, ry] = A.mouth.root,
        mid = (l[0] + r[0]) / 2,
        line = Array.from({ length: 25 }, (_, i) => {
          const x = lerp(l[0], r[0], i / 24),
            e = 1 - Math.pow((x - mid) / (r[0] - mid || 1), 2),
            wide = Math.pow(clamp(1 - Math.pow((x - rx) / ((r[0] - l[0]) * 0.2), 2)), 0.6);
          return [x, lerp(lerp(l[1], r[1], i / 24), ry, e), wide];
        });
      slits.set(A, (H = { rim: line.map(([x, y, e]) => [x, y + 2.6 * e]), roof: line.map(([x, y, e]) => [x, y - 5 * e]), slit: ry - 5, sill: ry + 2.6 }));
    }
    return H;
  }
  const closed = q => {
    const m = minds.get(q);
    return m && TE.scene.t - m.seen < HOLD && m.M && m.A.mouth && m.A.mouth.corners && !(m.H && m.H.rim) ? m : null;
  };
  // It is in his mouth, on its way out or on its way down. What it has caught goes in after it.
  function goesIn(c, m, loads, x, y, k) {
    const V = TE.scene;
    if (loads[0]) TE.flies.drawFly(c, loads[0].id, x, y, loads[0].size * (0.12 + 0.4 * clamp(k)), 0, 0, undefined, '', loads[0]);
    if (loads[0]) m.last = coatOf(loads[0]);
    return true;
  }
  // so far along a path: [x, y], in units
  function along(p, s) {
    let i = 1;
    while (i < p.at.length - 1 && p.at[i] < s) i++;
    const t = clamp((s - p.at[i - 1]) / (p.at[i] - p.at[i - 1] || 1));
    return [lerp(p.line[i - 1][0], p.line[i][0], t), lerp(p.line[i - 1][1], p.line[i][1], t)];
  }
  const inks = ink => (!ink || ink === TE.scene.PINK || ink.mid === TE.scene.PINK.mid ? undefined : TE.tongue.paperOf(ink));
  // One tongue along p, k of the way out, with what is on it. rest: { ink, lag, flies: [[fly, how far along, how large, dx, dy]] }
  function tongue(c, q, m, M, p, k, load, o = {}) {
    const { u, lv, H, A, nod } = m,
      h = { id: m.id, px: u * 100, u, z: m.z, A, grow: 0, warts: 0 },
      big = has(m.id + '.L.lip') && q.hero,
      s = p.len * clamp(k),
      many = o.flies || [];
    c.save();
    c.setTransform(...M);
    c.translate(0, Math.round(nod * u));
    TE.tongue.draw(c, p, k, {
      rim: H.rim,
      roof: H.roof,
      ink: inks(o.ink),
      lag: o.lag,
      home: o.home,
      size: o.size,
      rise: o.rise,
      fly: load
        ? (c, ...at) => {
            if (o.hop) o.hop.legs(c); // out from under it
            fly(load)(c, ...at);
          }
        : undefined,
      lip: big
        ? (from, to) => {
            const l = piece(h, 'lip', 'lip' + lv);
            if (!l) return;
            c.save();
            c.beginPath();
            c.rect(from, -200, to - from, 400);
            c.clip();
            c.scale(1 / u, 1 / u);
            c.drawImage(l.cv, l.x, l.y);
            c.restore();
          }
        : undefined
    });
    if (o.hop) {
      c.save();
      c.scale(u, u);
      if (!load) o.hop.legs(c);
      o.hop.flies(c);
      c.restore();
    }
    for (const [f, at, size, dx = 0, dy = 0, was] of many) {
      let [x, y] = along(p, Math.min(s, at));
      // it was somewhere else a moment ago: [x, y, how much of that is left]
      if (was) (x = lerp(x, was[0] / u, was[2])), (y = lerp(y, (was[1] - Math.round(nod * u)) / u, was[2]));
      TE.flies.drawFly(c, f.id, x * u + dx, y * u + dy, size, 0, Math.sin((f.seed || f.t || 0) * 9) * 0.5, undefined, '', f);
    }
    c.restore();
    m.f = p.f;
    m.from = p.f;
    m.way = p.way;
    m.path = k < 1 ? TE.tongue.short(p, k) : p;
  }
  const coatOf = f => (/green|fly1/.test(f.id) ? 'green' : 'blue');

  /* ---------- off the wing ---------- */
  // From the first fly he has learned to go on to a second, and so on (chainFrom in scene.js). They have all been counted when the first one is
  // touched; this is only how it looks: the end of his tongue stays where it is, with the first one stuck on it, and out from under that one a
  // piece more goes on to the next. One after the other, with a beat between. Then it comes back the way it went, and brings them along.
  // Seconds, from the first touch. every: from one fly to the next, the more there are the quicker, or he would be at it until tomorrow.
  const HOP = { wait: 0.055, stay: 0.09 },
    paceOf = n => {
      const every = clamp(0.32 / n, 0.045, 0.105);
      return { every, go: every * 0.62, back: Math.min(0.11, 0.05 + 0.012 * n) };
    };
  // How far it is to this one, for the choice of who is next. Whoever is right behind the last one is as good as any, but nobody would see that the
  // tongue went anywhere: so rather the nearest of those who are clear of all he has, and in sight. Whoever is within reach is so all the same.
  P.leg = function (f, taken, d) {
    const V = TE.scene;
    if (taken[0].past || !TE.toads.cutOut(V.hero)) return d;
    const clear = Math.max(...taken.map(o => Math.max(o.size, f.size) * 1.6 - Math.hypot(f.x - o.x, f.y - o.y))), // over 0: how much too close
      out = f.x < 8 || f.x > V.W - 8 || f.y < 8 || V.behind(f.x, f.y);
    return (clear > 0 ? V.U + clear : d) + (out ? V.U * 2 : 0);
  };
  // Is there anything to be seen of it? Not if the first one is in his mouth already: then his tongue is as well (stub).
  function shows(q, n, x, y) {
    const m = TE.scene.mouthOf(q);
    return n > 0 && !!q.hero && TE.toads.cutOut(q) && Math.hypot(x - m.x, y - m.y) > gape(q);
  }
  // When does he get to each of them? Nothing, if there is nothing to be seen: then they come all at once.
  P.beat = function (taken) {
    const n = taken.length - 1;
    if (!shows(TE.scene.hero, n, taken[0].x, taken[0].y)) return null;
    const { every, go } = paceOf(n);
    return i => (i ? HOP.wait + (i - 1) * every + go : 0);
  };
  // He has just touched the first one (stepTongue in scene.js).
  P.hops = function (g) {
    const n = g.chain ? g.chain.length : 0,
      V = TE.scene;
    if (!shows(g.q, n, g.tx, g.ty)) return;
    const t = paceOf(n),
      from = Math.max(HOP.wait, g.hold - 0.04), // something large holds him up a little
      full = from + (n - 1) * t.every + t.go + HOP.stay;
    g.hops = {
      ...t,
      from,
      full,
      home: full + t.back,
      // on: how it hangs on his tongue. The first one may have got away, and the others are there all the same
      list: g.chain.map((f, i) => ({ f, x: f.x, y: f.y, on: g.load.find(o => o.x === f.x && o.y === f.y), side: i % 2 ? -1 : 1 }))
    };
    g.hold = g.hops.home;
    g.q.busy = Math.max(g.q.busy, g.hold + g.back);
    g.hops.list.forEach((o, i) => V.after(from + i * t.every, () => !g.over && (g.q.aimAt = { x: o.x, y: o.y, t: V.t + 0.25 })));
  };
  // A new lick, and this one was not done yet: where is f of it just now, if it is not with the first one? It runs home from there (shoot in scene.js).
  P.left = function (g, f) {
    const H = g.hops,
      i = H && g.t - g.out < H.home ? H.list.findIndex(o => o.on === f) : -1;
    if (i < 0) return null;
    const [x, y] = perch(g, [[g.tx, g.ty], ...H.list.map(o => [o.x, o.y])], legsOut(g), i).at;
    return { x, y };
  };
  // Number i of those that came along: where it is, and whether it still knows nothing about it.
  function perch(g, P, out, i) {
    const free = g.t - g.out < g.hops.full && out < i + 0.93;
    return { free, at: free || out >= i + 1 ? P[i + 1] : legAt(P, side(g), out) };
  }
  const side = g => i => g.hops.list[i].side;
  // How many legs of it are out just now, 0 to n. Each sets out fast, and is there for a moment before the next one leaves.
  function legsOut(g) {
    const { from, every, go, full, back, list } = g.hops,
      t = g.t - g.out;
    if (t >= full) return list.length * (1 - Math.pow(clamp((t - full) / back), 1.6));
    const i = Math.floor((t - from) / every);
    return i < 0 ? 0 : Math.min(list.length, i + 1 - Math.pow(1 - clamp((t - from - i * every) / go), 2.4));
  }
  // The place m legs along the way: whole numbers are flies. One leg is a slight bow, first to the one side and then to the other.
  function legAt(P, side, m) {
    const i = Math.min(P.length - 2, Math.floor(m)),
      t = m - i,
      v = 1 - t,
      [a, b] = [P[i], P[i + 1]],
      s = side(i) * 0.26,
      x = (a[0] + b[0]) / 2 + (b[1] - a[1]) * s,
      y = (a[1] + b[1]) / 2 - (b[0] - a[0]) * s;
    return [v * v * a[0] + 2 * v * t * x + t * t * b[0], v * v * a[1] + 2 * v * t * y + t * t * b[1]];
  }
  // to: from a place in the pond to a place on this canvas, where u dots are one unit of his. Under the first fly (the pieces), and over it (the flies).
  function hopper(g, u, to, his, ink) {
    const { list } = g.hops,
      V = TE.scene,
      P = [to(g.tx, g.ty), ...list.map(o => to(o.x, o.y))],
      out = legsOut(g);
    return {
      legs(c) {
        for (let i = 0; i < list.length && out > i; i++) {
          const k = Math.min(1, out - i),
            z = list[i].on ? (list[i].on.size * V.dpr) / u / 26 : 1,
            line = Array.from({ length: 11 }, (_, j) => [...legAt(P, side(g), i + (k * j) / 10), lerp(1, clamp(z, 0.8, 1.35), j / 10)]);
          TE.tongue.strip(c, line, 7.4 * lerp(1, his, 0.55), ink, true);
        }
      },
      // whoever it has not got to yet has no idea
      flies(c) {
        list.forEach(({ f, on }, i) => {
          if (!on) return;
          const { free, at } = perch(g, P, out, i),
            [x, y] = at,
            size = (on.size * V.dpr) / u;
          if (free) TE.flies.drawFly(c, on.id, x, y, size, V.t + on.t, on.rot, undefined, f.deep < 0 ? V.bg.light().sky[1] : '', f);
          else TE.flies.drawFly(c, on.id, x, y, size, 0, Math.sin((on.t || 0) * 9) * 0.4, undefined, '', on);
        });
      }
    };
  }
  // A lick (drawTongue in scene.js). g: out, stuck there, and home again with whatever it has caught.
  P.tongue = function (c, g) {
    const { q } = g;
    if (!TE.toads.cutOut(q.twin || q)) return false;
    if (g.over && q.hero) return true; // the long one has taken over a moment ago, and he only has the one
    if (q.giga && TE.paperActs1.strikes(c, g)) return true; // he has stepped out in front, and is far too large for what follows
    const V = TE.scene,
      m = ready(q),
      n = m || closed(q);
    if (!n) return false;
    const far = stub(g);
    if (far < 1) return goesIn(c, n, g.hit ? g.load : [], lerp(g.m.x, g.tx, g.k), lerp(g.m.y, g.ty, g.k), far);
    // while he is off the wing the others are not on his tongue yet (hopper)
    const hops = g.hops && g.t - g.out < g.hops.home ? g.hops : null,
      ink = V.ink && V.ink(q),
      load = g.hit && !(hops && hops.list[0].on === g.load[0]) ? g.load[0] : null; // the first one, unless that got away
    if (!m) return slim(c, q, n, g.tx, g.ty, g.k, g.w, ink, g);
    const { M } = m,
      dot = (V.dpr * 100) / 100,
      lift = Math.round(m.nod * m.u),
      [x, y] = into(c, M, g.tx, g.ty),
      wide = load ? load.size : g.target && g.target.size,
      swings = g.from && g.t < g.out;
    if (!q.hero && !chosen(q)) return slim(c, q, m, g.tx, g.ty, g.k, g.w, ink, g);
    const p = TE.tongue.path({ x: 0, y: 0 }, { x, y: y - lift }, 100 * m.u, {
      id: m.id,
      fly: wide ? wide * dot : undefined,
      bare: g.hit && !load,
      way: g.way,
      f: g.f
    });
    g.way = p.way;
    g.f = p.f;
    if (swings && !g.was) g.was = m.path;
    let path = p,
      k = g.k;
    if (swings) {
      k = 1;
      if (g.was) path = TE.tongue.bend(g.was, p, 1 - Math.pow(1 - clamp(g.t / g.out), 3));
    } else if (g.t > g.out) k = lerp(Math.min(1, p.home / p.len), 1, g.k); // it stops where his mouth begins, and not under his feet
    const gone = 1 - g.k,
      flies = [],
      len = path.len * k;
    // the others that came along with the first, one behind the other, and those that were on it before
    const to = (x, y) => {
        const [X, Y] = into(c, M, x, y);
        return [X / m.u, (Y - lift) / m.u];
      },
      hop = hops && hopper(g, m.u, to, TE.tongue.broad(m.id), ink || V.PINK),
      apart = g.hops ? Math.min(1, gone * 6) : 1; // they have all come back to where the first one is, and then they fall into line
    if (!hop) g.load.slice(1).forEach((f, i) => flies.push([f, len - (i + 1) * Math.min(26, (len * 0.7) / g.load.length) * apart, f.size * dot * (0.6 + 0.4 * g.k), (i % 2 ? 1 : -1) * 5 * m.u * apart]));
    for (const b of g.riders) {
      const k = clamp(b.t / 0.17);
      if (b.t > 0 || b.x !== undefined) flies.push([b, len * (1 - k), b.size * dot * (1 - 0.5 * k), 0, 0, b.x === undefined ? null : [...into(c, M, b.x, b.y), 1 - clamp(b.t / 0.07)]]);
    }
    // as far as it goes, and what hangs on it. If it goes on from one fly to the next, who knows
    const X = path.line.map(q => path.x + q[0] * path.u),
      Y = path.line.map(q => path.y + q[1] * path.u + lift),
      room = [60 * m.u + 0.8 * dot * Math.max(0, wide || 0, ...g.load.map(f => f.size), ...g.riders.map(f => f.size))].map(z => [Math.min(...X) - z, Math.min(...Y) - z, Math.max(...X) + z, Math.max(...Y) + z])[0];
    behind(c, q, m, m.A.mouth.root[0] * m.u, (Math.max(...m.H.rim.map(p => p[1])) - (path.over ? 6 : 0)) * m.u + lift, (c, M) =>
      tongue(c, q, m, M, path, k, load, {
        ink,
        lag: load ? 0 : g.t < g.out ? 1 : 0.5,
        size: lerp(1, Math.min(1, 0.45 / path.fk), Math.pow(gone, 0.8)),
        flies,
        hop
      }),
      g.hops ? undefined : room
    );
    if (load) m.last = coatOf(load);
    return true;
  };

  // There may be two dozen of them at the same time, and nobody looks at one for long: so the nearest few get a whole sheet of paper with a crease
  // in it, and the others one strip. It comes up from behind his lower lip all the same.
  const FEW = 4;
  function chosen(q) {
    const V = TE.scene,
      list = V.tongues.filter(g => !g.over && !g.q.hero).map(g => g.q);
    return list.length <= FEW || list.sort((a, b) => b.v - a.v).indexOf(q) < FEW;
  }
  // Where a picture lies on the canvas: [left, top, right, bottom]. on: as in row
  function spot([a, b, , , e, f], w, h, x, y, dx = 0, dy = 0, turn = 0) {
    const k = Math.hypot(a, b),
      C = Math.cos(turn),
      Z = Math.sin(turn),
      X = [x * C - y * Z, (x + w) * C - y * Z, x * C - (y + h) * Z, (x + w) * C - (y + h) * Z],
      Y = [x * Z + y * C, (x + w) * Z + y * C, x * Z + (y + h) * C, (x + w) * Z + (y + h) * C];
    return [e + (dx + Math.min(...X)) * k, f + (dy + Math.min(...Y)) * k, e + (dx + Math.max(...X)) * k, f + (dy + Math.max(...Y)) * k];
  }
  // Tongues are laid down when everybody has been painted. If somebody sits in front of this mouth, the tongue comes up from behind him, and not out of
  // his forehead: what he looks like is cut out of it, hat and all. paint(c, M) lays it down; rx, ry: where it begins, in the dots of q.
  // room: how much room it takes up at most, [left, top, right, bottom] in his dots, for whoever knows. There may be forty at once, and then it is only cut
  // loose as far as somebody is in front of it: everything above their heads goes straight down.
  let loose = null;
  function behind(c, q, m, rx, ry, paint, room) {
    const hit = [],
      [a, b, cx, d, e, f] = m.M,
      x0 = a * rx + cx * ry + e,
      y0 = b * rx + d * ry + f;
    let l = 1e9,
      t = 1e9,
      r = 0,
      z = 0;
    if (!q.hero && m.no && row[m.no - 1] && row[m.no - 1].q === q)
      for (let i = m.no; i < row.length; i++) {
        const o = row[i];
        if (o.q === q || o.clear) continue;
        if (!o.at) o.at = [spot(o.M, o.cv.width, o.cv.height + o.up, o.x, o.y - o.up), ...(o.on || []).map(([cv, x, y, ...at]) => spot(o.M, cv.width, cv.height, x, y, ...at))];
        if (!o.at.some(b => x0 >= b[0] && x0 <= b[2] && y0 >= b[1] && y0 <= b[3])) continue;
        hit.push(o);
        for (const b of o.at) {
          l = Math.min(l, b[0]);
          t = Math.min(t, b[1]);
          r = Math.max(r, b[2]);
          z = Math.max(z, b[3]);
        }
      }
    if (!hit.length) return paint(c, m.M);
    l = Math.max(0, Math.floor(l) - 4);
    t = Math.max(0, Math.floor(t) - 4);
    const w = Math.min(c.canvas.width, Math.ceil(r) + 4) - l,
      h = Math.min(c.canvas.height, Math.ceil(z) + 4) - t;
    if (!(w > 0 && h > 0)) return paint(c, m.M);
    if (room) {
      const [L, T, R, B] = spot(m.M, room[2] - room[0], room[3] - room[1], room[0], room[1]).map((v, i) => clamp(i < 2 ? Math.floor(v) - 2 : Math.ceil(v) + 2, 0, i & 1 ? c.canvas.height : c.canvas.width)),
        from = clamp(t, T, B);
      if (R <= l || L >= l + w || from >= B) return paint(c, m.M);
      if (from > T) {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.beginPath();
        c.rect(L, T, R - L, from - T);
        c.clip();
        paint(c, m.M);
        c.restore();
      }
      return void apart(c, m, paint, hit, L, from, R - L, B - from);
    }
    // where he is not, as always
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.beginPath();
    c.rect(0, 0, c.canvas.width, c.canvas.height);
    c.rect(l, t, w, h);
    c.clip('evenodd');
    paint(c, m.M);
    c.restore();
    // and where he is, on a sheet of its own
    apart(c, m, paint, hit, l, t, w, h);
  }
  // Somewhere on the canvas: it is laid down on a sheet of its own, whoever sits in front of it is cut out of that, and then it goes in its place.
  function apart(c, m, paint, hit, l, t, w, h) {
    if (!(w > 0 && h > 0)) return;
    if (!loose) loose = document.createElement('canvas').getContext('2d');
    const s = loose,
      off = ([a, b, c, d, e, f]) => [a, b, c, d, e - l, f - t];
    s.canvas.width = w; // it is empty again, and no larger than it has to be: each time somebody has copied from it all of it is copied once more
    s.canvas.height = h;
    TE.paperFlies.part = s;
    paint(s, off(m.M));
    TE.paperFlies.part = null;
    s.save();
    s.globalCompositeOperation = 'destination-out';
    for (const o of hit) {
      s.setTransform(...off(o.M));
      o.paint ? o.paint(s) : lay(s, o);
      for (const [cv, x, y, dx, dy, turn] of o.on || []) {
        s.setTransform(...off(o.M));
        s.translate(dx, dy);
        s.rotate(turn);
        s.drawImage(cv, x, y);
      }
    }
    s.restore();
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(s.canvas, l, t);
    c.restore();
  }
  // x, y: where it is going, on this canvas. w: half as wide as it is, in pixels.
  function slim(c, q, m, x, y, k, w, ink, g) {
    const { M, u, A } = m,
      V = TE.scene,
      H = m.H && m.H.rim ? m.H : slit(A),
      [X, Y] = into(c, M, x, y),
      rx = A.mouth.root[0],
      low = Math.max(...H.rim.map(p => p[1])),
      high = Math.min(...H.roof.map(p => p[1])),
      n = H.rim.length - 1,
      hang = g && g.hang,
      ex = hang ? rx + clamp((X / u - rx) * 0.4, -14, 14) : X / u,
      ey = hang ? low + 15 : Y / u,
      over = ey > H.rim[0][1] && Math.abs(ex) < 140,
      a = over ? [rx, H.slit ? H.slit + 1.8 : lerp(high, low, 0.36)] : [rx, low + 4],
      b = over ? [rx + ex * 0.05, H.slit ? H.sill : low - 2] : [rx + ex * 0.02, lerp(high, low, 0.35)],
      d = Math.hypot(ex - b[0], ey - b[1]),
      tx = lerp(b[0], ex, k),
      ty = lerp(b[1], ey, k),
      cx = b[0] + (tx - b[0]) * 0.15,
      cy = b[1] - (over ? -0.3 : 0.42) * d * k,
      wide = w * V.dpr * 5 + 6,
      xs = [a[0], b[0], cx, tx],
      ys = [a[1], b[1], cy, ty],
      room = [Math.min(...xs) * u - wide, Math.min(...ys) * u - wide, Math.max(...xs) * u + wide, Math.max(...ys) * u + wide]; // in there is all of it
    if (H.slit) w = Math.min(w, (10 * u) / (1.7 * V.dpr)); // never wider than the place it comes out of
    // it comes up from behind the lower lip, or down from behind the upper one
    const lips = (c, more = 0) => {
      const L = over ? H.roof : H.rim,
        left = Math.min(L[0][0] * u, room[0]) - 9 - more, // a large piece of scissor work, and there may be forty of them: so no further than there is something
        right = Math.max(L[n][0] * u, room[2]) + 9 + more,
        end = over ? Math.max(low * u, room[3]) + 9 + more : Math.min(high * u, room[1]) - 9 - more;
      c.beginPath();
      L.forEach((p, i) => (i ? c.lineTo(p[0] * u, p[1] * u) : c.moveTo(p[0] * u, p[1] * u)));
      c.lineTo(right, L[n][1] * u);
      c.lineTo(right, end);
      c.lineTo(left, end);
      c.lineTo(left, L[0][1] * u);
      c.closePath();
      c.clip();
    };
    behind(c, q, m, (a[0] + b[0]) * 0.5 * u, (over ? (a[1] + b[1]) * 0.5 : low) * u, (c, M) => {
      c.save();
      c.setTransform(...M);
      if (H.slit) {
        c.fillStyle = '#170d15';
        c.fill(trace(m.id + 'slit' + u, [...H.rim, ...H.roof.slice().reverse()], u));
      }
      if (!over || H.slit) lips(c);
      TE.tongue.strip(
        c,
        [
          [a[0] * u, a[1] * u, over ? 0.9 : H.slit ? 1.7 : 2.1],
          [b[0] * u, b[1] * u, 1.35],
          [cx * u, cy * u, tx * u, ty * u]
        ],
        w * V.dpr,
        ink || V.PINK
      );
      if (over) {
        // where it comes from it is dark
        const z = w * V.dpr * 1.5;
        c.fillStyle = 'rgba(46,12,28,.55)';
        c.fillRect(a[0] * u - z, a[1] * u - 1, 2 * z, (b[1] - a[1]) * u * (H.slit ? 0.8 : 0.55) + 1);
      }
      c.restore();
    }, H.slit ? undefined : room);
    const on = g ? [...(g.load || []), ...((q.hero && g.riders) || [])] : [];
    if (on.length) {
      c.save();
      c.setTransform(...M);
      if (!over) lips(c, Math.max(...on.map(f => f.size)) * V.dpr);
      // the first one at the end of it. On yours the others hang one behind the other, on everybody else's nobody can count them
      const hang = (f, v, z) => {
        const e = 1 - v;
        TE.flies.drawFly(c, f.id, (e * e * b[0] + 2 * v * e * cx + v * v * tx) * u, (e * e * b[1] + 2 * v * e * cy + v * v * ty) * u, f.size * V.dpr * z, 0, 0, undefined, '', f);
      };
      if (g.load) g.load.forEach((f, i) => hang(f, q.hero ? 1 - Math.min(0.8, i * Math.min(0.12, 0.8 / g.load.length)) : 1, 0.5 + 0.5 * Math.min(1, k * 1.8)));
      if (g.riders && q.hero) for (const f of g.riders) if (f.t > 0) hang(f, 1 - clamp(f.t / 0.17), 1 - 0.5 * clamp(f.t / 0.17));
      c.restore();
    }
    return true;
  }

  // The long one, that stays out for as long as somebody holds it (drawLong in scene.js). w: { m, x, y: its end, on: what sticks to it, home }
  P.long = function (c, w) {
    const V = TE.scene,
      q = V.hero;
    if (!w || !TE.toads.cutOut(q)) return false;
    const m = ready(q),
      n = m || closed(q);
    if (!n) return false;
    const far = stubby(w);
    if (far < 1) {
      goesIn(c, n, w.home >= 0 ? w.on : [], w.m.x, w.m.y, far);
      if (w.tip) w.tip(c, w);
      return true;
    }
    if (!m) {
      const home = w.home >= 0 && w.from;
      slim(c, q, n, home ? w.from[0] : w.x, home ? w.from[1] : w.y, home ? 1 - Math.pow(clamp(w.home / (w.back || 0.17)), 2) : 1, V.U * 0.0145 * clamp(q.size / (V.U * 0.23), 0.8, 1.2) * (w.fat || 1), V.ink && V.ink(q), { load: w.on, hang: dangles(w) });
      if (w.tip) w.tip(c, w);
      return true;
    }
    const back = w.home >= 0 && w.from,
      [x, y] = into(c, m.M, back ? w.from[0] : w.x, back ? w.from[1] : w.y),
      lift = Math.round(m.nod * m.u),
      load = w.on[0] && w.on[0].t > 0.02 ? w.on[0] : null,
      hang = dangles(w),
      goal = w.by && !back && w.fx !== undefined ? into(c, m.M, w.fx, w.fy) : null,
      ask = way =>
        TE.tongue.path({ x: 0, y: 0 }, { x: hang ? x * 0.45 : x, y: y - lift }, 100 * m.u, { id: m.id, fly: load ? load.size * 0.9 * V.dpr : undefined, bare: !load, way: hang ? 'down' : way, f: w.f, stays: true, goal: goal && { x: goal[0], y: goal[1] - lift } }),
      S = w.paper || (w.paper = { way: '', since: V.t, bend: null, last: V.t }),
      dt = clamp(V.t - S.last, 0, 0.05);
    S.last = V.t;
    let p = ask(back ? S.way : undefined),
      k = 1;
    // It may go round the other side of his eyes now. It does not jump there.
    if (!S.way) S.way = p.way;
    else if (p.way !== S.way && !S.bend) {
      if (V.t - S.since > 0.06) {
        S.bend = { from: m.path || p, e: 0, was: S.way };
        S.way = p.way;
      } else p = ask(S.way);
    } else if (p.way === S.way) S.since = V.t;
    if (S.bend) {
      if (p.way !== S.way) p = ask(S.way);
      const flips = (S.bend.was === 'down') !== (S.way === 'down'),
        e = (S.bend.e = Math.min(1, S.bend.e + dt / (flips ? 0.13 : 0.09)));
      if (e >= 1) S.bend = null;
      // From over the lip to up and out: it goes nearly home on the one way, and comes out again on the other.
      else if (flips) {
        if (e < 0.45) p = ask(S.bend.was);
        k = lerp(1, Math.min(1, 62 / p.len), Math.sin(Math.PI * (e < 0.45 ? e / 0.9 : (e + 0.1) / 1.1)));
      } else p = TE.tongue.bend(S.bend.from, p, e * e * (3 - 2 * e), !!w.by || p.limp > 0.5);
    }
    w.f = p.f;
    if (back) k = lerp(1, Math.min(1, p.home / p.len), Math.pow(clamp(w.home / (w.back || 0.17)), 2));
    else if (w.t < 0.06 && !m.path) k = clamp(w.t / 0.06, 0.1);
    const flies = [],
      len = p.len * k,
      gap = Math.min((V.U * 0.021 * V.dpr) / m.u, (len * 0.8) / Math.max(1, w.on.length));
    for (let i = w.on.length - 1; i > 0; i--) {
      const b = w.on[i],
        near = clamp((len - i * gap) / 40, 0.55, 1),
        was = b.at && b.t < 0.13 ? [...into(c, m.M, b.at.x, b.at.y), 1 - clamp((b.t - 0.05) / 0.08)] : null; // off the wing, and not back yet
      flies.push([b, len - i * gap - 10, b.size * 0.8 * V.dpr * near, Math.sin(i * 2.4) * V.U * 0.011 * V.dpr, Math.cos(i * 2.4) * V.U * 0.009 * V.dpr, was]);
    }
    tongue(c, q, m, m.M, p, k, load, { ink: V.ink && V.ink(q), lag: 0.35, size: back ? lerp(1, Math.min(1, 0.45 / p.fk), Math.pow(1 - k, 0.8)) : 1, flies });
    if (load) m.last = coatOf(load);
    if (w.tip) w.tip(c, w);
    return true;
  };

  // A tongue on its way to anything else: over his own face, across the page, to the Moon. line: as in scene.js. Only where it ends matters.
  P.path = function (c, w, line, ink, q = TE.scene.hero) {
    const V = TE.scene,
      m = ready(q) || closed(q),
      p0 = m && V.mouthOf(q),
      [ex, ey] = line[line.length - 1].slice(line[line.length - 1].length > 3 ? 2 : 0),
      own = c === V.c;
    if (!m || (own && Math.hypot(line[0][0] - p0.x, line[0][1] - p0.y) > 0.12 * q.size + 2)) return TE.tongue.strip(c, line, w, ink);
    // shorter than half his mouth it is still in it, and before it can come out his mouth has to be open: that is the next picture
    if (Math.hypot(ex - line[0][0], ey - line[0][1]) < gape(q) * 0.45) return (m.in = m.n), true;
    m.out = m.n; // so his mouth stays open in the next picture as well
    const { heads } = m.A,
      opens = m.H && m.H.rim;
    if (opens ? !m.was : q.hero && heads && heads[5] && heads[5].rim) return true;
    if (!q.hero || !opens) return slim(c, q, m, ex, ey, 1, w, ink);
    const M = space(c, q, m, own ? null : line[0]),
      [x, y] = into(c, M, ex, ey),
      lift = Math.round(m.nod * m.u),
      p = TE.tongue.path({ x: 0, y: 0 }, { x, y: y - lift }, 100 * m.u, { id: m.id, bare: true, f: m.f, stays: true });
    tongue(c, q, m, M, p, 1, null, { ink, lag: 0.25 });
    return true;
  };

  // On the way to the Moon: yours in the middle, and everybody else's wound round it. at(y, k): where the k-th of them is at that height.
  P.rope = function (c, H, U, tip, at) {
    if (!TE.sheets || !TE.sheets.any) return false;
    const strand = k => {
      const line = [],
        top = tip + Math.abs(k) * U * 0.05;
      for (let y = H + 30; y > top; y -= 14) line.push([at(y, k), y]);
      TE.tongue.strip(c, line, U * (k ? 0.0095 : 0.027), TE.scene.PINK);
    };
    // those that are behind it just now have been laid down before it
    for (const k of [-3, 2, -1, 0, 1, -2, 3]) strand(k);
    return true;
  };
  // A cow has one as well, broad all the way along. m: her mouth, by way of q to the end of it. on: it lies flat against somebody's head.
  P.cow = function (c, m, q, tip, w, on) {
    if (!TE.sheets || !TE.sheets.any) return false;
    const line = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        v = 1 - t;
      line.push([v * v * m[0] + 2 * v * t * q[0] + t * t * tip[0], v * v * m[1] + 2 * v * t * q[1] + t * t * tip[1], lerp(0.85, on ? 1.35 : 1.1, t)]);
    }
    TE.tongue.strip(c, line, w * 0.95, TE.scene.PINK);
    return true;
  };

  /* ---------- who is who ---------- */
  // The pond says who it is painting, so that he can be told from a picture of somebody like him.
  if (root.document)
    document.addEventListener('DOMContentLoaded', () => {
      if (!TE.scene || !TE.sheets.any) return;
      // The painted pictures of the shop have painted toads in them, cut out along the painted head and with a heavy line round them. As long as there
      // is one that has not been cut out of paper, everything in it is painted.
      for (const set of Object.values(TE.icons || {}))
        for (const k of typeof set === 'object' ? Object.keys(set) : [])
          if (typeof set[k] === 'function') {
            const f = set[k];
            set[k] = (...a) => {
              painted++;
              try {
                return f(...a);
              } finally {
                painted--;
              }
            };
          }
      TE.scene.join('pose', (q, pose) => {
        pose.who = q;
      });
    });

  P.big = big;
  P.mind = mind;
  P.want = want;
  Object.assign(P, { has, largeSheet, smallSheet, trace, fly, stand, TAU });
  // Somebody very large (paper-giants.js): always the large cut, if there is one. px: dots for 100 of his units
  P.large = (c, id, px, pose, z = '') => (has(id + '.L.body') ? big(c, id, 0, 0, px, pose, 1, z, null) : has(id + '.L.rest') && lies(c, id, 0, 0, px, pose, 1, z, null, '.L.', 1));
  P.level = level;
  // Somebody who has been painted once and is laid down many times over (the twenty of paper-acts2.js). M: where he lies this time, f: { cv, x, y: where
  // his feet are on it, long: how many dots are a hundred units, open }. He has a mouth like anybody else, and a tongue that comes out of it.
  P.twin = (c, q, f, M) => {
    const A = T().casts[q.id];
    if (!A || !A.heads) return;
    const m = mind(q),
      lv = f.open ? level(1) : 0;
    Object.assign(m, { id: q.id, u: f.long / 100, lv, H: A.heads[lv], A, nod: -0.27, z: '', M, plain: false, seen: TE.scene.t });
    sits(c, m, { q, M, cv: f.cv, x: -f.x, y: -f.y, up: 0, clear: false });
    const [x, y] = A.mouth.root.map(v => v * m.u),
      { dpr } = TE.scene;
    q.twin = q.id;
    q.curl = { x: (M[0] * x + M[4]) / dpr, y: (M[3] * y + M[5]) / dpr }; // where that begins (mouthOf in scene.js)
  };
  // Something large that stands in among them for a while and is nobody of theirs (a giant, a lump of mud): whoever sits behind it has his tongue come
  // up from behind it. box: [left, top, right, bottom]. paint(c): the thing itself once more, to be cut out, as far as the box goes.
  P.inFront = (c, [l, t, r, b], paint) => {
    const m = c.getTransform(),
      M = [m.a, m.b, m.c, m.d, m.e, m.f],
      X = [l, r, l, r].map((x, i) => m.a * x + m.c * [t, t, b, b][i] + m.e),
      Y = [l, r, l, r].map((x, i) => m.b * x + m.d * [t, t, b, b][i] + m.f);
    const only = c => (c.save(), c.beginPath(), c.rect(l, t, r - l, b - t), c.clip(), paint(c), c.restore());
    sits(c, {}, { q: paint, M, paint: only, at: [[Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]] });
  };
  // How far down his jaw hangs just now, on the pond. Nothing while his mouth is shut.
  P.chin = q => {
    const m = ready(q);
    return m && m.lv ? (m.M[3] * (Math.max(...m.H.rim.map(p => p[1])) + 7) * m.u + m.M[5]) / TE.scene.dpr : -1e9;
  };
  P.licks = q => TE.scene.tongues.some(g => g.q === q && !g.over && stub(g) >= 1);
  if (TE.paperKin) TE.paperKin.wrap(P); // from here on they all know the names of the rare ones
})(typeof window !== 'undefined' ? window : globalThis);
