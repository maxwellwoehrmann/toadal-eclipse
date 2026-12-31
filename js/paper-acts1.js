/* Toadal Eclipse: what ten of the giga frogs do, out of paper. The common toad, the peeper, the red-eyed tree frog, the bullfrog and the dart frog
   (acts-a.js); the Surinam toad, the wood frog, the cane toad, the spadefoot and the glass frog (acts-b.js); and the stone from acts.js.
   What happens, when, and what it is worth is all said there, where it always was. Here is only what it looks like, and each function says whether it has
   painted anything: without a table of sheets none of them does, and everything is painted by hand.

   Nothing in here glows, and nothing gets fainter. Where it gets dark, that is three sheets with a hole cut into each of them, one hole larger than the
   other. A ring gets thinner until it comes apart. What turns to glass is turned over like a card.
   Few of these are pictures, because most of them change their size or their place in every frame, and are cut on the spot: only the ten buttons, a heart, some
   frost, a leaf, an old carp and a stone (workshop/paper/things/acts1.js and acts1-large.js). */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    S = TE.sheets,
    V = TE.scene,
    P = (TE.paperActs1 = {}),
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    ramp = (t, a, b) => clamp((t - a) / (b - a)),
    soft = t => t * t * (3 - 2 * t),
    // a number between 0 and 1 for each whole one, always the same
    pick = i => {
      const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
  const MINT = '#c0dba2',
    CREAM = '#efdfae',
    LILY = '#f4eedb',
    GOLD = '#efb137',
    GREY = '#8fb0a4',
    BLUE = '#3f86d6',
    ICE = '#dfeceb',
    DARK = '#0c181b',
    SHADE = 'rgba(6,18,24,.36)';
  const on = () => !!S && S.any && !!TE.paperPowers && TE.paperPowers.on;
  Object.defineProperty(P, 'on', { get: on });

  /* ---------- the sheets ---------- */
  // The buttons are painted once and kept (strip.js), so their pictures have to be there before the first button is. What is large is fetched as soon as
  // there is somebody who is going to want it.
  const TEN = ['common', 'peeper', 'redeye', 'bullfrog', 'dart', 'surinam', 'wood', 'cane', 'spadefoot', 'glass'],
    LARGE = ['wood', 'cane', 'glass'],
    has = (save, list) => !!save && !!save.giga && list.some(k => save.giga[k]);
  if (S) {
    S.first(save => (has(save, TEN) ? ['acts1'] : []));
    S.soon(save => ['acts1', ...(has(save, LARGE) ? ['acts1-large'] : [])]);
  }
  let look = 3;
  V.join('step', dt => {
    if ((look -= dt) > 0 || !on()) return;
    look = 2;
    S.want('acts1');
    if (has(TE.game && TE.game.state, LARGE)) S.want('acts1-large');
  });
  P.icons = list => {
    for (const kind in list) {
      const old = list[kind];
      list[kind] = (c, r) => (on() && TE.paperIcons.lay(c, 'acts1.icon.' + kind, { size: r / 24 })) || old(c, r);
    }
  };

  /* ---------- scissors ---------- */
  // Whatever path(dx, dy) puts down: a hard shadow to the lower left, a lit edge to the upper right, and the paper.
  const pieces = (c, path, col, o) => TE.paperPowers.pieces(c, path, col, o);
  const lines = (c, pts, dx = 0, dy = 0) => {
    for (let i = 0; i < pts.length; i++) c[i ? 'lineTo' : 'moveTo'](pts[i][0] + dx, pts[i][1] + dy);
    c.closePath();
  };
  // Something round, cut by hand. n: how many cuts
  function round(c, x, y, rx, ry = rx, n = 16, seed = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + seed,
        k = 0.96 + 0.07 * pick(i + seed * 31);
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
    }
    c.closePath();
  }
  // Part of a hoop, from a to b, that runs out to a point at both ends.
  function bow(c, x, y, r, w, a, b, flat = 1) {
    const n = Math.max(5, Math.ceil(((b - a) * Math.min(r, 700)) / 22)),
      at = (i, d) => {
        const t = lerp(a, b, i / n),
          z = r + d * w * 0.5 * Math.pow(Math.min(1, Math.min(i, n - i) / (n * 0.34)), 0.7);
        return [x + Math.cos(t) * z, y + Math.sin(t) * z * flat];
      };
    for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 1));
    for (let i = n; i >= 0; i--) c.lineTo(...at(i, -1));
    c.closePath();
  }
  // A whole one. Its inside is cut the other way round, so that it is a hole.
  function hoop(c, x, y, r, w, seed = 0) {
    const n = clamp(Math.ceil(r / 5), 14, 72),
      at = (i, d) => {
        const t = (i / n) * TAU,
          z = Math.max(0, r * (1 + 0.007 * Math.sin(t * 3 + seed) + 0.004 * Math.sin(t * 8 + seed * 2)) + (d * w * (1 + 0.16 * Math.sin(t * 2 + 1 + seed))) / 2);
        return [x + Math.cos(t) * z, y + Math.sin(t) * z];
      };
    for (let i = 0; i < n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 1));
    c.closePath();
    for (let i = n; i > 0; i--) c[i < n ? 'lineTo' : 'moveTo'](...at(i, -1));
    c.closePath();
  }
  // What is left of a ring at each age, in degrees: four times it is cut again.
  const TORN = [null, [[-38, 96], [108, 214], [228, 312]], [[-30, 62], [80, 148], [172, 226], [250, 318]], [[-14, 34], [94, 132], [190, 216], [276, 304]]];
  function torn(c, x, y, r, w, age, turn = 0) {
    if (!age) return hoop(c, x, y, r, w, turn);
    for (const [a, b] of TORN[age]) bow(c, x, y, r, w, ((a + turn) * Math.PI) / 180, ((b + turn) * Math.PI) / 180);
  }
  // A strip along some points. wide(t): how wide it is there, t from 0 to 1
  function strip(c, pts, wide, dx = 0, dy = 0) {
    const n = pts.length - 1,
      side = [];
    for (let i = 0; i <= n; i++) {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        w = wide(i / n) / 2;
      side.push([(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]);
    }
    for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](pts[i][0] + side[i][0] + dx, pts[i][1] + side[i][1] + dy);
    for (let i = n; i >= 0; i--) c.lineTo(pts[i][0] - side[i][0] + dx, pts[i][1] - side[i][1] + dy);
    c.closePath();
  }

  /* ---------- sheets with holes in them ---------- */
  // How a pair of scissors goes round, once round a circle [x, y, r].
  const wob = t => 1 + 0.01 * Math.sin(t * 3 + 1) + 0.006 * Math.sin(t * 7);
  function along(c, [x, y, r], a, b, first) {
    const n = clamp(Math.ceil(((b - a) * r) / 16), 6, 90);
    for (let i = 0; i <= n; i++) {
      const t = lerp(a, b, i / n),
        z = r * wob(t);
      c[first && !i ? 'moveTo' : 'lineTo'](x + Math.cos(t) * z, y + Math.sin(t) * z);
    }
  }
  // Two holes; and where they meet, one.
  function holes(c, a, b) {
    const one = q => (along(c, q, 0, TAU, true), c.closePath());
    if (!b || b[2] <= 0) return void (a[2] > 0 && one(a));
    if (a[2] <= 0) return one(b);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d >= a[2] + b[2]) return void (one(a), one(b));
    if (d <= Math.abs(a[2] - b[2])) return one(a[2] > b[2] ? a : b);
    const f = Math.atan2(b[1] - a[1], b[0] - a[0]),
      p = Math.acos(clamp((a[2] ** 2 + d * d - b[2] ** 2) / (2 * a[2] * d), -1, 1)),
      q = Math.acos(clamp((b[2] ** 2 + d * d - a[2] ** 2) / (2 * b[2] * d), -1, 1));
    along(c, a, f + p, f - p + TAU, true);
    along(c, b, f + Math.PI + q, f + Math.PI - q + TAU);
    c.closePath();
  }
  const all = (c, W, H) => c.rect(-20, -20, W + 40, H + 40),
    corner = (x, y, W, H) => Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 24,
    // where you are: whatever happens to the light, you keep your own colours
    you = k => {
      const h = V.hero;
      return [h.x, h.y - h.size * 0.5, h.size * k];
    };
  // It gets dark, except round one place and round you. The three sheets come in from outside, one after the other, and go out again the same way.
  // a: how dark it is meant to be by now. It is never any darker than that, only further away.
  P.spot = (c, x, y, r, a, W, H) => {
    if (!on()) return false;
    const k = clamp(a / 0.42),
      far = corner(x, y, W, H);
    c.fillStyle = 'rgba(4,22,32,.2)';
    for (let i = 0; i < 3; i++) {
      const e = soft(clamp(k * 1.7 - i * 0.35));
      if (e <= 0) continue;
      const hole = [x, y, lerp(far, r * [1.02, 1.5, 2.15][i], e)],
        own = you([0.74, 0.9, 1.08][i]);
      c.beginPath();
      all(c, W, H);
      holes(c, hole, own);
      c.fill('evenodd');
    }
    return true;
  };
  // The same for whoever has the pond to himself for a while (acts-a.js, acts-b.js). k: how far the sheets are, 0 to 1. dark: how dark one of them is
  function dusk(c, x, y, r, k, W, H, dark, alone) {
    if (!on()) return false;
    const far = corner(x, y, W, H);
    c.fillStyle = `rgba(4,22,32,${dark})`;
    for (let i = 0; i < 3; i++) {
      const e = soft(clamp(k * 1.7 - i * 0.35));
      if (e <= 0) continue;
      c.beginPath();
      all(c, W, H);
      holes(c, [x, y, lerp(far, r * [1, 1.55, 2.25][i], e)], alone ? null : you([0.74, 0.9, 1.08][i]));
      c.fill('evenodd');
    }
    return true;
  }
  P.dusk = dusk;
  // Where the light falls on somebody: a flat round piece of it for each.
  function pools(c, list, col) {
    c.beginPath();
    for (const [x, y, r, i] of list) {
      const n = clamp(Math.round(r / 2.4), 9, 22);
      for (let j = n; j > 0; j--) {
        // all of them the same way round, or where two of them meet there would be a hole
        const a = (j / n) * TAU,
          k = r * (0.97 + 0.06 * pick(j + (i || 0) * 7));
        c[j < n ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k);
      }
      c.closePath();
    }
    c.fillStyle = col;
    c.fill();
  }

  /* ---------- acts.js: the goliath frog's stone ---------- */
  P.stone = (c, s, r) => {
    if (!on()) return false;
    if (S.has('acts1.stone')) S.draw(c, 'acts1.stone', s.x, s.y, (r * 100) / 9, { units: 100, keep: 1, frame: Math.floor(s.t * 9) % 3 });
    return true;
  };

  /* ---------- the common toad ---------- */
  // They hold their breath, and it gets dark round whoever has come down in front. q: who that is, k: how far they are, 0 to 1
  P.hush = (c, W, H, q, k) => dusk(c, q.x, q.y - q.size * 0.45, q.size * 0.72, k, W, H, 0.18, q.hero);
  // A star for each of them, in three pictures. had: { x, y, r }, p: how far on, 0 to 1
  const BURST = [2.2, 2.8, 2.1],
    // forty of them at once, and no two flies are of one size: so there are only a few sizes of star, a fifth apart
    star = px => Math.exp(Math.round(Math.log(Math.max(4, px)) / 0.2) * 0.2);
  P.stars = (c, had, p, best) => {
    if (!on() || !TE.paperFx.on) return false;
    const n = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
    had.forEach((f, i) => TE.paperFx.stamp(c, best ? 'star.gold' : 'star.hit', (n + i) % 3, f.x, f.y, star(f.r * BURST[n])));
    return true;
  };

  /* ---------- the peeper ---------- */
  // A ring, as acts-a.js wants it. a: how much of it there is: the less, the more it is torn.
  const PAPER = { '#d6f7c0': MINT, '#fff6d6': CREAM, '#ffe27a': GOLD, '#8fb5ab': GREY, '#3f9cf0': BLUE, '#8fd2ff': BLUE };
  P.hoop = (c, x, y, r, w, col, a) => {
    if (!on()) return false;
    if (r <= 0 || a <= 0) return true;
    const age = a > 0.62 ? 0 : a > 0.4 ? 1 : a > 0.18 ? 2 : 3,
      z = Math.max(1.6, w * 1.55 * (0.55 + 0.45 * Math.min(1, a * 1.4)));
    pieces(c, (dx, dy) => torn(c, x + dx, y + dy, r, z, age, (r * 0.05) % 9 | 0), PAPER[col] || col, { e: clamp(w * 0.32, 0.7, 1.7) });
    return true;
  };
  // Eight of them, and how many you have had. k: they grow, and get smaller again
  P.dots = (c, list, x, y, r, U, k) => {
    if (!on()) return false;
    c.globalAlpha = 1;
    const put = (what, col, z) => {
      const some = list.filter(what);
      if (!some.length || k < 0.05) return;
      pieces(
        c,
        (dx, dy) =>
          some.forEach(b => {
            const a = Math.PI / 2 + ((list.length - 1) / 2 - b.i) * 0.25;
            round(c, x + Math.cos(a) * r * 1.25 + dx, y + Math.sin(a) * r * 1.25 + dy, Math.max(5, U * 0.012) * z * k * (b.got ? 1 + 0.6 * (1 - ramp(V.t, b.got, b.got + 0.2)) : 1), undefined, 10, b.i);
          }),
        col,
        { e: 0.9 }
      );
    };
    put(b => !b.got && b.end, '#4c7d72', 0.8);
    put(b => !b.got && !b.end, '#b9d3c3', 1);
    put(b => b.got, GOLD, 1.2);
    return true;
  };
  // A quaver goes up from whoever is singing, turns, and is seen from the side.
  P.quaver = (c, n, u, gold, U) => {
    if (!on() || !TE.paperFx.on) return false;
    const sway = Math.sin(u * 7),
      rise = 1 - (1 - u) ** 3;
    TE.paperFx.stamp(
      c,
      gold ? 'note.gold' : 'note',
      u > 0.93 ? 'edge' : u > 0.8 ? 'turns' : sway * n.side < -0.35 ? 'left' : sway * n.side > 0.35 ? 'right' : 'up',
      n.x + n.side * U * (0.015 + 0.02 * sway),
      n.y - U * 0.17 * rise - n.z * 0.5,
      n.z * 1.2 * (u < 0.12 ? 0.5 + u * 4 : 1)
    );
    return true;
  };
  // Whoever is singing sits in a light of their own, and on the beat it is larger. k: 0.2 to 0.62, as acts-a.js has it
  P.singers = (c, list, k) => {
    if (!on()) return false;
    const n = k > 0.48 ? 2 : k > 0.3 ? 1 : k > 0.1 ? 0 : -1;
    if (n >= 0) pools(c, list.map((o, i) => [o.x, o.y - o.hop - o.size * 0.4, o.size * [0.56, 0.64, 0.72][n], i]), 'rgba(246,230,178,.2)');
    return true;
  };

  /* ---------- the red-eyed tree frog ---------- */
  // Red paper that one can see through, from its eyes outwards until it lies over the whole pond, and two more sheets of it further out. You are in none of
  // them. o: { from: where its eyes are, k: how far it has got, q: who it is, open: how far it has opened its eyes, late: it has to blink soon }
  const GEL = [
    ['#d98f86', '#cf8a84'], // by day it takes the other colours away
    ['#a35c56', '#b77a76'],
    ['#8a5a56', '#a98380']
  ];
  P.stare = (c, W, H, U, o) => {
    if (!on()) return false;
    const { x, y } = o.from,
      n = TE.light.night > 0.5 ? 1 : 0,
      far = corner(x, y, W, H),
      R = o.k > 0.97 ? 0 : far * o.k;
    veil(n ? '#150c12' : '#4c1a18', o.k);
    c.save();
    if (R) {
      c.beginPath();
      along(c, [x, y, R], 0, TAU, true);
      c.closePath();
      c.clip();
    }
    c.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 3; i++) {
      const r = i ? U * [0, 0.42, 0.74][i] : 0;
      if (R && R < r) break;
      c.beginPath();
      all(c, W, H);
      holes(c, [x, y, r], you([0.74, 0.9, 1.08][i]));
      c.fillStyle = GEL[i][n];
      c.fill('evenodd');
    }
    if (n) {
      // by night there are not many colours left, and it adds some of its own
      c.globalCompositeOperation = 'source-over';
      c.beginPath();
      all(c, W, H);
      holes(c, [x, y, 0], you(0.74));
      c.fillStyle = 'rgba(150,38,34,.2)';
      c.fill('evenodd');
    }
    c.restore();
    const hung = V.flies.filter(f => f.hung && !f.dead);
    if (hung.length) pools(c, hung.map((f, i) => [f.x, f.y, f.size * 0.62, i]), 'rgba(250,214,160,.62)');
    if (o.q.rung !== V.t) eyes(c, [o.q], o.open, o.late); // it is one of those in the pond, or it is you
    return true;
  };
  // Two rings of red paper round each eye, as if it had opened them that much further.
  function eyes(c, list, open, late, small) {
    if (open < 0.3) return;
    const off = late && Math.floor(V.t * 5) & 1;
    for (const q of list) {
      const E = TE.toads.at(q, 'eyes', { x: q.x + (q.dx || 0), y: q.y - (q.hop || 0), size: q.size });
      for (const [k, w, col] of small
        ? [[1.42, 0.3, '#d8462c']]
        : [
            [2.06, 0.24, '#8f2a1e'],
            [1.5, 0.36, '#d8462c']
          ]) {
        if (off && k > 1.9) continue;
        pieces(c, (dx, dy) => E.forEach((e, i) => hoop(c, e.x + dx, e.y + dy, e.ry * k * (0.7 + 0.3 * open), e.ry * w, i)), col, { e: clamp(e1(E) * 0.05, 0.6, 1.6) });
      }
    }
  }
  const e1 = E => E[0].ry;
  // The one that has come forward is a long way behind you, and its rings are too.
  P.rung = (c, q, open) => {
    if (!on()) return;
    q.rung = V.t;
    eyes(c, [q], open, (TE.game.state.buffs.stare || 0) < 2 && !V.calm);
  };
  // What a few ordinary ones can do: the same, but only over there. k: 0 to 1
  P.glance = (c, x, y, U, k, list, had) => {
    if (!on()) return false;
    if (k < 0.02) return true;
    c.globalCompositeOperation = 'multiply';
    for (const [r, col, wide] of [
      [0.34, '#e3b0a6', 0.8],
      [0.21, '#d99a90', 1]
    ]) {
      c.save();
      c.beginPath();
      along(c, [x, y, U * r * k], 0, TAU, true);
      c.closePath();
      c.clip();
      c.beginPath();
      all(c, V.W, V.H);
      holes(c, [x, y, 0], you(wide)); // not you: you have seen worse
      c.fillStyle = col;
      c.fill('evenodd');
      c.restore();
    }
    c.globalCompositeOperation = 'source-over';
    const hung = had.filter(f => f.hung && !f.dead);
    if (hung.length) pools(c, hung.map((f, i) => [f.x, f.y, f.size * 0.6 * k, i]), 'rgba(250,214,160,.62)');
    eyes(c, list, k, false, true);
    return true;
  };
  // How far it has got. p: 0 to 1
  P.wave = (c, x, y, r, p, U) => {
    if (!on()) return false;
    const age = p < 0.3 ? 0 : p < 0.55 ? 1 : p < 0.8 ? 2 : 3;
    pieces(c, (dx, dy) => torn(c, x + dx, y + dy, r, U * 0.017 * (1 - 0.6 * p), age, 20), '#e58d72', { e: 1.2 });
    return true;
  };

  /* ---------- the bullfrog ---------- */
  // The wind is cut into slivers. at(w, d): where one of the wisps is, so far away from its mouth. loose: whoever it has got hold of, and where they were.
  P.breeze = (c, wisps, at, loose, k, U) => {
    if (!on()) return false;
    const wide = Math.max(2.4, U * 0.0072) * (0.35 + 0.65 * k),
      list = wisps.map(w => {
        const l = Math.min(0.24, (1.06 - w.d) * 0.7);
        return Array.from({ length: 7 }, (_, i) => at(w, w.d + (l * i) / 6));
      });
    for (const L of loose) if (Math.hypot(L.px - L.x, L.py - L.y) > wide) list.push([[L.x, L.y], [(L.x + L.px) / 2, (L.y + L.py) / 2], [L.px, L.py]]);
    pieces(c, (dx, dy) => list.forEach(p => strip(c, p, t => wide * Math.pow(Math.sin(Math.PI * clamp(0.12 + t * 0.86)), 0.8), dx, dy)), TE.paperPowers.light(), { e: 0.8 });
    return true;
  };
  // It has been in there for a while. cloud: { a, v, r, t }, m: its mouth, r: how large that is, p: how far on, 0 to 1
  P.burp = (c, cloud, m, r, p, U) => {
    if (!on() || !TE.paperFx.on) return false;
    cloud.forEach((g, i) => {
      const k = p + 0.18 * (pick(i + 40) - 0.5); // they do not all come apart at once
      if (g.t <= 0 || k > 0.96) return;
      const e = 1 - Math.pow(1 - Math.min(1, g.t / 1.1), 3);
      TE.paperFx.stamp(
        c,
        'puff.mint',
        (i & 1 ? 3 : 0) + (k < 0.5 ? 0 : k < 0.78 ? 1 : 2),
        m.x + Math.cos(g.a) * (r * 0.8 + g.v * U * e),
        m.y + Math.sin(g.a) * (r * 0.4 + g.v * U * e * 0.8),
        g.r * U * (0.5 + 0.8 * e) * 2.7
      );
    });
    return true;
  };
  // What a hand does to it. g: { x, y, a, r, t }
  P.gusts = (c, gusts, U) => {
    if (!on()) return false;
    if (gusts.length)
      pieces(
        c,
        (dx, dy) =>
          gusts.forEach(g => {
            const p = g.t / 0.24,
              r = g.r * (0.6 + 0.5 * p),
              w = Math.max(3, U * 0.0105) * (1 - 0.6 * p);
            for (const [a, b] of p < 0.5 ? [[-0.75, 0.75]] : [[-0.72, -0.16], [0.1, 0.7]]) bow(c, g.x + dx, g.y + dy, r, w, g.a + a, g.a + b);
          }),
        TE.paperPowers.light(),
        { e: 0.9 }
      );
    return true;
  };

  /* ---------- the dart frog ---------- */
  // Who has it from whom: one strip of blue paper, with a shadow and an edge.
  P.string = (c, way, U) => {
    if (!on()) return false;
    const w = Math.max(2.4, U * 0.0085),
      e = clamp(U * 0.0013, 0.6, 1.3);
    c.lineCap = 'butt';
    c.lineJoin = 'round';
    for (const [d, z, col] of [
      [-1.7, w, SHADE],
      [0.7, w, '#a9cbee'],
      [0, w, BLUE]
    ]) {
      c.save();
      c.translate(d * e, -d * e);
      c.lineWidth = z;
      c.strokeStyle = col;
      c.stroke(way);
      c.restore();
    }
    return true;
  };
  // Whoever has caught it is stuck on a round piece of the same paper.
  P.caught = (c, x, y, r, seed) => {
    if (!on()) return false;
    pieces(c, (dx, dy) => round(c, x + dx, y + dy, r, r * 0.96, 13, (seed || 0) % 6), BLUE, { edge: '#a9cbee', e: 0.8 });
    return true;
  };
  // Who would have it from whom: the path is there already, and is cut into snips.
  P.snips = (c, k, U) => {
    if (!on()) return false;
    c.lineCap = 'butt';
    c.setLineDash([U * 0.008, U * 0.0085]);
    c.lineWidth = Math.max(1.6, U * 0.0042) * k;
    c.strokeStyle = '#6fa6dd';
    c.stroke();
    c.setLineDash([]);
    return true;
  };
  // Where the water goes round somebody who has come up out of it.
  P.lip = (c, x, y, rx, ry, U) => {
    if (!on()) return false;
    const n = 26,
      w = Math.max(2.4, U * 0.0075),
      sway = 0.02 * Math.sin(V.t * 2);
    pieces(
      c,
      (dx, dy) => {
        for (const [a, b, k, z] of [
          [-0.34, Math.PI + 0.26, 1 + sway, 1],
          [0.5, 1.5, 1.22 + sway, 0.6],
          [1.9, 2.8, 1.2 + sway, 0.6]
        ]) {
          const at = (i, s) => {
            const t = lerp(a, b, i / n),
              v = w * z * Math.pow(Math.sin(Math.PI * clamp(i / n, 0.02, 0.98)), 0.6);
            return [x + dx + Math.cos(t) * (rx * k + s * v * 0.8), y + dy + Math.sin(t) * ry * k * (k > 1.1 ? 1.5 : 1) + s * v * 0.62];
          };
          for (let i = 0; i <= n; i++) c[i ? 'lineTo' : 'moveTo'](...at(i, 0));
          for (let i = n; i >= 0; i--) c.lineTo(...at(i, 1));
          c.closePath();
        }
      },
      TE.paperPowers.light(),
      { e: 0.8 }
    );
    return true;
  };

  /* ---------- the Surinam toad ---------- */
  // Where her rooms are, in units of her picture: on her back, between the ones that are drawn there and stay shut (things/kin-redeye-surinam-2.js). The
  // first is the one whose tenant does not want to go.
  const ROOMS = [[11, -48.5], [-13, -47.5], [30, -57.5], [-30, -58], [-6, -62], [-29, -37], [9, -34.5]],
    WOOD = { lid: '#8a6552', edge: '#c39a78', rim: '#6d4c3d', dark: '#2a1a16', lit: '#d9a965' };
  const fitOf = id => TE.sheetTable.casts[(TE.toads.LOOKS[id] || {}).base || id] || null;
  // Where the middle of somebody's back is, for whoever used to look for it in the picture. Nobody has to: it has been measured.
  P.bulk = id => {
    const A = on() && fitOf(id);
    if (!A) return null;
    const y = (A.belly[1] - A.belly[3] * 0.3) * A.fit;
    return { x: 0, y, w: 1, h: 1, mid: y / 0.71 };
  };
  P.roomAt = (s, r) => {
    const { x, y, z } = s.at,
      [a, b] = ROOMS[s.rooms.indexOf(r)],
      k = (z / 100) * s.up;
    return [x + a * 0.72 * k * (1 + s.sq * 0.16), y + b * 0.72 * k * (1 - s.sq * 0.2), k];
  };
  // One of them. up: how far its lid is, 0 to 1. While somebody is looking out it is the same picture as on any other day, when one of them is up early.
  P.room = (c, r, x, y, k) => {
    if (!on()) return false;
    const w = 6.3 * k,
      h = 4 * k,
      e = clamp(k * 0.45, 0.6, 1.4),
      col = n => TE.light.col(WOOD[n], 'near'),
      flat = (what, px, py, rx, ry) => {
        c.beginPath();
        round(c, px, py, rx, ry, 14, 1);
        c.fillStyle = col(what);
        c.fill();
      },
      lid = (px, py, rx, ry) => pieces(c, (dx, dy) => round(c, px + dx, py + dy, rx, ry, 13, 2), col('lid'), { edge: col('edge'), e });
    if (r.who > 0.03 && S.has('surinam.P.young')) {
      const T = TE.sheetTable.things['surinam.P.young'],
        n = r.who < 0.08 ? 0 : r.who > 0.44 ? 2 + (Math.floor(V.t * 6) & 1) : 1;
      S.draw(c, 'surinam.P.young', x, y, 72 * k * 0.92, { units: 100, keep: 1, frame: n, z: 'near', u: x / V.W });
      return !!T;
    }
    if (r.open <= 0.06) {
      lid(x, y, w, h);
      return true;
    }
    // somebody has left the light on in there
    flat('rim', x, y, w * 1.12, h * 1.14);
    flat('dark', x, y, w * 0.96, h * 0.94);
    c.save();
    c.beginPath();
    round(c, x, y, w * 0.96, h * 0.94, 14, 1);
    c.clip();
    flat('lit', x - w * 0.1, y + h * 0.42, w * 0.9, h * 0.72);
    c.restore();
    // and the lid stands on its hinge, at the back
    if (r.open > 0.5) lid(x + w * 0.06, y - h * 1.24, w * 1.02, h * 0.36);
    else lid(x + w * 0.04, y - h * 0.86, w * 1.02, h * 0.66);
    return true;
  };
  // Somebody small, on the way to where the others are. draw(z): him, that large
  P.swims = (c, k, z, kick, draw) => {
    if (!on()) return false;
    const far = ramp(k.t / 1.9, 0.7, 1); // he gets smaller, and then he is not there
    z *= 1 - far;
    if (z < 5) return true;
    pieces(
      c,
      (dx, dy) => {
        for (const d of [-1, 1])
          strip(
            c,
            [[0.34, -0.02], [0.52 + 0.14 * kick, 0.1], [0.7 + 0.2 * kick, 0.26 + 0.08 * kick], [0.85 + 0.25 * kick, 0.5 + 0.2 * kick]].map(([a, b]) => [k.x + d * z * a, k.y + z * b]),
            t => Math.max(1.4, z * 0.09) * Math.sin(Math.PI * clamp(t, 0.08, 0.94)),
            dx,
            dy
          );
      },
      TE.paperPowers.light(),
      { e: 0.6 }
    );
    draw(z);
    return true;
  };

  /* ---------- the wood frog ---------- */
  const alpha = (h, a) => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    return `rgba(${r},${g},${b},${a})`;
  };
  // The sheet of ice, made once: tracing paper, and round the edge of it two more sheets, each with a hole in it. In every corner a cluster of ferns, and
  // smaller ones all the way round.
  // It is a large one. So one of them is made ahead, bit by bit, and whoever freezes next takes that one (spare).
  let spare = null;
  TE.lost.on(() => (spare = banks = null));
  const paneKey = () => [V.W, V.H, V.dpr, S.has('acts1.frost.tl'), Math.round(V.bg.light().night * 8)].join();
  P.pane = s => {
    if (!on()) return null;
    const q = spare && spare.key === paneKey() ? spare : frozen(s.F, s.seed);
    if (q === spare) spare = null;
    while (q.todo.length) q.todo.shift()();
    s.bare = !q.full;
    s.lost = TE.lost.n;
    return q.cv;
  };
  // o: { ice, pale, deep }, which colours. { cv, todo: what is still to be done to it }
  function frozen(F, seed0) {
    const { W, H, U, dpr } = V,
      cv = document.createElement('canvas'),
      todo = [],
      full = S.has('acts1.frost.tl'),
      key = paneKey();
    cv.width = Math.ceil(W * dpr);
    cv.height = Math.ceil(H * dpr);
    const c = cv.getContext('2d'),
      r = i => pick(i + seed0);
    c.scale(dpr, dpr);
    c.fillStyle = alpha(F.pale, 0.12);
    c.fillRect(0, 0, W, H);
    c.save(); // a light that comes from nowhere in particular
    c.translate(W * 0.5, H * 0.5);
    c.rotate(0.6);
    c.fillStyle = 'rgba(255,255,255,.1)';
    for (const [x, w] of [
      [-0.55, 0.13],
      [-0.38, 0.03],
      [0.12, 0.19],
      [0.58, 0.07]
    ])
      c.fillRect(x * W, -W - H, w * W, (W + H) * 2);
    c.restore();
    const hole = ([inn, a, seed]) => {
      // a hole with corners that are only just round, cut in one go
      const pts = Array.from({ length: 34 }, (_, i) => {
          const t = (i / 34) * TAU,
            q = v => Math.sign(v) * Math.pow(Math.abs(v), 0.62),
            k = 1 + 0.035 * (r(i + seed) - 0.5) * 2;
          return [W / 2 + q(Math.cos(t)) * (W / 2 - U * (0.03 + inn)) * k, H / 2 + q(Math.sin(t)) * (H / 2 - U * (0.03 + inn)) * k];
        }),
        rim = (lx, ly, w, col) => {
          c.beginPath();
          const inside = pts.map(([x, y]) => {
            const nx = (x - W / 2) / W,
              ny = (y - H / 2) / H,
              l = Math.hypot(nx, ny) || 1,
              z = w * Math.max(0, (nx * lx + ny * ly) / l);
            return [x - (nx / l) * z, y - (ny / l) * z];
          });
          lines(c, pts);
          lines(c, inside.reverse());
          c.fillStyle = col;
          c.fill('evenodd');
        };
      c.beginPath();
      c.rect(-9, -9, W + 18, H + 18);
      lines(c, pts);
      c.fillStyle = alpha(F.ice, a);
      c.fill('evenodd');
      rim(0.63, -0.77, U * 0.009, alpha(F.deep, 0.34)); // what the edge of it throws on what lies under it
      rim(-0.63, 0.77, Math.max(1, U * 0.0022), 'rgba(255,255,255,.8)');
    };
    todo.push(() => hole([0.045, 0.3, 3]), () => hole([-0.035, 0.36, 11]));
    if (full) {
      const put = (id, x, y, z, frame) => S.draw(c, id, x, y, z, { units: 100, frame });
      for (const [side, len, x, y, dx, dy] of [
        ['down', W, 0, -1, 1, 0],
        ['up', W, 0, H + 1, 1, 0],
        ['right', H, -1, 0, 0, 1],
        ['left', H, W + 1, 0, 0, 1]
      ]) {
        const n = Math.max(2, Math.round((len - U * 0.4) / (U * 0.17)));
        for (let i = 0; i < n; i++) {
          const p = U * 0.2 + ((i + 0.25 + 0.5 * r(i + len)) / n) * (len - U * 0.4);
          todo.push(() => put('acts1.tuft.' + side, x + dx * p, y + dy * p, U * (0.17 + 0.1 * r(i * 3 + len)), (i + (dx ? 0 : 1)) % 2));
        }
      }
      todo.push(() => put('acts1.frost.tl', 0, 0, U * 0.25));
      todo.push(() => put('acts1.frost.tr', W, 0, U * 0.235));
      todo.push(() => put('acts1.frost.br', W, H, U * 0.26));
      todo.push(() => put('acts1.frost.bl', 0, H, U * 0.24));
      for (let i = 0; i < 6; i++) todo.push(() => put('acts1.flake', W * (0.16 + 0.68 * r(i * 5 + 50)), H * (0.2 + 0.58 * r(i * 5 + 51)), U * (0.07 + 0.06 * r(i * 5 + 52)), i % 3));
    }
    todo.push(() => {
      // and it is as dark in here as it is outside
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = `rgba(38,92,122,${0.26 * V.bg.light().night})`;
      c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'source-over'; // it will have cracks in it later on
    });
    return { cv, todo, full, key };
  }
  // The ferns had not come yet when it froze. Now they have. Or the whole sheet has gone (lost.js), and there is another one, with the same cracks.
  P.ferns = s => {
    if (on() && s.t > 0.3) veil('#47707c', 1); // white frost and a dark night behind the same number: it has to have strips of paper behind it
    if ((!s.bare && s.lost === TE.lost.n) || !on() || !S.has('acts1.frost.tl')) return;
    s.pane = P.pane(s);
    for (const q of [...s.pieces, ...s.lines]) q.done = false;
  };
  // A cut in it: wide where it was hit, and a point at the far end. One side of it is in the light, and the other one is not. k: how far it has got
  P.crack = (c, pts, w, F, k = 1) => {
    if (!on()) return false;
    const n = pts.length - 1,
      go = n * k,
      way = [];
    if (go <= 0) return true;
    for (let i = 0; i < Math.ceil(go); i++) way.push(pts[i]);
    const j = Math.min(n - 1, Math.floor(go)),
      q = go - j;
    way.push([lerp(pts[j][0], pts[j + 1][0], q), lerp(pts[j][1], pts[j + 1][1], q)]);
    const wide = m => t => Math.max(0.5, w * m * (1 - 0.86 * Math.pow((t * go) / n, 0.7)) * (0.82 + 0.4 * pick(Math.round(t * go) + n * 7)));
    c.beginPath();
    strip(c, way, wide(2.4), w * 0.55, -w * 0.65);
    c.fillStyle = alpha(F.deep, 0.62);
    c.fill();
    c.beginPath();
    strip(c, way, wide(1.9));
    c.fillStyle = '#fbfdfb';
    c.fill();
    return true;
  };
  // What it falls into: stiff paper, light on the one half and less light on the other. It turns over as it goes, and at the end it is seen from its edge.
  P.shards = (c, shards) => {
    if (!on()) return false;
    const e = clamp(V.U / 620, 0.9, 2);
    for (const q of shards) {
      const a = Math.cos(q.rot),
        b = Math.sin(q.rot),
        f = (q.turn ? 0.3 + 0.7 * Math.abs(Math.cos(q.flip)) : 1) * (1 - ramp(q.t, 1.2, 1.6)),
        n = q.p.length;
      if (f < 0.03) continue;
      const at = q.p.map(([x, y]) => [q.x + (x * a - y * b) * f, q.y + x * b + y * a]),
        half = Array.from({ length: Math.max(3, Math.ceil(n * 0.5)) }, (_, i) => at[(q.cut + i) % n]);
      const lay = (pts, dx, dy, col) => {
        c.beginPath();
        lines(c, pts, dx, dy);
        c.fillStyle = col;
        c.fill();
      };
      lay(at, -2.2 * e, 2.6 * e, 'rgba(6,18,24,.28)');
      lay(at, 0.9 * e, -1.1 * e, '#f6fbfa');
      lay(at, 0, 0, q.F.ice);
      lay([[q.x, q.y], ...half], 0, 0, q.tone > 0 ? alpha(q.F.pale, 0.7) : alpha(q.F.deep, 0.3));
    }
    return true;
  };
  // A light goes across it once, when it has shut. k: 0 to 1
  P.glint = (c, W, H, U, k) => {
    if (!on()) return false;
    const x = lerp(-0.3, 1.3, k) * W,
      w = U * Math.sin(k * Math.PI),
      slip = (from, wide) => {
        c.moveTo(x + from + H * 0.3, -9);
        c.lineTo(x + from + wide + H * 0.3, -9);
        c.lineTo(x + from + wide - H * 0.3, H + 9);
        c.lineTo(x + from - H * 0.3, H + 9);
        c.closePath();
      };
    c.beginPath();
    slip(0, w * 0.11);
    slip(U * 0.15, w * 0.025);
    c.fillStyle = 'rgba(251,253,251,.3)';
    c.fill();
    return true;
  };
  // A little snow on top of each eye, as those are what sticks out. foot: his feet, and how large he is
  P.brows = (c, q, pose, foot, z) => {
    if (!on()) return false;
    const { mouth } = TE.toads.LOOKS[q.id];
    if (!mouth || !TE.toads.cutOut(q)) return true;
    const E = TE.toads.at(q, 'eyes', foot, 0, pose.lean || 0),
      col = z ? TE.light.col('#f3f6f0', z) : '#f3f6f0';
    pieces(
      c,
      (dx, dy) =>
        E.forEach((e, i) => {
          const w = e.rx * 1.3,
            y = foot.y + (e.y - foot.y) * (1 - (pose.squash || 0) * 0.14) - e.ry * 0.78,
            x = e.x;
          lines(
            c,
            [[-1, 0.42], [-0.86, -0.12], [-0.4, -0.6 - 0.12 * i], [0.24, -0.66], [0.8, -0.26], [1.02, 0.36], [0.5, 0.2], [0.12, 0.46], [-0.42, 0.18]].map(([a, b]) => [x + a * w, y + b * e.ry * 0.8]),
            dx,
            dy
          );
        }),
      col,
      { e: clamp(foot.size / 130, 0.5, 1.4) }
    );
    return true;
  };
  // Frost on the water, round one of the small ones.
  P.frosts = (c, frosts, U) => {
    if (!on()) return false;
    const col = h => TE.light.col(h, 'mid');
    for (const f of frosts) {
      const k = (1 - Math.pow(1 - ramp(f.t, 0, 0.4), 3)) * (1 - soft(ramp(f.t, 1.25, 1.7)));
      if (k < 0.05) continue;
      const patch = (z, seed) => (dx, dy) =>
        lines(
          c,
          Array.from({ length: 26 }, (_, i) => {
            const a = (i / 26) * TAU,
              R = f.r * k * z * (i & 1 ? 0.86 + 0.4 * pick(i + f.seed + seed) : 0.68 + 0.1 * pick(i + f.seed + seed));
            return [f.x + Math.cos(a) * R + dx, f.y + Math.sin(a) * R * 0.36 + dy];
          })
        );
      pieces(c, patch(1, 0), col('#a9ccd2'), { edge: '#eef5f2', e: 1.1 });
      pieces(c, patch(0.62, 5), col(ICE), { edge: '#f8fbf8', e: 0.7 });
    }
    return true;
  };

  /* ---------- the cane toad ---------- */
  // The leaf. The pen stands in the middle of it, and over there (m = -1) it is held by the other hand, but the lamp stays where it is: so there are two.
  // f: how large it is just now, r: how large it is when it is there. It is cut twice, at that size and as large as it gets when it jumps, and anything in
  // between is one of those, made smaller.
  const LEAP = 1.046,
    leaf = f => Math.round(f / 3) * 3;
  P.leaf = (c, f, m, r) => {
    if (!on()) return false;
    if (!S.has('acts1.leaf')) {
      S.want('acts1-large');
      return S.coming('acts1-large');
    }
    c.scale(m, 1); // the pen has been turned over
    const size = leaf(f > r * 1.004 ? r * LEAP : r),
      s = S.cut('acts1.leaf', size * V.dpr, m < 0 ? 1 : 0, 100),
      k = f / size / V.dpr,
      at = c.getTransform();
    if (Math.abs(f / r - 1) < 0.004) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(s.cv, Math.round(at.e) + s.x, Math.round(at.f) + s.y);
    } else {
      c.scale(k, k);
      c.drawImage(s.cv, s.x, s.y);
    }
    c.setTransform(at);
    return true;
  };
  // Supper is over, and everybody may put his tongue out again. Whoever sits behind the leaf does not do it in front of the leaf.
  P.late = s => on() && !!s && !!s.end;
  // What the light lies on: a slice of yellow paper. In the gap there is nothing for it to lie on, so it falls on whoever is sitting behind it.
  // from: where it begins, wide: how far it goes, m: -1 if all of it is the other way round, hot: it has just been taken
  P.slice = (c, r, from, wide, m, gap, hot) => {
    if (!on()) return false;
    const n = 7,
      a = m < 0 ? Math.PI - from - wide : from,
      b = a + wide,
      rim = Array.from({ length: n + 1 }, (_, i) => {
        const t = lerp(a + 0.03, b - 0.03, i / n);
        return [Math.cos(t) * r * wob(t * 2), Math.sin(t) * r * wob(t * 2)];
      }),
      mid = (a + b) / 2,
      tip = [Math.cos(mid) * r * 0.11, Math.sin(mid) * r * 0.11];
    pieces(c, (dx, dy) => lines(c, [tip, ...rim], dx, dy), gap ? '#d8693a' : hot ? '#f7efc9' : '#ecd48c', { edge: gap ? '#efa37a' : '#fbf6dc', e: clamp(r * 0.012, 0.8, 1.8) });
    return true;
  };
  // There is a light on it: three flat pieces, one on top of another. much: 0 to about 0.8
  P.warm = (c, x, y, r, much) => {
    if (!on()) return false;
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    const k = 0.86 + 0.24 * clamp((much - 0.3) / 0.4);
    if (much > 0.05) for (const [z, a] of [[1.72, 0.1], [1.42, 0.13], [1.2, 0.17]]) pools(c, [[x, y, r * z * k, 3]], `rgba(240,200,110,${a})`);
    return true;
  };
  // Somebody is drawing a string of flies in. His tongue has only just come home, and as a rule his mouth is shut then (paper-toads.js), but not now.
  P.eats = q => {
    if (!on()) return;
    q.eats = V.t + 0.05;
    q.open = Math.max(q.open || 0, 0.7);
  };
  // Somebody runs his tongue along his lips. It comes out of his mouth, which stays shut, and goes up over the upper one, from the left to the right.
  // foot: where he is, and how large. u: 0 to 1
  P.licks = (c, q, pose, foot, u) => {
    if (!on()) return false;
    const A = fitOf(q.id);
    if (u <= 0 || u >= 1 || !A || !A.mouth || !TE.toads.cutOut(q) || pose.open > 0.06 || q.strike > 0.05 || q.busy > 0) return true;
    const k = (foot.size * A.fit) / 100,
      [[lx, ly], [rx, ry]] = A.mouth.corners,
      roof = A.heads && A.heads[1] && A.heads[1].roof, // where his upper lip is, dot by dot: that is the line one sees when it is shut
      p = lerp(-0.62, 0.62, soft(u)),
      wide = (rx - lx) / 2,
      lip = v => {
        const at = (lx + rx) / 2 + v * wide,
          i = roof ? roof.findIndex(p => p[0] > at) : 0;
        if (i < 1) return (ly + ry) / 2 - 3.6 * (1 - v * v) + 0.9;
        const [[ax, ay], [bx, by]] = [roof[i - 1], roof[i]];
        return lerp(ay, by, (at - ax) / (bx - ax || 1)) + 0.9;
      },
      up = Math.min(1, Math.min(u, 1 - u) * 6),
      sq = pose.squash || 0,
      x = (lx + rx) / 2 + p * wide,
      w = clamp(wide * 0.2, 6, 11),
      h = 15 * up;
    c.save();
    c.translate(foot.x, foot.y);
    c.scale(k * (1 + sq * 0.1), k * (1 - sq * 0.14));
    // his lips are open only as far as it needs
    const slit = (dx, dy) => lines(c, [[-1.7, 0], [-1, -1.3], [0, -1.8], [1, -1.3], [1.7, 0], [1, 1.5], [0, 1.9], [-1, 1.5]].map(([a, b]) => [x + a * w, lip(p + (a * w) / wide) + b]), dx, dy);
    c.beginPath();
    slit(0, 0);
    c.fillStyle = '#4a1424';
    c.fill();
    const lean = 5 * Math.cos(u * Math.PI) * -1,
      side = d => [[x + d * w * 0.8, lip(p + (d * w * 0.8) / wide) + 0.6], [x + d * w + lean * 0.3, lip(p) - h * 0.45], [x + d * w * 0.8 + lean * 0.7, lip(p) - h * 0.84]],
      tongue = [...side(-1), [x - w * 0.3 + lean, lip(p) - h], [x + w * 0.36 + lean, lip(p) - h * 0.99], ...side(1).reverse()];
    pieces(c, (dx, dy) => lines(c, tongue, dx, dy), '#ff5c7c', { edge: '#ff9fae', e: 0.9 / Math.max(0.6, k) });
    c.beginPath(); // a crease down the middle of it
    lines(c, [[x - 0.9, lip(p) - 0.6], [x + lean * 0.4 - 0.5, lip(p) - h * 0.62], [x + lean * 0.4 + 0.8, lip(p) - h * 0.6], [x + 1.3, lip(p) - 0.6]]);
    c.fillStyle = '#cb3755';
    c.fill();
    c.restore();
    return true;
  };

  // The tongue of whoever has stepped out in front and is a giant (acts-a.js). In the pond nobody sees how a tongue begins, but in a mouth as wide as this
  // one there would be a plank with a sawn end. It comes up from behind his lower lip; if the fly is lower than that, it hangs down from behind the upper one.
  // While it is no longer than his mouth is high it is in his mouth, and that is half open.
  const inside = g => g.k * Math.hypot(g.tx - g.m.x, g.ty - g.m.y) < g.q.size * 0.25;
  P.gapes = (q, p) => {
    const g = on() && V.tongues.find(g => g.q === q && !g.over);
    if (g) (p.out = !inside(g)), (p.open = p.out ? 1 : 0.4);
    else if (on() && q.strike > 0) p.open = Math.min(p.open, 0.4); // he has swallowed, and does not open it again to shut it
    TE.paperPage.gape(q); // whoever stands out there is about to open it, and nobody's words hang in front of that
  };
  P.strikes = (c, g) => {
    const { q, k } = g,
      A = on() && !q.hero && q.drawn && q.drawn.pose && fitOf(q.id),
      H = A && A.heads && TE.toads.cutOut(q) && A.heads[q.drawn.pose.open > 0.06 ? clamp(Math.round(q.drawn.pose.open * 5), 1, 5) : 0];
    if (!H) return false;
    if (!H.rim || inside(g)) return true; // there is nothing to be seen
    const { x, y, size, pose } = q.drawn,
      z = (size * A.fit) / 100,
      ux = z * (1 + (pose.squash || 0) * 0.1),
      uy = z * (1 - (pose.squash || 0) * 0.16),
      ex = (g.tx - x) / ux,
      ey = (g.ty - y) / uy,
      rx = A.mouth.root[0],
      low = Math.max(...H.rim.map(p => p[1])),
      high = Math.min(...H.roof.map(p => p[1])),
      over = ey - H.rim[0][1] > Math.abs(ex - rx) * 0.8, // and if it is only a little lower, but far to one side, it goes up and round
      w = Math.min((H.rim[H.rim.length - 1][0] - H.rim[0][0]) * 0.1, 9.5),
      a = over ? [rx, high - 4] : [rx, low + 5],
      b = over ? [rx + ex * 0.04, low - 2] : [rx + clamp(ex, -90, 90) * 0.05, lerp(high, low, 0.35)],
      tx = lerp(b[0], ex, k),
      ty = lerp(b[1], ey, k),
      far = Math.hypot(tx - b[0], ty - b[1]),
      big = 2000,
      line = [
        [a[0] * ux, a[1] * uy, over ? 1 : 1.9],
        [b[0] * ux, b[1] * uy, 1.35],
        [(b[0] + (tx - b[0]) * 0.15) * ux, (b[1] - (over ? -0.3 : 0.42) * far) * uy, tx * ux, ty * uy]
      ],
      lip = over ? H.roof : H.rim,
      dark = [
        [0.66, 0.4],
        [0.36, 0.82]
      ];
    c.save();
    c.translate(x, y);
    c.beginPath();
    lip.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0] * ux, p[1] * uy));
    if (over) for (const [a, b] of [[big, lip[lip.length - 1][1] * uy], [big, big], [-big, big], [-big, lip[0][1] * uy]]) c.lineTo(a, b);
    else for (const [a, b] of [[lip[lip.length - 1][0] * ux, big], [big, big], [big, -big], [-big, -big], [-big, big], [lip[0][0] * ux, big]]) c.lineTo(a, b); // all but his chin
    c.closePath();
    c.clip();
    TE.tongue.strip(c, line, w * ux, V.PINK);
    if (over)
      for (const [to, v] of dark) {
        // where it comes from it is dark, in two steps
        c.beginPath();
        c.rect(-big, -big, 2 * big, big + lerp(a[1], b[1], to) * uy);
        c.clip();
        TE.tongue.strip(c, line, w * ux, { ...V.PINK, mid: TE.draw.mix(V.PINK.mid, '#2e0c1c', v), edge: TE.draw.mix(V.PINK.edge, '#2e0c1c', v) });
      }
    c.restore();
    for (const f of g.load) TE.flies.drawFly(c, f.id, x + tx * ux, y + ty * uy, f.size * (0.5 + 0.5 * Math.min(1, k * 1.8)), f.t + g.t, f.rot, undefined, '', f);
    return true;
  };

  /* ---------- the spadefoot ---------- */
  // Two banks of cloud, one from either side: three sheets of dark paper each, and no two of them alike. k: how far they have come in
  let banks = null;
  function bank(side, W, H, U, dpr) {
    const w = W * 0.68,
      h = Math.min(H * 0.34, U * 0.36),
      L = V.bg.light(),
      N = TE.paperPond.now,
      mix = TE.draw.mix,
      tone = mix(mix(L.sky[0], '#4d6470', 0.72), '#0b1f2a', 0.45 * L.night),
      cv = document.createElement('canvas');
    cv.width = Math.ceil(w * dpr);
    cv.height = Math.ceil((h * 1.12 + 6) * dpr);
    const c = cv.getContext('2d');
    c.scale(dpr, dpr);
    [
      [0.98, 1, mix(tone, L.sky[1], 0.3)],
      [0.78, 0.86, mix(tone, '#132a35', 0.2)],
      [0.54, 0.66, mix(tone, '#0c1d27', 0.48)]
    ].forEach(([deep, long, col], n) => {
      // the lower edge of it is a row of bows, some of them larger than others, and it gets thinner towards the end
      const X = w * long * (side < 0 ? 1 : 0.94),
        low = x => h * deep * (0.96 - 0.72 * Math.pow(clamp(x / X), 2.2)),
        cuts = [];
      let x = 0,
        i = 0;
      while (x < X * 0.97) {
        const l = Math.min(X - x, U * (0.075 + 0.085 * pick(i + n * 11 + (side > 0 ? 60 : 0))) * (1 - 0.35 * (x / X)));
        cuts.push([x, x + l, 0.34 + 0.24 * pick(i + 30 + n * 7)]);
        x += l;
        i++;
      }
      const path = (p, dx, dy) => {
        const at = v => (side < 0 ? v : w - v) + dx;
        p.moveTo(at(-30), -30 + dy);
        p.lineTo(at(-30), low(0) + dy);
        for (const [a, b, bulge] of cuts) {
          const y0 = low(a) * 0.92,
            y1 = low(b) * 0.92,
            d = (b - a) * bulge;
          p.lineTo(at(a), y0 + dy);
          p.bezierCurveTo(at(a - (b - a) * 0.12), y0 + d * 1.3 + dy, at(b + (b - a) * 0.12), y1 + d * 1.3 + dy, at(b), y1 + dy);
        }
        p.lineTo(at(X), -30 + dy);
        p.closePath();
      };
      if (N && N.list) TE.paperPond.kit.sheet(c, path, col, { u: Math.max(1, U / 700), list: N.list, dpr, lift: 5, edge: 1, shine: 0.22, kind: 'roll', tk: 0.6 });
      else {
        const p = new Path2D();
        path(p, 0, 0);
        c.fillStyle = col;
        c.fill(p);
      }
    });
    return cv;
  }
  const bankKey = () => {
    const L = V.bg.light(),
      N = TE.paperPond.now,
      about = h => h[1] + h[3] + h[5]; // one sees no difference between two colours that are nearly the same, and they are large sheets
    return [V.W, V.H, V.dpr, about(L.sky[0]), about(L.sky[1]), S.has('paper.roll'), N && N.pond].join();
  };
  // side: only that one of them, if it is not there yet
  const cloud = (side, key = bankKey()) => {
    const which = side < 0 ? 'l' : 'r';
    if (!banks || banks.key !== key) banks = { key };
    if (!banks[which]) banks[which] = bank(side, V.W, V.H, V.U, V.dpr);
  };
  P.roof = (c, s, W, H, U) => {
    if (!on()) return false;
    if (!s.sheets) s.sheets = bankKey(); // and as long as it goes on they stay as they are
    if (!banks || !banks.l || !banks.r || banks.key !== s.sheets) [-1, 1].forEach(side => cloud(side, s.sheets));
    const k = s.end ? soft(ramp(s.roof, 0.3, 0.95)) : s.aim ? soft(clamp(s.roof)) : clamp(s.roof),
      d = V.dpr;
    if (k < 0.01) return true;
    c.save();
    c.setTransform(1, 0, 0, 1, Math.round(c.getTransform().e), Math.round(c.getTransform().f));
    for (const [cv, side] of [
      [banks.l, -1],
      [banks.r, 1]
    ]) {
      const w = cv.width / d,
        x = lerp(-w * 1.02, side < 0 ? -W * 0.04 : -W * 0.02, k) + (V.calm ? 0 : Math.sin(V.t * 0.7 + side) * U * 0.006);
      c.drawImage(cv, Math.round((side < 0 ? x : W - x - w) * d), Math.round(-U * 0.012 * d));
    }
    c.restore();
    return true;
  };
  // The light, and what it falls on. How long you have: four pieces of a ring close on the whole one.
  P.beam = (c, s, R, U) => {
    if (!on()) return false;
    const k = s.charge || 0,
      { x, y } = s,
      e = clamp(s.on * 1.15),
      dim = k > 0.8 && !V.calm && Math.floor(V.t * 9) & 1;
    for (const [z, a] of [
      [1, 0.17],
      [0.6, dim ? 0.08 : 0.2]
    ]) {
      const r = R * z * e;
      if (r < 3) continue;
      // one piece: a cone, and the round end of it
      c.beginPath();
      c.moveTo(x - r * 0.3, -9);
      const t0 = 0.24;
      for (let i = 0; i <= 18; i++) {
        const t = Math.PI + t0 - ((Math.PI + t0 * 2) * i) / 18;
        c.lineTo(x + Math.cos(t) * r * wob(t), y + Math.sin(t) * r * wob(t));
      }
      c.lineTo(x + r * 0.3, -9);
      c.closePath();
      c.fillStyle = `rgba(246,232,184,${a})`;
      c.fill();
    }
    const w = Math.max(2.4, U * 0.0082) * e,
      far = R * lerp(1.75, 1.06, k);
    pieces(
      c,
      (dx, dy) => {
        hoop(c, x + dx, y + dy, R * (0.6 + 0.4 * e), w, 2);
        for (let i = 0; i < 4; i++) bow(c, x + dx, y + dy, far, w * 1.5, (i * TAU) / 4 + k * 1.2 - 0.32, (i * TAU) / 4 + k * 1.2 + 0.32);
      },
      k > 0.8 ? LILY : CREAM,
      { e: clamp(U * 0.0015, 0.7, 1.5) }
    );
    return true;
  };
  // Somebody was in it. Behind him there is a star, and another one, for as long as he hangs there
  P.shock = (c, f) => {
    if (!on() || !TE.paperFx.on) return false;
    if (!V.calm && f.t < 0.06) TE.paperFx.stamp(c, 'star.hit', Math.floor(V.t * 14) % 3, f.x, f.y, f.z * 1.5);
    TE.flies.drawFly(c, f.id, f.x, f.y, f.z * (1 - 0.35 * ramp(f.t, f.T * 0.7, f.T)), f.s, f.t > 0 ? f.t * f.spin : 0, 0.05);
    return true;
  };
  // Cream paper, and blue behind it. It is cut thinner twice, and is gone. b: { t, main, twigs, small }
  P.bolt = (c, b, U) => {
    if (!on()) return false;
    const k = b.t < 0.12 ? 1 : b.t < 0.21 ? 0.62 : b.t < 0.3 ? 0.34 : 0;
    if (!k) return true;
    const w = U * 0.021 * k * (b.small ? 0.5 : 1),
      cut = (m, dx, dy) => {
        strip(c, b.main, t => w * m * (1 - 0.72 * t), dx, dy);
        if (k > 0.5) for (const p of b.twigs) strip(c, p, t => Math.max(1, U * 0.0082 * k * m * (1 - 0.8 * t)), dx, dy);
      };
    c.beginPath();
    cut(1.3, -U * 0.0045, U * 0.005);
    c.fillStyle = '#8fb6c4';
    c.fill();
    c.beginPath();
    cut(1, 0, 0);
    c.fillStyle = '#fbf8ea';
    c.fill();
    return true;
  };
  // A small cloud for private use: grey, with a flat bottom, and rather pleased with itself. x, y: where, w: how wide, wet: how hard it rains, 0 to 1
  const PUFF = [[-1.12, 0.16], [-1.06, -0.12], [-0.84, -0.3], [-0.62, -0.32], [-0.5, -0.6], [-0.2, -0.76], [0.08, -0.66], [0.22, -0.52], [0.44, -0.6], [0.7, -0.46], [0.8, -0.22], [1.02, -0.16], [1.14, 0.06], [1.08, 0.24], [0.4, 0.4], [-0.5, 0.38]],
    BELOW = [[-1.12, 0.16], [-0.72, 0.02], [-0.3, 0.1], [0.12, 0], [0.56, 0.09], [1.14, 0.06], [1.08, 0.24], [0.4, 0.4], [-0.5, 0.38]];
  P.drizzle = (c, x, y, w, wet, t, U) => {
    if (!on()) return false;
    const n = Math.round(9 * wet),
      e = clamp(U * 0.0013, 0.7, 1.3),
      put = l => (dx, dy) => lines(c, l.map(([a, b]) => [x + a * w, y + b * w]), dx, dy);
    if (n)
      pieces(
        c,
        (dx, dy) => {
          for (let i = 0; i < n; i++) {
            const u = (t * 2.6 + i * 0.37) % 1,
              px = x + (((i * 5) % 9) / 8 - 0.5) * w * 1.7 + dx,
              py = y + w * 0.3 + u * U * 0.2 + dy,
              z = Math.max(1.6, U * 0.0036);
            c.moveTo(px, py);
            c.lineTo(px + z, py + z * 0.4);
            c.lineTo(px + z * 0.3 - U * 0.003, py + U * 0.022);
            c.lineTo(px - z * 0.5 - U * 0.003, py + U * 0.021);
            c.closePath();
          }
        },
        '#cfe2e4',
        { e: 0.6 }
      );
    pieces(c, put(PUFF), TE.light.col('#8fa6ac', 'near'), { edge: TE.light.col('#c7d5d4', 'near'), e });
    c.beginPath();
    put(BELOW)(0, 0);
    c.fillStyle = TE.light.col('#657f89', 'near');
    c.fill();
    return true;
  };

  /* ---------- the glass frog ---------- */
  // Whoever writes across the sky wants to know what it is like up there just now (paper-page.js): the hour alone does not say so while it is like this.
  // In three steps, and from the light as it was. col: what hangs there, k: how much of it, 0 to 1
  const veil = (col, k) => (P.over = { col, k: Math.round(k * 3) / 3, at: V.t });
  let seen = {},
    bare = null; // what it would be like without
  P.over = null;
  P.under = light => {
    const { col, k, at } = P.over;
    if (V.t - at > 0.12 || V.t < at) P.over = null;
    bare = light;
    if (!P.over || !k) return light;
    const key = [col, k, light.sky, light.water].join();
    if (seen.key !== key) seen = { key, light: { ...light, sky: light.sky.map(c => TE.draw.mix(c, col, k * 0.86)), water: light.water.map(c => TE.draw.mix(c, col, k * 0.8)) } };
    return seen.light;
  };
  // What is behind it all: the night, and a great deal of water. Three sheets of it, and the holes in them get smaller, with you in the middle.
  P.deep = (c, s, U) => {
    if (!on()) return false;
    const { W, H } = V,
      [x, y] = s.C,
      hz = V.hz * H,
      out = (1 - s.on) * U * 1.2; // they come in from outside, and go out again
    veil('#0a1928', s.on * ramp(s.R, U * 1.45, U * 1.05));
    for (const [col, top, tall] of [
      ['rgba(6,18,34,.5)', -20, hz + 20],
      ['rgba(5,29,42,.5)', hz, H - hz + 20]
    ]) {
      c.save();
      c.beginPath();
      c.rect(-20, top, W + 40, tall);
      c.clip();
      c.fillStyle = col;
      for (const d of [0.17, 0.02, -0.14]) {
        const r = s.R + U * d + out;
        c.beginPath();
        all(c, W, H);
        if (r > U * 0.27) holes(c, [x, y, r]); // no larger than you are: then it has shut, and it is on you as well
        c.fill('evenodd');
      }
      c.restore();
    }
    return true;
  };
  // Stars above, and whatever floats about below, as slips of paper. clear(x, y): how far it has got just there, 0 to 1. dust: as acts-b.js scattered it
  const DUST = Array.from({ length: 34 }, (_, i) => [pick(i), pick(i + 50), 0.5 + 1.1 * pick(i + 90), pick(i + 130) * TAU]);
  P.motes = (c, W, H, U, clear) => {
    if (!on()) return false;
    const hz = V.hz * H,
      z = clamp(U / 700, 0.7, 1.4),
      slip = (x, y, r, a) => {
        c.moveTo(x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7);
        c.lineTo(x - Math.sin(a) * r * 0.62, y + Math.cos(a) * r * 0.62);
        c.lineTo(x - Math.cos(a) * r * 1.5, y - Math.sin(a) * r * 1.5);
        c.lineTo(x + Math.sin(a) * r * 0.62, y - Math.cos(a) * r * 0.62);
        c.closePath();
      };
    c.beginPath();
    for (let i = 0; i < 84; i++) {
      const p = V.bg.stars[i],
        x = p[0] * W,
        y = p[1] * hz * 0.94,
        r = (clear(x, y) > 0.5 ? 1 : 0) * p[2] * z * (Math.sin(V.t * 1.3 + p[3]) > 0.5 && !V.calm ? 1.5 : 1.1);
      if (r) slip(x, y, r, p[3]);
    }
    c.fillStyle = '#e8ead9';
    c.fill();
    c.beginPath();
    for (const p of DUST) {
      const v = (((p[1] - V.t * 0.012 * p[2]) % 1) + 1) % 1,
        x = p[0] * W + Math.sin(V.t * 0.4 + p[3]) * U * 0.02,
        y = hz + v * (H - hz);
      if (clear(x, y) > 0.5) slip(x, y, p[2] * z * (0.6 + v), p[3] + V.t * 0.2);
    }
    c.fillStyle = '#4f8794';
    c.fill();
    return true;
  };
  // What holds the lily pads: a strip that goes down a long way, and the pad, seen from below. list: whoever sits on one
  P.roots = (c, list, U, clear) => {
    if (!on()) return false;
    c.beginPath();
    for (const q of list) {
      const k = clear(q.x, q.y);
      if (k < 0.3) continue;
      const l = U * (0.16 + 0.3 * q.v) * k,
        b = Math.sin(V.t * 0.5 + q.seed) * U * 0.012 + (q.x - V.W / 2) * 0.08,
        x = q.x,
        y = q.y;
      strip(c, [[x, y + q.size * 0.1], [x + b * 0.5, y + l * 0.3], [x - b * 0.3, y + l * 0.55], [x - b * 0.4, y + l * 0.78], [x + b * 0.6, y + l]], t => U * 0.0105 * (1 - 0.8 * t));
    }
    c.fillStyle = '#1f5560';
    c.fill();
    c.beginPath();
    for (const q of list) {
      if (clear(q.x, q.y) < 0.5) continue;
      const r = q.size * (q.hero ? 1.06 : 0.98);
      round(c, q.x, q.y - q.size * 0.03, r, r * 0.34, 18, q.seed || 0);
    }
    c.fillStyle = 'rgba(64,128,128,.34)';
    c.fill();
    return true;
  };
  // He is one sheet with two hinges in it, and has cut-outs where one would see into him. x, y: his nose, L: how long he is, t: how far on he is
  P.carp = (c, x, y, L, t) => {
    if (!on()) return false;
    if (!S.has('acts1.carp.body')) {
      S.want('acts1-large');
      return S.coming('acts1-large');
    }
    const T = TE.sheetTable.things['acts1.carp.body'],
      go = u => Math.sin(t * 1.7 - u * 3.4);
    c.save();
    c.translate(x, y);
    c.rotate(go(0.3) * 0.022);
    S.puppet(c, 'acts1.carp', 0, 0, ((L / 1000) * T.px) / T.unit, { tail: go(0.72) * 0.17, fin: go(1.05) * 0.34 });
    c.restore();
    return true;
  };
  // Lub, dub: it is cut out three times, and one of the three is there. z: how large it is, b: how far it is into a beat, 0 to 1. a: how much of it is there
  P.heart = (c, x, y, z, b, a) => {
    if (!on()) return false;
    if (a < 0.3 || !S.has('acts1.heart')) return true;
    const size = Math.max(4, Math.round(z * 4.4 * (a > 0.62 ? 1 : 0.6)));
    c.globalAlpha = 1;
    S.draw(c, 'acts1.heart', x, y, size, { units: 100, keep: 1, frame: b < 0.16 ? 0 : b < 0.58 ? 1 : 2 });
    return true;
  };
  // Somebody made of glass: he himself with his eyes shut, but of blue tracing paper. Painted once for every size, and kept while this goes on.
  // The further back, the darker the paper: 0 over there on the bank, 3 right in front.
  const stands = (c, id, ...how) => TE.paperKin.as(id, () => TE.paperGiants.stands(c, (TE.toads.LOOKS[id] || {}).base || id, ...how)), // somebody very large, from his own drawer
    ghosts = TE.lost.keep(new Map()),
    TRACE = ['#4f8296', '#6b9eb0', '#84b5c5', '#9ccad8'];
  function ghost(id, size, hero, near) {
    const px = size * V.dpr, // not rounded: then he is made of what there is of him already
      key = id + '@' + px.toFixed(1) + (hero ? 'h' : near);
    let g = ghosts.get(key);
    if (g) return g;
    const A = fitOf(id);
    if (!A) return null;
    const k = ((hero ? 1 : A.fit) * px) / 100,
      [l, t, r, b] = A.box.map(v => v * k),
      make = () => Object.assign(document.createElement('canvas'), { width: Math.ceil(r - l) + 8, height: Math.ceil(b - t) + 8 }),
      x = Math.round(4 - l),
      y = Math.round(4 - t),
      base = make(),
      cv = make(),
      c = cv.getContext('2d'),
      from = base.getContext('2d'),
      pose = { blink: 1, look: { x: 0, y: 0 }, t: 0 },
      { waits } = S;
    // a giant is made of what lies in his own drawer. Nobody needs to be in the light of the hour, as all of it is going to be blue
    if (hero || !stands(from, id, x, y, px, pose, 1, '')) TE.toads.drawToad(from, id, x, y, px, pose, 1, hero ? 'hero' : '', 1);
    c.drawImage(base, 0, 0);
    for (const [how, col] of [
      ['color', '#6fb2c6'],
      ['screen', '#24505f'],
      ['multiply', TRACE[near]]
    ]) {
      c.globalCompositeOperation = how;
      c.fillStyle = col;
      c.fillRect(0, 0, cv.width, cv.height);
    }
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(base, 0, 0);
    g = { cv, x, y };
    if (S.waits > waits) return g; // part of him was not there yet
    if (ghosts.size > 120) ghosts.clear();
    ghosts.set(key, g);
    return g;
  }
  // He is turned over, and there he is. a: how far it has got where he sits, 0 to 1. b: how far his heart is into a beat. only: there is nobody but his heart
  P.ghost = (c, id, x, y, size, a, b, hero) => {
    if (!on()) return false;
    const w = V.calm ? (a > 0.5 ? 1 : 0) : soft(ramp(a, 0.34, 0.62)),
      v = V.depthOf(y),
      g = w > 0.05 && ghost(id, size, hero, hero ? 3 : v < 0 ? 0 : v < 0.22 ? 1 : v < 0.5 ? 2 : 3);
    if (!g) return true;
    const d = 1 / V.dpr;
    c.globalAlpha = 0.9;
    if (w > 0.98) {
      const m = c.getTransform();
      c.setTransform(1, 0, 0, 1, Math.round(m.e + x * m.a), Math.round(m.f + y * m.d));
      c.drawImage(g.cv, -g.x, -g.y);
      c.setTransform(m);
    } else c.drawImage(g.cv, x - g.x * d * w, y - g.y * d, g.cv.width * d * w, g.cv.height * d);
    c.globalAlpha = 1;
    P.within(c, id, x, y, size, b, w, hero);
    return true;
  };
  P.within = (c, id, x, y, size, b, a, hero) => {
    const A = on() && fitOf(id);
    if (!A) return false;
    const k = (size * (hero ? 1 : A.fit)) / 100;
    return P.heart(c, x + A.belly[0] * k, y + (A.belly[1] - A.belly[3] * 0.25) * k, size * (hero ? 0.15 : 0.185), b, a);
  };
  // Every fly is a small light, and now and then it goes out. An odd one is odd whatever happens, and has a larger one.
  P.sparks = (c, flies, clear, U) => {
    if (!on()) return false;
    const out = [],
      lit = [],
      odd = [];
    for (const f of flies) {
      if (f.dead || clear(f.x, f.y) < 0.5) continue;
      if (f.special) odd.push(f);
      else (V.calm || Math.sin(V.t * 1.6 + f.seed) > -0.45 ? lit : out).push(f);
    }
    pools(c, odd.map((f, i) => [f.x, f.y, f.size * 0.95, i]), 'rgba(216,194,124,.26)');
    pools(c, odd.map((f, i) => [f.x, f.y, f.size * 0.7, i + 3]), 'rgba(216,194,124,.3)');
    pools(c, lit.map((f, i) => [f.x, f.y + f.size * 0.08, f.size * 0.46, i]), 'rgba(216,194,124,.34)');
    const wings = (f, col, more) => {
      c.beginPath();
      for (const q of f) {
        const z = q.size * 0.4;
        for (const d of [-1, 1]) lines(c, [[0, -0.1], [0.5, -0.66], [0.98, -0.6], [0.9, -0.16], [0.4, 0.1]].map(([a, b]) => [q.x + d * a * z, q.y + (b + more) * z]));
      }
      c.fillStyle = col;
      c.fill();
    };
    wings(lit, '#7fb0bd', 0);
    wings(out, '#3f6d7b', 0);
    for (const [list, col, k] of [
      [lit, '#1c4250', 0.24],
      [out, '#1c4250', 0.24]
    ]) {
      c.beginPath();
      for (const q of list) round(c, q.x, q.y, q.size * k * 0.62, q.size * k, 8, 1);
      c.fillStyle = col;
      c.fill();
    }
    pools(c, lit.map((f, i) => [f.x, f.y + f.size * 0.12, f.size * 0.13, i]), CREAM);
    for (const f of odd) TE.flies.drawFly(c, f.type, f.x, f.y, f.size * 1.12 * f.grow, f.t, 0);
    return true;
  };
  // Where the colour has got to on its way back. whole: nobody has touched anything, all the way to the end
  P.edge = (c, x, y, r, whole, k, U) => {
    if (!on()) return false;
    pieces(c, (dx, dy) => torn(c, x + dx, y + dy, r, U * 0.015, k > 0.6 ? 0 : k > 0.3 ? 1 : 3, 30), whole ? GOLD : '#cfe4e6', { edge: whole ? '#f8dcaa' : LILY, e: 1.3 });
    return true;
  };
  // Every beat goes out over the water. k: how far on, 0 to 1
  P.pulse = (c, x, y, r, k, U) => {
    if (!on()) return false;
    const age = k < 0.3 ? 1 : k < 0.65 ? 2 : 3;
    c.beginPath();
    for (const [a, b] of TORN[age]) bow(c, x, y, r, U * 0.0085 * (1 - 0.6 * k), ((a + 15) * Math.PI) / 180, ((b + 15) * Math.PI) / 180, 0.34);
    c.fillStyle = '#7fb0bd';
    c.fill();
    return true;
  };
  // One piece for each second, laid round the sum. n: how many there are, t: how many it has been, a: 0 to 1
  P.clock = (c, x, y, R, r, n, t, whole, a, there) => {
    if (!on()) return false;
    // there: has the night got here yet? Until it has, both this and the sum in it are cut out of dark paper by day, or nobody could read them.
    const G = TE.cut.ground,
      day = there < 0.2 && !!bare && TE.cut.ink(bare.sky[1]);
    if (G && bare && P.over) G.light = there < 0.2 ? bare : seen.light || bare;
    const w = Math.max(3, r * 0.062) * a,
      gap = 0.06,
      put = (from, to) => (dx, dy) => {
        for (let i = from; i < to; i++) {
          const a0 = -Math.PI / 2 + (i * TAU) / n + gap,
            a1 = a0 + (TAU / n - gap * 2) * Math.min(1, to - i),
            m = [0, 0.5, 1].map(v => lerp(a0, a1, v)),
            z = w * (0.92 + 0.2 * pick(i));
          lines(c, [...m.map(v => [x + Math.cos(v) * (R + z / 2), y + Math.sin(v) * (R + z / 2)]), ...m.reverse().map(v => [x + Math.cos(v) * (R - z / 2), y + Math.sin(v) * (R - z / 2)])], dx, dy);
        }
      };
    if (t < n) {
      c.beginPath();
      put(Math.floor(clamp(t, 0, n)), n)(0, 0);
      c.fillStyle = day ? '#8db7ba' : '#2a5561';
      c.fill();
    }
    const some = Math.min(n, t);
    if (some > 0.04) pieces(c, put(0, some), whole ? GOLD : day ? '#1c4450' : '#d7e8e6', day ? { edge: '#5d8a90', e: 0.8 } : { e: 0.8 });
    return true;
  };

  // And the sum in the middle of it. It comes and goes by its size, k, and never gets paler, or it is lost in front of a bright pond
  P.sum = (c, x, y, text, z, k, col) => {
    if (!on()) return false;
    z *= 0.92 * soft(k);
    if (z > 5) V.text(c, x, y + V.small(z) * 0.34, text, z, col, 0.16);
    return true;
  };

  /* ---------- cut ahead ---------- */
  // What each of them is going to want at one and the same moment, cut a little at a time as soon as he sits there and has rested (paper-ahead.js). So
  // nothing happens for the first time in the middle of it.
  const giant = kind => (on() && TE.giants && TE.giants.of && TE.giants.of(kind)) || null,
    rested = kind => {
      const q = giant(kind);
      return !!q && !!q.drawer && !q.filling && !q.rising && !((TE.game.state.cool['giga.' + kind] || 0) > 20);
    },
    // his own act has begun, and all of him is there, but not everything he is going to need
    now = kind => t => t.kind === kind && !t.verb && !!(giant(kind) || {}).drawer,
    // it is you who does it, or everybody
    wide = t => (t.verb ? !t.rare || TE.game.state.me === t.rare.u : t.kind === 'common'),
    level = [0.2, 0.4, 0.6, 0.8, 1];
  // Somebody in the pond, as he is going to look in a moment. It is a stranger with the same face, so he himself remembers nothing of it. out: with an
  // open mouth, and his tongue out of it, or, if it is 'half', only just out of it
  function rehearse(c, q, pose, out) {
    if (q.gone || q.away || !TE.toads.cutOut(q)) return;
    const who = { ...q, sq: 0, breath: 0 },
      m = TE.paperToads.mind(who),
      at = V.place(q);
    if (out) Object.assign(m, { out: m.n, was: out !== 'half', since: -9 });
    TE.toads.drawToad(
      ...[c, TE.variants.of(q), at.x, at.y, at.size || q.size],
      { look: { x: 0, y: 0.2 }, t: V.t, warts: q.hero ? q.warts : 0, full: q.full, who, ...pose },
      ...[V.dpr, TE.light.zone(at.v === undefined ? q : at), V.sideOf(at)]
    );
  }
  // Your own mouth, as wide as it goes. It is wanted by most of them, and it is large.
  TE.ahead.add({
    name: 'mouth',
    act: wide,
    ripe: () => on() && TE.game.rares.abilities().some(q => q.left <= 0 && wide(q)),
    when: () => on() && !!TE.giants && !!TE.giants.all && TE.giants.all().length > 0,
    of: () => [TE.variants.of(V.hero), V.hero.warts, V.hero.size.toFixed(1)].join(),
    steps: () => [
      ...level.map(open => c => rehearse(c, V.hero, { open })),
      ...['half', true].map(out => c => rehearse(c, V.hero, {}, out)),
      c => rehearse(c, V.hero, { cheeks: 0.8, awake: true, look: { x: 0, y: -0.9 } })
    ]
  });
  // How each of them holds himself in his own act. These are cut for his drawers, as long as his sheet is out (the lists are paper-giants.js's own, and
  // only get longer), and before all the others that are still missing: he is going to want them first.
  const up = { x: 0, y: -0.9 },
    ahead = { x: 0, y: 0 },
    HELD = {
      common: ['mid', { awake: true, look: up }, { awake: true, look: up, cheeks: 0.8 }, { open: 0.4, out: true }, { open: 1, out: true }],
      peeper: ['mid', { awake: true }, ...[0.3, 0.5, 0.7, 0.85, 1].map(puff => ({ puff, awake: true, blink: puff > 0.7 ? 1 : 0 }))],
      redeye: ['mid', { blink: 1 }, { wide: 0.3, blink: 0.7 }, { wide: 0.6, blink: 0.4 }, { wide: 1 }],
      bullfrog: [
        ...['mid', { awake: true }, { awake: true, open: 0.4 }, { awake: true, open: 1 }, { awake: true, open: 1, full: 3 }, { awake: true, open: 1, full: 6 }],
        ...[{ awake: true, full: 6, cheeks: 1, blink: 1 }, { awake: true, full: 6, cheeks: 1 }, { awake: true, full: 6, cheeks: 1, look: up }],
        ...[{ awake: true, full: 3, blink: 1 }, { awake: true, full: 3, open: 0.4, blink: 1 }, { awake: true, full: 3, open: 1, blink: 1 }, { awake: true, full: 3 }]
      ],
      dart: ['mid', { awake: true }],
      surinam: ['near', { look: { x: 0, y: -0.4 } }]
    },
    LONG = { redeye: 0.5, bullfrog: 0.44, peeper: 0.4, surinam: 0.38 };
  V.join('step', () => {
    const G = on() && TE.giants;
    if (!G || !G.all) return;
    for (const kind of G.all()) {
      const q = G.of(kind) || {};
      for (const D of [q.filling, q.rising]) {
        if (!D || D.more || !HELD[D.kind] || D.todo.includes(HELD[D.kind][1])) continue;
        const n = Math.max(1, D.n); // himself at rest goes before everything
        D.todo = [...D.todo.slice(0, n), ...HELD[D.kind].slice(1), ...D.todo.slice(n)];
      }
    }
  });
  // Whoever is no larger out there than behind the bank stands there cut from the same drawer, and then a copy of each is put into the light of that
  // place as well. The others have a second drawer, and that is not touched here: it would be filled to the top, and thrown away, and filled again.
  const same = (kind, D) => V.U * (LONG[kind] || 0.42) * V.dpr * D.fit <= D.px * 1.05;
  for (const kind in HELD)
    TE.ahead.add({
      name: kind,
      act: now(kind),
      when: () => rested(kind),
      of: () => (giant(kind).drawer || {}).key + (kind === 'common' ? V.toads.length : ''),
      steps: () => {
        const [z, ...poses] = HELD[kind],
          size = V.U * (LONG[kind] || 0.42),
          list = same(kind, giant(kind).drawer) ? poses.map(pose => c => stands(c, giant(kind).drawer.name, 0, 0, size, { look: ahead, ...pose }, V.dpr, z)) : [];
        if (kind === 'common') {
          for (const q of V.toads) if (!V.NO_TONGUE[q.id]) list.push(c => rehearse(c, q, {}, true));
          const sizes = new Set(V.flies.filter(V.plain).flatMap(f => BURST.map(k => star(f.size * k))));
          for (const px of sizes) list.push(c => [0, 1, 2].forEach(n => TE.paperFx.stamp(c, 'star.hit', n, 0, 0, px)));
          // and forty flies that did not see it coming
          for (const f of V.flies)
            if (V.plain(f))
              list.push(c => {
                const F = TE.paperFlies;
                F.part = c;
                F.draw(c, f.look || f.type, 0, 0, f.size, 0, 0, 0, '', { size: f.size, seed: 0 });
                F.part = null;
              });
        }
        return list;
      }
    });
  TE.ahead.add({
    name: 'wood',
    asks: 'acts1-large',
    when: () => rested('wood') && !!TE.actsb,
    of: () => paneKey() + !spare,
    steps: () => {
      if (spare && spare.key === paneKey()) return [];
      const q = frozen(TE.actsb.frosty(), 1 + Math.floor(Math.random() * 9999)),
        n = q.todo.length;
      return Array.from({ length: n }, () => c => {
        if (!q.todo.length) return;
        q.todo.shift()();
        c.drawImage(q.cv, 0, 0);
        if (!q.todo.length) spare = q;
      });
    }
  });
  TE.ahead.add({
    name: 'glass',
    when: () => rested('glass') && !!TE.actsb,
    of: () => [V.toads.length, V.hero.id, ...TE.giants.all().map(k => (giant(k).drawer || {}).key)].join(),
    steps: () => {
      const list = [];
      TE.actsb.glassy((id, x, y, size, a, key, q) => list.push(c => void P.ghost(c, id, x, y, size, 1, 0, q && q.hero)));
      return list;
    }
  });
  TE.ahead.add({
    name: 'cane',
    asks: 'acts1-large',
    act: now('cane'),
    when: () => rested('cane'),
    steps: () =>
      [1, LEAP].map(k => c => {
        S.want('acts1-large');
        if (!S.has('acts1.leaf')) return false;
        const side = giant('cane').x < V.hero.x ? 1 : 0,
          s = S.cut('acts1.leaf', leaf(Math.min(V.U * 0.175, V.H * 0.2) * k) * V.dpr, side, 100);
        if (s) c.drawImage(s.cv, 0, 0);
      })
  });
  TE.ahead.add({
    name: 'spadefoot',
    when: () => rested('spadefoot'),
    of: bankKey,
    steps: () => [-1, 1].map(side => c => (cloud(side), c.drawImage(banks[side < 0 ? 'l' : 'r'], 0, 0)))
  });
})(typeof window !== 'undefined' ? window : globalThis);
