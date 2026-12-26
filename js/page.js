/* Toadal Eclipse: between the pond and the page.
   The shop is the near bank of the same pond, so things cross over: your tongue, which eats what you have bought off its card,
   and the evening, which falls on the bank as well. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    { tone, hiss, hz, degree } = A.kit,
    { hexToRgb } = TE.draw;

  Object.assign(A.SFX, {
    // A large number arriving where the numbers are kept.
    sum(d, t) {
      tone(d, t, 'sine', [[0, 165], [0.1, 58]], [[0.004, 0.34], [0.05, 0.2], [0.14, 0]]);
      hiss(d, t, 0.03, 0.08, 1500, 700, 0.9);
      tone(d, t, 'triangle', [[0, hz(degree(7, 0) + 24)]], [[0.004, 0.09], [0.24, 0]]);
    },
    // A tongue with a long way to go.
    reach(d, t) {
      hiss(d, t, 0.17, 0.9, 700, 3400, 1.1);
      tone(d, t, 'sine', [[0, 210], [0.1, 820]], [[0.012, 0.13], [0.07, 0.1], [0.11, 0]]);
    },
    // Something coming off its card. They climb, one after another, all the way down the list.
    bite(d, t, o) {
      const f = hz(degree(3 + (o.i || 0), A.state.night > 0.5) + 24);
      tone(d, t, 'sine', [[0, f * 1.35], [0.02, f], [0.09, f * 0.8]], [[0.003, 0.25], [0.04, 0.14], [0.1, 0]]);
      tone(d, t, 'triangle', [[0, f * 2], [0.05, f * 1.7]], [[0.003, 0.05], [0.06, 0]]);
      hiss(d, t, 0.03, 0.12, 2400, 1300, 1.3);
    },
    // Rather more than a mouthful, going down in one.
    bolt(d, t) {
      tone(d, t, 'sine', [[0, 260], [0.09, 92], [0.2, 58]], [[0.008, 0.33], [0.1, 0.27], [0.25, 0]]);
      tone(d, t + 0.19, 'sine', [[0, 84], [0.07, 168]], [[0.008, 0.17], [0.1, 0]]);
      hiss(d, t, 0.09, 0.07, 700, 300, 1.2);
    }
  });

  // When there is something worth looking up at, you do it with both eyes open, and for once you do not blink.
  V.join('pose', (q, pose) => {
    const a = q.hero && q.awe;
    if (!a || V.t > a.until) return;
    const dx = a.x - q.x,
      dy = a.y - q.y + q.size * 0.85,
      far = Math.hypot(dx, dy) || 1,
      k = Math.min(1, (V.t - a.from) / 0.14),
      to = (v, w) => v + (w - v) * k;
    pose.awake = true;
    pose.blink = pose.gulp = 0;
    pose.look = { x: to(q.look.x, dx / far), y: to(q.look.y, dy / far) };
  });

  /* ---------- the tongue that leaves the pond ---------- */
  // You have one tongue. It goes from place to place, what it finds there sticks to it, and it all comes home together. The part
  // of it that is in the pond is painted in the pond, and the rest on a sheet of glass over the page, so it passes behind the reeds
  // and over the edge like anything else that long.
  // A place is { x, y, art, size, hit, quick }: where it is on the page, the picture that comes off there and how large, and what
  // happens at the touch. hit(cut) may give the next place to go to. o.home(n, cut) is told when it has all been swallowed.
  // cut: something in the pond has needed the tongue, which always comes first, so the rest has to be done without one.
  // o.first: he has never done this before, and this is what is said about it. It takes him a second, and afterwards he goes on looking at the
  // place where it was, until that has been said.
  const OUT = 0.1,
    NEXT = 0.07,
    STICK = 0.045,
    HOME = 0.18,
    STUNNED = 2.4;
  let L = null,
    stun = null;
  const busy = () => V.whip || V.strained || V.egg || V.only || V.leaving || V.noHero || (TE.finale && TE.finale.on) || !TE.game.canLick();
  function lick(place, o = {}) {
    const q = V.hero,
      z = V.cv.getBoundingClientRect();
    if (busy() || z.width < 2) return false;
    if (L) {
      // it is out already, and it only has to look round
      L.more.push(place);
      L.after.push(o.home);
      if (L.stage !== 'out') go(L, L.more.shift());
      return true;
    }
    const m = V.mouthOf(q),
      was = V.tongues.find(g => g.q === q && !g.over && !g.solo);
    L = { x: z.left + m.x, y: z.top + m.y, on: [], more: [], after: [o.home], smacks: [], host: o.host };
    Object.assign(L, { slow: o.first ? 3 : o.slow || 1, first: o.first && place, says: o.first });
    if (was) {
      if (!was.hit && was.onHit) was.onHit(was);
      was.over = true;
      L.x = z.left + was.x;
      L.y = z.top + was.y;
      for (const f of was.load) L.on.push({ fly: f.id, size: f.size, seed: f.t, x: L.x, y: L.y, t: 1 }); // what was on it comes along
    }
    L.cx = (L.x + z.left + m.x) / 2;
    L.cy = (L.y + z.top + m.y) / 2;
    L.ux = L.uy = 0;
    V.lent = true;
    glass(L);
    go(L, place);
    if (o.first) TE.ui.hold(1.2);
    A.sfx('reach');
    return true;
  }
  function go(l, place) {
    l.stage = 'out';
    l.t = 0;
    l.to = place;
    l.from = [l.x, l.y];
    l.dur = (place.quick || (l.on.length ? NEXT : OUT)) * l.slow;
  }
  // The sheet of glass covers the bank, and a little of the pond where the edge is not straight. In front of a letter it covers everything.
  function glass(l) {
    const d = Math.min(innerWidth < 640 ? 2 : 1.5, root.devicePixelRatio || 1),
      a = document.querySelector('#bank').getBoundingClientRect(),
      z = V.cv.getBoundingClientRect(),
      under = document.querySelector('#strip.side') && a.left > 40 && z.bottom < a.bottom - 9, // the abilities have the ground under the pond
      [dx, dy] = under ? [a.left - z.left, 0] : a.left > 40 ? [5, 0] : [0, 21 + Math.max(0, a.top - z.bottom)], // or between it and the bank
      b = l.host ? [0, 0, innerWidth, innerHeight] : [a.left - dx, a.top - dy, a.width + dx, a.height + dy],
      cv = (l.cv = TE.ui.el('canvas', 'over'));
    Object.assign(cv.style, { left: b[0] + 'px', top: b[1] + 'px', width: b[2] + 'px', height: b[3] + 'px' });
    cv.width = Math.ceil(b[2] * d);
    cv.height = Math.ceil(b[3] * d);
    l.at = [b[0], b[1], d];
    l.hole = under && !l.host ? [0, 0, z.width - 5, z.bottom - b[1]] : null; // what is in the pond is painted there
    (l.host || document.body).append(cv);
  }
  function gone(l) {
    l.cv.remove();
    L = null;
    V.lent = false;
    if (!l.first) return;
    const z = V.cv.getBoundingClientRect();
    V.hero.awe = stun = { x: l.first.x - z.left, y: l.first.y - z.top, from: V.t, until: V.t + STUNNED, says: l.says };
  }
  function cut() {
    const l = L;
    let p = l.stage === 'out' ? l.to : l.more.shift();
    for (let i = 0; p && i < 999; i++) p = p.hit(true) || l.more.shift();
    gone(l);
    for (const f of l.after) if (f) f(l.on.length, true);
  }
  function step(dt) {
    const q = V.hero;
    if (stun && q.awe === stun && V.t < stun.from + 6 && TE.ui.telling(stun.says)) stun.until = Math.max(stun.until, V.t + 0.4);
    if (!L) return;
    if (busy() || V.tongues.some(g => g.q === q && !g.over && !g.solo)) return cut();
    const z = V.cv.getBoundingClientRect(),
      m = V.mouthOf(q),
      mx = (L.mx = z.left + m.x),
      my = (L.my = z.top + m.y);
    for (const s of L.smacks) s.t += dt;
    for (const b of L.on) b.t += dt;
    const n = Math.max(1, Math.ceil(dt / 0.008));
    for (let i = 0; i < n && L; i++) small(L, dt / n, mx, my);
    if (!L) return;
    q.busy = 0.05;
    q.aimAt = { x: L.x - z.left, y: L.y - z.top, t: V.t + 0.2 };
    q.thinkIn = 0;
    if (!V.calm) q.leanTo = Math.max(-1, Math.min(1, (L.x - mx) / V.U)) * 0.17;
  }
  function small(l, h, mx, my) {
    l.t += h;
    const k = Math.min(1, l.t / l.dur);
    if (l.stage === 'out') {
      const e = 1 - Math.pow(1 - k, 3),
        p = l.to;
      l.x = l.from[0] + (p.x - l.from[0]) * e;
      l.y = l.from[1] + (p.y - l.from[1]) * e;
      if (k >= 1) {
        l.on.push({ art: p.art, size: p.size || 42, x: p.x, y: p.y, t: 0 });
        l.smacks.push({ x: p.x, y: p.y, r: (p.size || 42) * 0.7, big: false, star: true, t: 0, a: l.on.length });
        const next = p.hit(false) || l.more.shift();
        if (l !== L) return;
        if (next) go(l, next);
        else {
          l.stage = 'stuck';
          l.t = 0;
          l.dur = STICK * l.slow;
        }
      }
    } else if (l.stage === 'stuck') {
      if (k >= 1) {
        l.stage = 'home';
        l.t = 0;
        l.dur = HOME * l.slow;
        l.from = [l.x, l.y];
        A.sfx('slurp', { n: l.on.length + 2 });
      }
    } else {
      l.x = l.from[0] + (mx - l.from[0]) * k * k;
      l.y = l.from[1] + (my - l.from[1]) * k * k;
      if (k >= 1) return swallow(l);
    }
    // the middle of it follows when it gets round to it, so when the tip changes its mind the rest cracks like a whip
    const ax = (mx + l.x) / 2,
      ay = (my + l.y) / 2;
    l.ux += ((ax - l.cx) * 420 - l.ux * (V.calm ? 42 : 23)) * h;
    l.uy += ((ay - l.cy) * 420 - l.uy * (V.calm ? 42 : 23)) * h;
    l.cx += l.ux * h;
    l.cy += l.uy * h;
    const bx = l.cx - ax,
      by = l.cy - ay,
      far = Math.hypot(bx, by),
      most = Math.hypot(l.x - mx, l.y - my) * (V.calm ? 0.1 : 0.3) + 2;
    if (far > most) {
      l.cx = ax + (bx / far) * most;
      l.cy = ay + (by / far) * most;
    }
  }
  function swallow(l) {
    const q = V.hero,
      n = l.on.length;
    gone(l);
    if (l.on.some(b => b.fly)) TE.game.emit('swallow');
    q.busy = 0;
    q.side = 0;
    q.gulp = 1;
    q.sqv = n > 1 ? 14 : 8;
    if (n > 2) {
      // that was a great deal at once
      q.side = -1;
      q.gulps = [1, 0];
      q.puffTo = 0.8;
      q.puffT = 0.55;
      A.sfx('bolt');
    } else A.sfx('glp', { big: true });
    for (const f of l.after) if (f) f(n, false);
  }
  // Everything on it, the newest at the tip.
  function paint(c, l, ox, oy) {
    const w = Math.max(5, V.U * 0.0145),
      x = l.x - ox,
      y = l.y - oy,
      mx = l.mx - ox,
      my = l.my - oy,
      cx = l.cx - ox,
      cy = l.cy - oy;
    for (const q of l.smacks) if (q.t < V.lasts(q)) V.drawSmack(c, { ...q, x: q.x - ox, y: q.y - oy });
    V.tonguePath(
      c,
      w,
      () => {
        c.beginPath();
        c.moveTo(mx, my);
        c.quadraticCurveTo(cx, cy, x, y);
      },
      x,
      y
    );
    const n = l.on.length,
      far = Math.hypot(x - mx, y - my) || 1;
    for (let i = Math.max(0, n - 16); i < n; i++) {
      const b = l.on[i],
        j = n - 1 - i,
        t = Math.max(0, 1 - (j * Math.min(b.size * 0.6, (far * 0.85) / n)) / far),
        u = 1 - t,
        k = Math.min(1, Math.max(0, (b.t - 0.03) / 0.05)),
        px = u * u * mx + 2 * u * t * cx + t * t * x + (j ? Math.sin(i * 2.4) * 7 : 0),
        py = u * u * my + 2 * u * t * cy + t * t * y + (j ? Math.cos(i * 2.4) * 7 : 0),
        bx = (b.x - ox) * (1 - k) + px * k,
        by = (b.y - oy) * (1 - k) + py * k,
        near = Math.min(1, Math.hypot(bx - mx, by - my) / 90),
        flat = b.t < 0.08 ? Math.sin((b.t / 0.08) * Math.PI) * 0.35 : 0,
        s = b.size * (0.45 + 0.55 * near) * (j ? 0.82 : 1);
      if (b.fly) TE.flies.drawFly(c, b.fly, bx, by, s, V.t + b.seed, 0);
      if (!b.art) continue;
      c.save();
      c.translate(bx, by);
      c.rotate(k * (j ? Math.sin(i * 1.7) * 0.5 : 0.12));
      c.scale(1 + flat, 1 - flat);
      c.drawImage(b.art, -s / 2, -s / 2, s, s);
      c.restore();
    }
  }
  V.join('step', step);
  V.join('front', c => {
    if (!L || L.mx === undefined) return;
    const z = V.cv.getBoundingClientRect(),
      [x, y, d] = L.at,
      g = L.cv.getContext('2d');
    if (!L.host) paint(c, L, z.left, z.top);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, L.cv.width / d, L.cv.height / d);
    g.save();
    if (L.hole) {
      g.beginPath();
      g.rect(0, 0, L.cv.width / d, L.cv.height / d);
      g.rect(...L.hole);
      g.clip('evenodd');
    }
    paint(g, L, x, y);
    g.restore();
  });

  /* ---------- the tongue that fetches the shop ---------- */
  // In the beginning there is no shop. When your sixth fly is down your tongue goes out to the edge of the picture, and something sticks to it,
  // and you pull. This happens once ever: with an old pond, after a reload and in every other life the shop is simply there.
  // A tap on a fly has the tongue at once, as always. If it had not touched the edge yet it tries again, straight on from that fly, and
  // otherwise the shop comes the rest of the way by itself.
  const $ = q => document.querySelector(q),
    HOLD = 0.2, // it does not come at once
    GIVES = 20, // but it gives a little, so many pixels
    QUICK = 0.6, // whoever taps as often as that will not wait until he has swallowed
    MOST = 24; // and nobody moves by much more than that from one picture to the next, however slow the machine is
  let F = null,
    tapped = 0, // when, and how long after the one before
    pace = 9;
  const fetching = () => !!F;
  // Where he licks: in the middle of the edge if it is underneath, and a little higher up if it is beside him.
  const edge = () => (F.side ? [V.W - 3, V.H * 0.36] : [V.W * 0.5, V.H - 3]);
  function bring(dt) {
    if (V.tapT > tapped) {
      pace = V.tapT - tapped;
      tapped = V.tapT;
    }
    if (!F) {
      const L = TE.game.state.life;
      if (L.caught < 5 || L.metas || $('#game').dataset.stage !== '1') return;
      if (!TE.ui.reading()) TE.ui.quiet(0.4); // it is nearly time, so nobody begins to say anything
      if (L.caught >= 6) F = { t: 0, how: 'wait' };
      return;
    }
    F.t += dt;
    const read = F.how !== 'wait' || F.to || !TE.ui.reading(); // what he is saying just now may be finished
    if (read && !F.free) TE.ui.quiet(0.4); // and then nobody says anything until it is here
    if (F.how === 'wait') {
      const out = V.tongues.filter(o => o.q === V.hero && !o.over),
        busy = V.whip || (F.to || pace < QUICK ? out.some(o => !o.hit) : out.length > 0);
      if ((!busy && read) || F.t > 3) lickEdge(busy);
    } else if (F.how !== 'out') pull(dt);
  }
  // Everything is made ready before he licks, and stands just outside.
  function lickEdge(busy) {
    if (!F.to) prepare();
    F.how = 'out';
    if (busy) return come(); // he has not got a tongue to spare
    const [x, y] = edge();
    F.tongue = V.shoot(V.hero, { x, y, dead: true }, { w: 1.8, out: 0.13, hold: 9, onHit: come });
  }
  // How large it is going to be, and how far everybody has to move up for it.
  function prepare() {
    const G = $('#game'),
      { W, H } = V,
      look = to => {
        V.room = { ...to, k: 0 };
        V.resize();
        return { ...to, horizon: V.hz, moon: { ...V.moon }, at: [V.hero.x, V.hero.y] };
      };
    G.classList.add('pulled');
    G.dataset.stage = 2;
    const a = $('#bank').getBoundingClientRect(),
      b = $('#pond').getBoundingClientRect();
    G.dataset.stage = 1;
    F.side = a.left > 40;
    F.size = F.side ? a.width : a.height;
    F.to = look({ width: b.width, height: b.height });
    F.from = look({ width: W, height: H });
    V.room = null;
    Object.assign(F, { soft: V.calm, k: 0, seen: 0, v: 0, was: [], far: Math.hypot(F.to.at[0] - F.from.at[0], F.to.at[1] - F.from.at[1]) }); // seen: how far it was in the last picture
    if (F.soft) return;
    V.cv.style.width = W + 'px';
    V.cv.style.height = H + 'px';
    G.style.setProperty('--shop', F.side ? F.size + 'px' : '0');
    lay();
    TE.ui.stage(2);
  }
  // It has stuck to something. Half of the time is nearly all of the way, so if a fly needs it then, it has just touched it.
  function come(g) {
    const hit = !!g && g.t > g.out * 0.5;
    if (g && !hit) return (F.how = 'wait');
    Object.assign(F, { how: 'stuck', at: 0, hit });
    if (hit) {
      [g.x, g.y] = edge();
      A.sfx('slap');
      V.hit(g.x, g.y, Math.max(40, V.U * 0.06)); // whatever your tongue lands on, it looks the same
      V.hero.sqv += V.calm ? 0 : 5;
    }
    if (!F.soft) return;
    // In Calm nothing slides. It is there at once, and comes up slowly through the evening there was in that place, but without him in the
    // water, because he sits further up now.
    const cv = (F.old = TE.ui.el('canvas', 'before')),
      c = cv.getContext('2d');
    cv.width = V.cv.width;
    cv.height = V.cv.height;
    c.scale(V.dpr, V.dpr);
    V.noHero = true;
    TE.mirror.again();
    V.bg.back(c, V.W, V.H, V.env);
    V.noHero = false;
    document.body.append(cv);
    $('#bank').style.opacity = 0;
    TE.ui.stage(2);
    V.resize();
  }
  function pull(dt) {
    const q = V.hero,
      g = F.tongue && !F.tongue.over ? F.tongue : null, // or else a fly has needed it
      stuck = F.how === 'stuck';
    F.at += dt;
    if (F.at > 5) return there(); // nobody has been looking, so nothing has moved. Others are waiting for this
    if (stuck && (F.at > HOLD || !g)) {
      F.how = 'pull';
      F.at = 0;
      if (g) {
        q.sqv += V.calm ? 0 : 7;
        A.sfx('stretch', { n: 2 });
      }
    }
    if (F.soft) $('#bank').style.opacity = F.k = stuck ? 0 : Math.min(1, F.at / 0.45);
    else {
      // a spring: it comes a little too far, and goes back
      const to = stuck ? (GIVES + Math.sin(F.at * 52) * 3) / F.size : 1,
        w = stuck ? 28 : Math.min(11.5, 3300 / F.far),
        h = 0.004;
      for (let left = Math.min(dt, 0.1); left > 0 && Math.abs(F.k - F.seen) * F.far < MOST; left -= h) {
        F.v += (w * w * (to - F.k) - 1.36 * w * F.v) * h;
        F.k += F.v * h;
      }
      lay();
    }
    if (g) {
      if (!F.free) [g.x, g.y] = [g.tx, g.ty] = edge();
      g.m = V.mouthOf(q);
      g.bend *= 0.86; // taut
      q.aimAt = { x: g.tx, y: g.ty, t: V.t + 0.2 };
      if (!V.calm) q.leanTo = F.side ? -0.15 : 0;
    }
    if (stuck || F.k < 1) return;
    const back = F.soft || F.v < 0 || F.at > 1.5;
    if (back && !F.free) {
      F.free = true; // and he lets go
      if (g) g.hold = g.t - g.out;
      if (F.hit) TE.main.voice(TE.text.SAY.shop, { p: 5, cue: 1, keep: 1 });
    }
    if (back) F.rest = (F.rest || 0) + dt;
    if (F.rest > 0.2) there();
  }
  // Everybody in the pond moves up, the flies as well.
  function lay() {
    const { W, H } = V,
      k = Math.max(0, F.k),
      size = F.size * k,
      mid = (a, b) => a + (b - a) * k;
    $('#game').style[F.side ? 'gridTemplateColumns' : 'gridTemplateRows'] = `minmax(0, 1fr) ${size.toFixed(1)}px`;
    V.room = { width: mid(F.from.width, F.to.width), height: mid(F.from.height, F.to.height), hz: mid(F.from.horizon, F.to.horizon), k, to: F.to };
    V.resize();
    const a = V.W / W,
      b = V.H / H;
    for (const f of V.flies.concat(V.pops)) {
      f.x *= a;
      f.y *= b;
      if (f.wx === undefined) continue;
      f.wx *= a;
      f.wy *= b;
    }
    F.was.unshift([V.t, V.W, V.H]);
  }
  function there() {
    const G = $('#game'),
      g = F.tongue;
    if (F.old) F.old.remove();
    if (!F.free) {
      // It is here before he has let go of it, so he does that now
      if (g && !g.over) (g.onHit = null), (g.hold = Math.max(0, g.t - g.out));
      if (F.hit !== false) TE.main.voice(TE.text.SAY.shop, { p: 5, cue: 1, keep: 1 });
    }
    F = V.room = null;
    G.style.gridTemplateColumns = G.style.gridTemplateRows = V.cv.style.width = V.cv.style.height = $('#bank').style.opacity = '';
    G.style.removeProperty('--shop');
    V.resize(); // which looks how large everything is now, so that nothing is left to slide when that is allowed again
    G.classList.remove('pulled');
  }
  V.stage.shop = fetching;
  V.join('step', bring);
  V.join('front', () => F && (F.seen = F.k));
  addEventListener('resize', () => F && F.to && there()); // somebody has turned their phone round
  V.join('pose', (q, pose) => {
    if (q.hero && F && F.at !== undefined && !F.free && F.tongue && !F.tongue.over) pose.blink = Math.max(pose.blink || 0, 0.5);
  });
  // While everything is moving a tap is meant for a fly that was there when the finger set out, up to a quarter of a second ago.
  function late(x, y) {
    if (!F || !F.was || !TE.game.canLick()) return false;
    for (const [t, w, h] of F.was) {
      if (t < V.t - 0.25) break;
      const f = V.near((x / w) * V.W, (y / h) * V.H, V.reach())[0];
      if (f) return V.snap(f);
    }
    return false;
  }
  V.join('touch', (x, y, r, how) => how === 'tap' && !!F && !V.near(x, y, r).length && late(x, y));
  addEventListener(
    'pointerdown',
    e => {
      if (!F || e.target === V.cv || e.target.closest('button, dialog')) return;
      const z = V.cv.getBoundingClientRect(); // it has just been where the shop is now
      late(e.clientX - z.left, e.clientY - z.top);
    },
    true
  );

  /* ---------- the hour, on the bank ---------- */
  // The light that falls on the pond falls on the shop as well: how much of which colour, in hundredths. At noon it is just the shop.
  const HOURS = [
      ['dawn', '#ffd89a', 12],
      ['dusk', '#f6a878', 20],
      ['night', '#1d5257', 28]
    ],
    air = { k: -1, c: [0, 0, 0], key: '' };
  function hour(first) {
    const l = V.bg.light(),
      c = [0, 0, 0];
    let k = 0;
    for (const [id, col, most] of HOURS) {
      const w = (l[id] || 0) * most;
      k += w;
      hexToRgb(col).forEach((v, i) => (c[i] += v * w));
    }
    const near = first || air.k < 0 ? 1 : 0.3; // after a jump it follows in its own time
    air.k = Math.max(0, air.k) + (k - Math.max(0, air.k)) * near;
    if (k > 0.05) air.c = air.c.map((v, i) => v + (c[i] / k - v) * near);
    const much = Math.round(air.k * 2) / 2,
      tint = `rgb(${air.c.map(Math.round)})`,
      key = much + (much ? tint : '') + l.frame + TE.game.state.pond;
    if (key === air.key) return; // three hours out of four nothing changes
    air.key = key;
    document.querySelector('#bank').dataset.pond = TE.game.state.pond;
    const R = document.documentElement.style;
    R.setProperty('--tint', tint);
    R.setProperty('--k', much + '%');
    R.setProperty('--kd', much / 2 + '%');
    R.setProperty('--ks', Math.min(90, much * 2) + '%');
    R.setProperty('--ksd', much + '%');
    R.setProperty('--frame', l.frame);
  }
  let hourIn = 0;
  V.join('step', dt => {
    if ((hourIn -= dt) > 0) return;
    hour(!air.key);
    hourIn = 0.4;
  });

  TE.page = { lick, hour, fetching };
})(typeof window !== 'undefined' ? window : globalThis);
