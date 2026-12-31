/* Toadal Eclipse: the nest. Where the eggs of the rare ones lie in the pond, and how they are laid, kept warm and hatched.
   Two of them come up out of the water, sit down on either side of it, and everybody else takes an interest in the Moon. Then there is an
   egg. It takes a few minutes, and less if you sit on it. When somebody in there wants to come out it cannot be missed.
     laid(e)    the ceremony. It starts by itself when the rules say that there is an egg, so calling this as well does no harm
     hatch(e)   out it comes (an egg, or its number). False if it cannot be: too early, no room (it says so), or another one is at it
     warm(e)    you sit on it for a moment
     meet(r)    somebody new is introduced, on a card
     spot(i)    the bottom of the middle of each nest, and how large an egg is there: { x, y, z }
   The rules change at one moment only, when it leaves the nest (R.hatchEgg), so whoever walks away before that comes back to a whole egg.
   An event of its own: nested { egg }, when there is something to be seen in the nest. The rules said laid a little earlier. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { oval, line, alpha, seeded, TAU } = TE.draw,
    { LOOKS, drawToad } = TE.toads;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    eOut = t => 1 - Math.pow(1 - t, 3),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2), // goes a little too far, and comes back
    bump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a))),
    pick = a => a[Math.floor(Math.random() * a.length)];
  let g = null,
    S,
    R;
  // Between two lives there is no nest to be seen. While you are saying goodbye, and in the ending, there is one, and nobody touches it.
  const away = () => V.only || V.egg || !V.hero,
    nobody = () => away() || V.leaving || V.noHero || !!(TE.finale && TE.finale.on),
    first = id => TE.main.once(id),
    pan = x => (x / V.W) * 1.4 - 0.7,
    sfx = (name, o) => A.sfx(name, o),
    speed = () => g.derived.x('egg.speed'),
    left = e => e.left / speed(); // in seconds of your life, and not of its own

  /* ---------- where ---------- */
  // To the right of your lily pad, each on a leaf of its own, and a little further back than you, because the axolotls sit in front of that and
  // are not small. The third number is how near they count as. There is always somebody just behind them, and hardly ever anybody in front.
  const PLACES = [
      [0.9, -0.1, 0.8],
      [1.32, -0.14, 0.798],
      [1.02, -0.46, 0.716]
    ],
    // On a phone held upright the large button lies where the second one would, so there they go up, to where the tree frogs live.
    TALL = [PLACES[0], PLACES[2], [1.42, -0.7, 0.34]],
    upright = matchMedia('(max-width: 639px)'), // the same as in style.css
    place = i => (upright.matches ? TALL : PLACES)[i] || PLACES[0];
  const spots = PLACES.map(() => ({ x: 0, y: 0, z: 0 })),
    wide = {}; // some of you take up more room than others
  function spot(i) {
    const h = V.hero,
      p = place(i),
      q = spots[i] || spots[0],
      w = wide[h.id] || (wide[h.id] = clamp(Math.max(...(LOOKS[h.id].torso || [[50]]).map(q => q[0])) / 100 + 0.38, 0.86, 0.95));
    q.x = h.x + h.size * (i ? p[0] : w);
    q.y = h.y + h.size * p[1];
    q.z = Math.max(h.size * 0.48, 40);
    return q;
  }
  // What can be seen of each egg: which nest it is in, and how it is wobbling. By number, and forgotten when the egg is.
  const eggs = new Map();
  let asking = -99; // when one of them last asked for something. They do not all talk at once
  const seat = () => {
    const taken = [...eggs.values()].map(q => q.i);
    let i = 0;
    while (taken.includes(i)) i++;
    return i;
  };
  function newEgg(e, hidden) {
    const q = {
      e,
      i: seat(),
      pop: hidden ? 0 : 1,
      sq: 0,
      sqv: 0,
      lean: 0,
      leanv: 0,
      stir: 0,
      press: 0,
      tap: -9,
      saved: 0,
      savedAt: -9,
      told: -9,
      word: -9,
      asked: 0,
      knock: 1.2,
      knocks: 0,
      ripe: !e.left && !hidden
    };
    eggs.set(e.u, q);
    return q;
  }
  const byNumber = x => {
    const u = x && typeof x === 'object' ? (x.egg || x).u : x;
    return S.eggs.find(e => e.u === u) || null;
  };

  /* ---------- the nest itself ---------- */
  // Grass and moss, gone round a few times. Painted once for each size, the half behind and the half in front.
  const art = TE.lost.keep(new Map());
  let artKey = '';
  function stamp(id, x, y, z, box, fn, lit = 'hero') {
    if (TE.paperNest.place(V.c, id, x, y, z)) return;
    const k = V.dpr + '|' + S.pond;
    if (k !== artKey) {
      artKey = k;
      art.clear();
    }
    const size = Math.ceil(z / 4) * 4,
      key = 'nest' + id + '@' + size,
      [l, t, w, h] = box;
    let cv = art.get(key);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = Math.ceil((w * size * V.dpr) / 100);
      cv.height = Math.ceil((h * size * V.dpr) / 100);
      const c = cv.getContext('2d');
      c.scale((size * V.dpr) / 100, (size * V.dpr) / 100);
      c.translate(-l, -t);
      fn(c);
      art.set(key, cv);
    }
    const s = z / 100;
    V.c.drawImage(TE.light.lit(key, cv, lit, 1, 0, { own: 0.3, plain: 0.2 }), x + l * s, y + t * s, w * s, h * s);
  }
  const INK = '#24381d';
  function wreath(c, front) {
    const r = seeded(front ? 71 : 23),
      a0 = front ? 0 : Math.PI,
      n = front ? 34 : 26,
      ring = () => {
        c.beginPath();
        c.ellipse(0, -4, 62, 15, 0, a0 - 0.12, a0 + Math.PI + 0.12);
      };
    if (!front) {
      // the hollow
      oval(c, 0, -3, 60, 14);
      c.fillStyle = '#4a4a26';
      c.fill();
      oval(c, 0, -1.4, 52, 10);
      c.fillStyle = '#6d6a37';
      c.fill();
    }
    c.lineCap = 'round';
    ring();
    c.lineWidth = 16;
    c.strokeStyle = INK;
    c.stroke();
    ring();
    c.lineWidth = 11;
    c.strokeStyle = '#7c8a3c';
    c.stroke();
    // blades of it, each on its own way round
    for (let i = 0; i < n; i++) {
      const a = a0 + ((i + r() * 0.8) / n) * Math.PI,
        d = (r() - 0.5) * 9,
        len = 0.2 + r() * 0.16,
        out = r() < 0.22 ? 5 + r() * 5 : 0,
        at = (b, k) => [Math.cos(b) * (62 + d * 0.6 + k), -4 + Math.sin(b) * (15 + d * 0.3 + k * 0.3) + d * 0.5 - k * 0.5],
        way = r() < 0.5 ? 1 : -1,
        pts = [at(a, 0), at(a + way * len * 0.5, 1), at(a + way * len, 1 + out)];
      if (out) line(c, pts, 4.4, INK);
      line(c, pts, 2.3, ['#a9b557', '#c9bd6a', '#5f7a35', '#8fa347', '#dccf86'][Math.floor(r() * 5)]);
    }
    if (front)
      for (const [x, y] of [[-49, 2], [41, 5.5]])
        for (const [dx, dy, z] of [[0, 0, 4.4], [5, 1.6, 3.4], [-4.6, 1.4, 3]]) {
          oval(c, x + dx, y + dy, z, z * 0.8);
          c.fillStyle = dx ? '#6fa04c' : '#86b85a';
          c.fill();
        }
  }
  const RIM = [-84, -34, 168, 56],
    PAD = [-108, -46, 216, 92];
  const leafOf = (p, i) =>
    stamp('pad' + i, p.x, p.y + p.z * 0.03, p.z, PAD, c => TE.backdrop.padFor(S.pond)(c, 0, 0, 86, { notch: [0.5, 2.3, -2.4][i] }));
  // Is there anything to see here? An empty one, once there are two who might need it.
  const built = [0, 0, 0]; // how much of each there is so far, 0 to 1
  const wanted = i => !!eggAt(i) || (i < g.derived.nests && (S.life.laid > 0 ? S.eggs.length >= i : !i && S.rares.length > 1));
  function eggAt(i) {
    for (const q of eggs.values()) if (q.i === i) return q;
    return out && out.q.i === i ? out.q : null;
  }

  /* ---------- painting ---------- */
  const look = { x: 0, y: 0 },
    how = { t: 0, z: 'hero', side: 1, dpr: 1, calm: false, squash: 0, lean: 0, stir: 0, ripe: false, look, clear: 0, lid: undefined, k: undefined };
  // Whoever is looking: your finger or the mouse, and if there is neither, you.
  function eyesOf(p) {
    const at = V.ptr.in ? V.ptr : V.hero,
      dx = at.x - p.x,
      dy = (V.ptr.in ? V.ptr.y : V.hero.y - V.hero.size * 0.8) - (p.y - p.z * 0.5),
      m = Math.hypot(dx, dy) || 1,
      k = Math.min(1, m / (V.U * 0.1));
    look.x = (dx / m) * k;
    look.y = (dy / m) * k;
  }
  function paintEgg(c, q, p) {
    const e = q.e,
      k = V.calm ? 1 : past(clamp(q.pop, 0, 1));
    if (q.pop <= 0) return;
    eyesOf(p);
    Object.assign(how, {
      t: V.t,
      dpr: V.dpr,
      calm: V.calm,
      squash: clamp(q.sq, -1, 1),
      lean: clamp(q.lean, -0.4, 0.4),
      stir: q.stir,
      ripe: !e.left,
      clear: 0,
      lid: undefined
    });
    c.save();
    if (V.calm) c.globalAlpha *= clamp(q.pop, 0, 1);
    c.translate(p.x, p.y);
    // somebody is sitting on it: flat, and a good deal wider
    c.scale(k * (1 + 0.24 * q.press), k * (1 - 0.42 * q.press));
    TE.eggs.draw(c, e, 0, 0, p.z, how);
    c.restore();
  }
  // It has a light of its own, a small one by night, and more of it when it is ready.
  let halo = null;
  TE.lost.on(() => (halo = null));
  function glow(c, x, y, r, a) {
    if (a <= 0.01 || TE.paperNest.glow(c, x, y, r, a)) return;
    if (!halo) {
      halo = document.createElement('canvas');
      halo.width = halo.height = 96;
      const k = halo.getContext('2d'),
        f = k.createRadialGradient(48, 48, 0, 48, 48, 48);
      f.addColorStop(0, 'rgba(255,250,214,.85)');
      f.addColorStop(0.4, 'rgba(255,244,190,.34)');
      f.addColorStop(1, 'rgba(255,240,170,0)');
      k.fillStyle = f;
      k.fillRect(0, 0, 96, 96);
    }
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = Math.min(1, a) * V.seen;
    c.drawImage(halo, x - r, y - r, r * 2, r * 2);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
  }
  function paintPlace(c, i) {
    const p = spot(i),
      q = eggAt(i),
      up = built[i];
    c.globalAlpha = V.seen * (V.calm ? up : 1);
    if (up < 1 && !V.calm) {
      c.save();
      c.translate(p.x, p.y);
      c.scale(Math.max(0.02, past(up)), Math.max(0.02, past(up)));
      c.translate(-p.x, -p.y);
      leafOf(p, i);
      stamp('back', p.x, p.y, p.z, RIM, k => wreath(k, false));
      stamp('front', p.x, p.y, p.z, RIM, k => wreath(k, true));
      return c.restore();
    }
    leafOf(p, i);
    stamp('back', p.x, p.y, p.z, RIM, k => wreath(k, false));
    if (q) {
      const ready = !q.e.left && q.pop >= 1;
      glow(
        c,
        p.x,
        p.y - p.z * 0.45,
        p.z * (1.15 + (ready ? 0.12 * Math.sin(V.t * 3) : 0)),
        (0.4 * TE.light.night + (ready ? 0.42 + 0.14 * Math.sin(V.t * 3) : 0)) * clamp(q.pop, 0, 1)
      );
      c.globalAlpha = V.seen;
      if (out && out.q === q) paintOut(c, p);
      else paintEgg(c, q, p);
    }
    c.globalAlpha = V.seen;
    stamp('front', p.x, p.y, p.z, RIM, k => wreath(k, true));
    if (q && q.knockT !== undefined) knocks(c, p, V.t - q.knockT);
    c.globalAlpha = 1;
  }
  // Somebody is knocking, from the inside.
  function knocks(c, p, t) {
    if (t > 0.5 || V.calm || TE.paperNest.knocks(c, p.x, p.y, p.z, t)) return;
    const k = eOut(ramp(t, 0, 0.32)),
      a = 1 - ramp(t, 0.2, 0.5);
    c.beginPath();
    for (const d of [-1, 1])
      for (const b of [-0.5, 0, 0.5]) {
        const r0 = p.z * (0.56 + 0.12 * k),
          r1 = p.z * (0.62 + 0.24 * k),
          x = Math.cos(b) * d,
          y = Math.sin(b);
        c.moveTo(p.x + x * r0, p.y - p.z * 0.48 + y * r0);
        c.lineTo(p.x + x * r1, p.y - p.z * 0.48 + y * r1);
      }
    c.lineCap = 'round';
    for (const [w, col] of [[p.z * 0.085, '13,58,53'], [p.z * 0.045, '255,253,240']]) {
      c.lineWidth = w;
      c.strokeStyle = `rgba(${col},${a})`;
      c.stroke();
    }
  }
  // A few things in among the toads. The lists are used again, because this happens sixty times a second.
  const row = PLACES.map((_, i) => ({ v: 0, draw: c => paintPlace(c, i) })),
    list = [];
  V.join('among', () => {
    list.length = 0;
    if (!g || away()) return list;
    for (let i = 0; i < row.length; i++) {
      if (!wanted(i) || (sit && sit.i === i && sit.over)) continue;
      row[i].v = place(i)[2];
      list.push(row[i]);
    }
    if (show) for (const a of show.actors) if (!a.hero && a.k > 0) list.push(a.item);
    if (gone) list.push(gone.item);
    if (sit) {
      // You are as near as the egg is just now. Your lily pad has stayed where it was, so it is painted first, and you in your turn
      onTop.v = place(sit.i)[2] + 0.001;
      V.hero.paint = later;
      list.push(onTop);
    }
    return list;
  });
  let self = null;
  const later = (c, draw) => void (self = draw),
    onTop = {
      v: 0,
      draw(c) {
        if (!sit || !self) return;
        if (sit.over) paintPlace(c, sit.i);
        self();
        if (V.lampK > 0) TE.light.belly(c, V.hero, V.where(V.hero), V.lampK);
      }
    };

  /* ---------- how long still ---------- */
  const clock = s => {
    s = Math.max(1, Math.ceil(s));
    return s >= 3600 ? TE.span(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const WHOLE = { whole: true }; // it is as small as it is to be already
  function label(c, q) {
    const e = q.e,
      p = spot(q.i),
      on = sit && sit.i === q.i,
      near = V.ptr.in && V.ptr.mouse && !V.ptr.down && Math.hypot(V.ptr.x - p.x, V.ptr.y - (p.y - p.z * 0.45)) < p.z * 0.75,
      since = V.t - q.tap;
    if (q.pop < 1 || (out && out.q === q)) return;
    const a = !e.left ? 1 : near || on || left(e) < 10 ? 1 : 1 - ramp(since, 2.2, 2.7);
    if (a <= 0) return;
    let tall = 0;
    if (on) for (const h of V.hero.hats) tall += TE.toads.HAT_TALL[h] || 24;
    const large = clamp(V.U * 0.036, 15, 26),
      z = V.words ? Math.max(12, large * (e.left ? 0.65 : 0.8)) : large, // what can be pressed stays larger
      y = on ? p.y - p.z * 0.3 - V.hero.size * (1.08 + tall / 100) : p.y - p.z * 1.12 - (q.i % 2 && [...eggs.values()].some(o => o.i === q.i - 1) ? z * 1.25 : 0), // two of them side by side do not say it on top of each other
      full = !e.left && R.full();
    if (
      TE.paperNest.label(c, p, y, z, a * V.seen, {
        say: e.left ? clock(left(e)) : full ? 'No room' : 'Hatch',
        ripe: !e.left,
        full,
        knock: V.t - (q.knockT || -9),
        warm: q.done && V.t - q.done < 3 && V.words < 2,
        saved: `−${+q.saved.toFixed(1)} s`,
        since: V.words < 2 ? V.t - q.savedAt : 99
      })
    )
      return;
    c.globalAlpha = a * V.seen;
    if (!e.left) {
      const beat = V.calm ? 0 : Math.max(0, 1 - (V.t - (q.knockT || -9)) / 0.4);
      V.text(c, p.x, y, full ? 'No room' : 'Hatch', z * 1.16 * (1 + 0.12 * beat), full ? '#fff6d6' : '#ffe27a', undefined, 0, WHOLE);
    } else {
      const top = Math.max(z * 2, y),
        t = V.t - q.savedAt;
      V.text(c, p.x, top, clock(left(e)), z, '#fff6d6', undefined, 0, WHOLE);
      if (V.words < 2 && q.done && V.t - q.done < 3) V.text(c, p.x, top - z * 1.05, 'as warm as it gets', z * 0.78, '#d6f7c0', 0.24, 700, WHOLE);
      else if (V.words < 2 && t < 1.4) {
        // and this is what your sitting on it has been good for
        c.globalAlpha = a * (1 - ramp(t, 1.05, 1.4));
        V.text(
          c,
          p.x,
          top - z * (1.05 + 0.25 * ramp(t, 0.9, 1.4)),
          `−${+q.saved.toFixed(1)} s`,
          z * 0.92 * (V.calm ? 1 : 1 + 0.3 * Math.max(0, 1 - t / 0.14)),
          '#d6f7c0',
          undefined,
          0,
          WHOLE
        );
      }
    }
    c.globalAlpha = 1;
  }
  V.join('front', c => {
    if (!g || nobody()) return;
    for (const q of eggs.values()) if (q.i < PLACES.length) label(c, q);
    if (show) motes(c);
  });

  /* ---------- sitting on it ---------- */
  let sit = null, // { i, t, how: 'go' | 'on' | 'off', x0, h0, till, over: is the egg under you? }
    held = null; // the finger that is still on it
  const GO = 0.26;
  // How far up your feet are when you are on top of it.
  const lift = (p, q) => V.hero.y - p.y + p.z * (0.86 * (1 - 0.42 * q.press) - 0.13);
  function sitOn(q) {
    if (V.calm || V.whip) q.sqv += 4;
    if (sit && sit.i === q.i && sit.how !== 'off') {
      sit.till = V.t + 1.1;
      if (sit.how === 'on') {
        V.hero.sqv += 4;
        q.sqv += 5;
      }
      return;
    }
    if (V.whip || V.hero.dropY) return; // your tongue is out, and it is attached to you
    sit = { i: q.i, q, t: 0, how: 'go', x0: V.hero.dx || 0, h0: V.hero.hop || 0, till: V.t + 1.35, over: false };
    V.hero.sqv -= 5;
  }
  function stepSit(dt) {
    const h = V.hero,
      q = sit.q,
      p = spot(sit.i),
      to = p.x - h.x;
    sit.t += dt;
    if (sit.how === 'go') {
      const k = clamp(sit.t / GO, 0, 1);
      h.dx = lerp(sit.x0, to, soft(k));
      h.hop = lerp(sit.h0, lift(p, q), k) + Math.sin(k * Math.PI) * h.size * (V.calm ? 0.06 : 0.3);
      sit.over = k > 0.62;
      if (k >= 1) {
        sit.how = 'on';
        h.sqv += 7;
        q.sqv += 6;
        sfx('sitegg', { pan: pan(p.x) });
        V.ripple(p.x, p.y, p.z * 0.9);
      }
    } else if (sit.how === 'on') {
      q.press += (1 - q.press) * (1 - Math.exp(-dt * 16));
      h.dx = to;
      h.hop = lift(p, q) - clamp(q.sq, -1, 1) * p.z * 0.1;
      if (V.t > sit.till || !S.eggs.includes(q.e) || !q.e.left) {
        // up again. It is not good for it to be spoiled
        sit.how = 'off';
        sit.t = 0;
        sit.h0 = h.hop;
        q.sqv -= 9;
        q.stir = 1;
      }
    }
    if (sit.how === 'off') {
      const k = clamp(sit.t / GO, 0, 1);
      h.dx = lerp(to, 0, soft(k));
      h.hop = lerp(sit.h0, 0, k) + Math.sin(k * Math.PI) * h.size * (V.calm ? 0.05 : 0.22);
      sit.over = k < 0.3;
      if (k >= 1) {
        stand();
        h.sqv += 6;
        return;
      }
    }
    h.hopv = 0;
  }
  // If anything larger happens, you were never away.
  function stand() {
    if (!sit) return;
    sit = null;
    if (!V.hero) return;
    if (V.hero.paint === later) V.hero.paint = null;
    V.hero.dx = V.hero.hop = V.hero.hopv = 0;
  }

  // What it has to say for itself, at each age.
  const SAYS = [['.'], [','], ['blub'], ['two legs'], ['four legs'], ['is it time', 'nearly', 'it is dark']],
    age = e => {
      const k = 1 - e.left / e.secs,
        T = TE.eggs.STAGE;
      return k < T.split ? 0 : k < T.comma ? 1 : k < T.hind ? 2 : k < T.fore ? 3 : k < T.sit ? 4 : 5;
    };
  function warm(x) {
    const e = g && !nobody() && byNumber(x),
      q = e && eggs.get(e.u);
    if (!q || q.pop < 1 || !e.left || out) return false;
    const ok = R.warm(e.u),
      p = spot(q.i),
      n = age(e);
    first('sat');
    S.quiet = 0;
    q.tap = V.t;
    q.stir = 1;
    q.leanv += (Math.random() < 0.5 ? -1 : 1) * (V.calm ? 0.4 : 1.6);
    sitOn(q);
    if (ok) {
      q.saved = (V.t - q.savedAt < 1.6 ? q.saved : 0) + 3 / speed();
      q.savedAt = V.t;
      sfx('warmegg', { k: e.warm / (e.secs / 3), pan: pan(p.x) });
    } else {
      if (!q.done) sfx('warmenough');
      else sfx('tick');
      if (!q.done || V.t - q.done > 3) q.done = V.t;
    }
    // it has felt that
    V.after(0.3, () => {
      if (!S.eggs.includes(e) || !e.left) return;
      sfx('eggsays', { s: e.s, n, pan: pan(p.x) });
      if (q.told === n && (V.t - q.word < 7 || Math.random() < 0.6)) return;
      q.told = n;
      q.word = V.t;
      V.say(voiceOf(q), pick(SAYS[n]), '', 1.2);
    });
    return ok;
  }
  // For a bubble with words in it: something that has a place and a size.
  const voiceOf = q => {
    const p = spot(q.i);
    return { x: p.x, y: p.y, size: p.z * 0.98, dropY: 0, hop: 0 };
  };

  /* ---------- a finger ---------- */
  // The flies always come first. at: is there an egg under this finger? For whatever stands in front of it, and would keep the tap to itself.
  const at = (x, y) => !!(g && !nobody() && (under(x, y) || {}).q);
  function under(x, y) {
    let best = null,
      bd = 1e9;
    for (let i = 0; i < PLACES.length; i++) {
      if (!wanted(i)) continue;
      const p = spot(i),
        q = eggAt(i),
        d = Math.hypot(x - p.x, y - (p.y - p.z * (q ? 0.42 : 0.1))),
        r = q ? Math.max(24, p.z * 0.64) : Math.max(20, p.z * 0.5);
      if (d < r && d < bd) {
        bd = d;
        best = { i, q };
      }
    }
    return best;
  }
  V.join('touch', (x, y, r, what) => {
    if (what !== 'tap' || !g || V.tapT !== V.t || nobody() || (TE.game.canLick() && V.near(x, y, r).length)) return false;
    const two = show && show.actors.find(a => !a.hero && a.k > 0 && Math.abs(x - a.x) < a.size * 0.5 && y < a.y - a.hop && y > a.y - a.hop - a.size),
      n = !two && under(x, y);
    if (two) return mind(two);
    if (!n) return false;
    V.grab = { q: V.hero, x, y }; // so that a held finger does not go sweeping as well
    if (out || (show && show.q === n.q)) return true; // it is busy
    if (!n.q) empty(n.i);
    else if (n.q.pop < 1) return true;
    else if (n.q.e.left) {
      held = { u: n.q.e.u, t: 0.45, x, y };
      warm(n.q.e);
    } else if (!hatch(n.q.e) && R.full()) TE.ui.show('rares'); // that is where something can be done about it
    return true;
  });
  // One of the two of them has been touched, and would rather not have been.
  function mind(a) {
    if (!V.calm) a.sqv = -6;
    if (show.t > T.down + 0.1 && show.t < T.say - 0.5) V.say(a, pick(['do you mind', 'not now', 'we are busy']), a.name, 0.9);
    sfx('ribbit', { id: a.r.k, v: 0.7, pan: pan(a.x) });
    return true;
  }
  // Nobody in it. The page with the rare ones on it knows what can be done about that.
  function empty(i) {
    const p = spot(i),
      P = TE.rarepage;
    sfx('plop', { size: 0.5, pan: pan(p.x) });
    V.ripple(p.x, p.y, p.z);
    TE.ui.show('rares');
    if (P && P.breed && S.rares.length > 1 && S.eggs.length < g.derived.nests) P.breed();
  }
  // E is for egg.
  addEventListener('keydown', ev => {
    if (!g || ev.key.toLowerCase() !== 'e' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.target.matches('input,textarea,select') || document.querySelector('dialog') || nobody()) return;
    const a = [...eggs.values()].filter(q => q.pop >= 1),
      q = a.find(q => !q.e.left) || a.sort((p, q) => p.e.left - q.e.left)[0];
    if (!q) return void (wanted(0) && !show && empty(0));
    q.e.left ? warm(q.e) : hatch(q.e);
  });
  // Somebody has been put on it. It is warm in there for a moment, and then they would like to go home.
  V.join('drop', (q, x, y) => {
    const n = g && !nobody() && under(x, y + q.size * 0.3);
    if (!n || !n.q || n.q.pop < 1 || !n.q.e.left || out) return false;
    R.warm(n.q.e.u);
    n.q.tap = V.t;
    n.q.stir = 1;
    n.q.sqv += 8;
    sfx('sitegg', { pan: pan(x) });
    V.say(q, pick(['it is damp', 'it moved', 'is this mine', 'I felt a leg']), q.name, 1.5);
    return false;
  });

  /* ---------- everybody has a look ---------- */
  // Unless somebody more important is about.
  let gaze = null;
  function eyesOn(x, y) {
    if (V.lookAt && V.lookAt !== gaze) return;
    if (x === undefined) gaze = V.lookAt = null;
    else gaze = V.lookAt = { x, y };
  }

  /* ---------- how it is laid ---------- */
  const T = {
    down: 0.62, // both of them are here
    see: 0.95, // and have seen each other
    one: 1.15, // one of them says something
    two: 1.62, // so does the other
    both: 2.15, // they both say it
    give: 2.3, // and each of them gives it something
    egg: 3.25, // there
    look: 3.4,
    say: 3.75,
    answer: 5.0,
    off: 6.3,
    end: 7
  };
  // The first line is said the first time ever, because somebody has to say it.
  const LINES = [
    ['somebody should sit on it', 'it is not going to be me'],
    ['I thought there would be thousands', 'this is a good one'],
    ['it has your eyes', 'it is a dot'],
    ['it is very round', 'it gets that from you'],
    ['now what', 'now we have a lie down'],
    ['I am not sure what I did', 'nobody ever is'],
    ['is it meant to do that', 'I think so'],
    ['what shall we call it', 'let us see who it is first']
  ];
  let show = null, // the ceremony that is going on
    gone = null; // somebody on their way out
  const waiting = [];
  function laid(x, a, b) {
    const e = g && byNumber(x);
    if (!e || eggs.has(e.u)) return; // it is there already
    const q = newEgg(e, true);
    a = a || S.rares.find(r => r.l === e.a.l);
    b = b || S.rares.find(r => r.l === e.b.l);
    if (nobody() || TE.lives.fast || !a || !b || q.i >= PLACES.length) {
      q.pop = 1;
      return void g.emit('nested', { egg: e });
    }
    if (show) return void waiting.push([q, a, b]);
    begin(q, a, b);
  }
  function begin(q, a, b) {
    const times = S.life.laid || 1,
      swap = S.me === b.u; // if you are one of the two, you are the one on the left
    show = {
      q,
      t: 0,
      was: 0,
      rate: times < 3 ? 1 : 1.45,
      talk: times < 3 || Math.random() < 0.6,
      lines: times < 2 ? LINES[0] : pick(LINES.slice(1)),
      actors: [actor(swap ? b : a, -1), actor(swap ? a : b, 1)],
      give: null
    };
    // what each of them has given it
    const [p, r] = q.e.c.e || [],
      [l, m] = show.actors.map(n => n.r);
    show.give = l.e.includes(p) && m.e.includes(r) ? [p, r] : [r, p];
  }
  // How large one of them is, sitting next to you. A goliath frog has to breathe in.
  const grown = r => V.hero.size * clamp(0.46 * Math.pow(LOOKS[r.k].scale || 1, 0.34), 0.38, 0.58);
  // One of the two. d: which side of the nest is theirs.
  function actor(r, d) {
    const mine = S.me === r.u,
      home = V.toads.find(q => q.rare && q.rare.u === r.u && !q.away && !q.up && !q.on && !q.home && !q.dropY),
      a = {
        r,
        d,
        id: TE.variants.look(r),
        hero: mine,
        name: r.m,
        size: grown(r),
        x: 0,
        y: 0,
        k: 0,
        dropY: 0,
        hop: 0,
        sq: 0,
        sqv: 0,
        puff: 0,
        puffT: 0,
        home,
        seed: Math.random() * 9
      };
    a.item = { v: 0, draw: c => paintActor(c, a) };
    if (home) home.away = { x: home.x, y: home.y, size: 0.01, v: home.v }; // it has got up, and its lily pad is empty
    return a;
  }
  // Where they sit, and where they come from: under the water on their own side, or from wherever they live.
  function seatOf(a) {
    const p = spot(show ? show.q.i : 0),
      h = V.hero;
    return { x: p.x + a.d * h.size * (a.d < 0 ? 0.36 : 0.27), y: p.y - h.size * 0.07 };
  }
  function doorOf(a) {
    const p = spot(show ? show.q.i : 0),
      h = V.hero;
    return a.home ? { x: a.home.x, y: a.home.y } : { x: p.x + a.d * h.size * (a.d < 0 ? 0.5 : 0.82), y: p.y + h.size * (a.d < 0 ? 0.42 : 0.22) };
  }
  const arcTo = (a, p, q, k, high) => {
    a.x = lerp(p.x, q.x, k);
    a.y = lerp(p.y, q.y, k);
    a.hop = Math.sin(k * Math.PI) * high;
  };
  function stepShow(dt) {
    const s = show,
      q = s.q,
      p = spot(q.i),
      h = V.hero,
      quick = V.calm ? 1.5 : s.rate;
    if (!s.t && document.querySelector('dialog')) return; // when you are looking
    s.was = s.t;
    s.t += dt * quick;
    const t = s.t,
      now = at => s.was < at && t >= at,
      top = p.y - p.z * 0.5;
    if (!S.eggs.includes(q.e)) return over();
    s.actors.forEach((a, i) => {
      const late = i * 0.13,
        seat = seatOf(a),
        door = doorOf(a),
        k = ramp(t, late, T.down + late),
        o = ramp(t, T.off + late, T.end + late);
      if (a.hero) {
        a.x = h.x;
        a.y = h.y;
        return;
      }
      if (V.calm) {
        Object.assign(a, seat);
        a.k = ramp(t, 0.1, 0.8) * (1 - ramp(t, T.off, T.end));
      } else if (o > 0) {
        arcTo(a, seat, door, soft(o), h.size * 0.42);
        a.k = o >= 1 ? 0 : 1;
      } else {
        arcTo(a, door, seat, k, h.size * 0.5);
        a.k = k > 0 ? 1 : 0;
      }
      // behind the nest, but in front of whoever lives there
      a.item.v = place(q.i)[2] - 0.002 + i * 0.0005 + (!V.calm && (o > 0.3 || k < 0.6) ? 0.1 : 0);
      a.puff += ((a.puffT > V.t ? 1 : 0) - a.puff) * Math.min(1, dt * (a.puffT > V.t ? 22 : 9));
      for (let n = 0; n < 3; n++) {
        a.sqv += ((-a.sq * 260 - a.sqv * 15) * dt) / 3;
        a.sq = clamp(a.sq + (a.sqv * dt) / 3, -1.2, 1.2);
      }
      if (V.calm) return;
      if (now(late + 0.02) || now(T.off + 0.62 + late)) a.home ? 0 : wet(door.x, door.y, a.size);
      if (now(T.down + late)) {
        a.sqv = 8;
        V.ripple(seat.x, seat.y, a.size);
        sfx('plop', { size: 0.8 + i * 0.25, pan: pan(a.x) });
      }
      if (now(T.off + late)) a.sqv = -6;
    });
    const [a, b] = s.actors,
      say = (n, deg) => {
        n.puffT = V.t + 0.3;
        n.sqv += 3;
        if (n.hero) {
          h.puffTo = 0.8;
          h.puffT = 0.3;
        }
        sfx('ribbit', { id: n.r.k, deg, v: 0.8, pan: pan(n.x) });
      };
    // you make room, and then you do not know where to look
    if (!a.hero && !b.hero && !sit && !nobody()) {
      const k = soft(ramp(t, 0.05, 0.5)) * (1 - soft(ramp(t, T.off + 0.5, T.end)));
      h.dx = -h.size * (q.i ? 0.16 : 0.36) * k * (V.calm ? 0.8 : 1);
    }
    if (nobody()) return void (t > T.end + 0.2 && over()); // no speeches now
    if (now(0.05)) eyesOn(p.x, top);
    if (now(T.one)) say(a, 2);
    if (now(T.two)) say(b, 4);
    if (now(T.see)) eyesOn(V.moon.gone ? V.W * 0.2 : V.moon.x * V.W, V.moon.y * V.H); // everybody has noticed the Moon. It is very fine tonight
    if (now(T.both)) {
      say(a, 5);
      V.after(0.03, () => show === s && say(b, 7));
    }
    if (now(T.give)) sfx('give', { a: s.give[0], b: s.give[1] });
    if (now(T.egg)) {
      q.pop = V.calm ? 0.01 : 0.02;
      g.emit('nested', { egg: q.e }); // for whoever has something to say about it: this is when it can be seen
      sfx('anegg', { s: q.e.s, pan: pan(p.x) });
      V.ripple(p.x, p.y, p.z * 1.2);
      const P = TE.eggs.plan(q.e);
      V.burst(p.x, p.y - p.z * 0.3, 10, [P.lit, P.one, '#e8fbf2'], 0.8, 1.2);
      for (const n of s.actors) n.sqv += 6;
    }
    if (now(T.look)) eyesOn(p.x, top);
    if (s.talk && now(T.say)) V.say(b.hero ? h : b, s.lines[0], b.name, (T.answer - T.say) / quick - 0.12);
    if (s.talk && now(T.answer)) V.say(a.hero ? h : a, s.lines[1], a.name, 1.25 / quick);
    if (!s.talk && t > T.say + 0.3 && t < T.off) s.t = T.off;
    if (now(T.off - 0.05)) eyesOn();
    if (t > T.end + 0.2) over();
  }
  // Drops, wherever there is water. On ice there is only a noise.
  function wet(x, y, z) {
    V.splash(x, y, z * 0.9);
    sfx('plop', { size: 0.7, v: 0.7, pan: pan(x) });
  }
  function over() {
    const s = show;
    if (!s) return;
    show = null;
    s.q.pop = Math.max(s.q.pop, 0.02);
    s.q.tap = V.t; // and this is how long it is going to be
    for (const a of s.actors)
      if (a.home) {
        a.home.away = null;
        a.home.sqv = 7;
      }
    eyesOn();
    const n = !nobody() && waiting.shift();
    if (n) begin(...n);
  }
  function poseOf(a, t, P) {
    const shy = soft(ramp(t, T.see - 0.1, T.see + 0.12)) * (1 - soft(ramp(t, T.egg - 0.1, T.egg + 0.05))), // it is easier if you do not look
      close = soft(ramp(t, T.two + 0.3, T.both + 0.1)) * (1 - soft(ramp(t, T.egg + 0.05, T.egg + 0.35))),
      down =
        ramp(t, T.look, T.look + 0.1) * (1 - ramp(t, T.say, T.say + 0.1)) + ramp(t, T.answer + 0.9, T.answer + 1) * (1 - ramp(t, T.off, T.off + 0.1)),
      other = ramp(t, T.say, T.say + 0.12) * (1 - ramp(t, T.answer + 0.9, T.answer + 1));
    P.lean = (P.lean || 0) - a.d * 0.2 * close;
    P.look = { x: -a.d * (0.9 * Math.max(other, 1 - ramp(t, 0.5, T.see) * (1 - shy * 0.7)) + 0.5 * down), y: 0.15 + 0.75 * down - 0.3 * other };
    P.blink = Math.max(P.blink || 0, ramp(t, T.both, T.both + 0.12) * (1 - ramp(t, T.egg, T.egg + 0.08)));
    P.awake = t > T.egg && t < T.say; // oh
    return P;
  }
  function paintActor(c, a) {
    const t = show ? show.t : 9,
      air = a.hop > a.size * 0.1,
      P = poseOf(a, t, {
        squash: clamp(a.sq + Math.sin(V.t * 1.9 + a.seed) * 0.05, -1, 1) - (air ? 0.45 : 0),
        puff: a.puff,
        t: V.t,
        blink: Math.sin(V.t * 1.3 + a.seed) > 0.985 ? 1 : 0,
        dangle: air ? 1 : 0
      });
    c.globalAlpha = V.calm ? a.k : 1;
    drawToad(c, a.id, a.x, a.y - a.hop, a.size, P, V.dpr, 'hero', 1);
    c.globalAlpha = 1;
  }
  V.join('pose', (q, P) => {
    if (!q.hero) return;
    const a = show && show.actors.find(n => n.hero);
    if (a) poseOf(a, show.t, P);
    else if (sit && sit.how === 'on') {
      // somebody has to
      P.squash = clamp(P.squash + 0.16, -1, 1);
      if (!(q.busy > 0)) {
        P.blink = Math.max(P.blink, 0.3);
        if (V.t < sit.till - 0.2 || held) P.look = { x: Math.sin(V.t * 0.7) * 0.3, y: 0.1 };
      }
    }
  });
  // What each of them has in its blood goes into it: two drops, once round each other, and in.
  function motes(c) {
    const s = show,
      k = ramp(s.t, T.give, T.egg);
    if (k <= 0 || k >= 1) return;
    const p = spot(s.q.i),
      top = p.y - p.z * 1.75;
    s.actors.forEach((a, i) => {
      const id = s.give[i];
      if (!id) return;
      const col = X.ELEMENT[id].col,
        x0 = a.hero ? a.x + V.hero.size * 0.2 : a.x,
        y0 = a.y - (a.hero ? V.hero.size : a.size) * 0.85,
        at = u => {
          const up = eOut(ramp(u, 0, 0.42)),
            turn = ramp(u, 0.3, 0.86),
            in_ = ramp(u, 0.76, 1),
            b = i * Math.PI + turn * TAU * (V.calm ? 0.25 : 1),
            r = p.z * 0.34 * (1 - soft(ramp(u, 0.6, 0.9)));
          return [lerp(x0, p.x + Math.cos(b) * r * a.d * -1, up), lerp(y0, top + Math.sin(b) * r * 0.5, up) + in_ * in_ * p.z * 1.45];
        };
      if (TE.paperNest.mote(c, at, k, p.z * 0.095, id)) return;
      for (let n = 4; n >= 0; n--) {
        const u = k - n * 0.03;
        if (u <= 0) continue;
        const [x, y] = at(u),
          z = p.z * 0.095 * (1 - n * 0.16);
        if (!n) {
          oval(c, x, y, z * 1.32, z * 1.32);
          c.fillStyle = '#0d3a35';
          c.fill();
        }
        oval(c, x, y, z, z);
        c.fillStyle = n ? alpha(col, 0.5 - n * 0.1) : col;
        c.fill();
        if (n) continue;
        oval(c, x + z * 0.3, y - z * 0.35, z * 0.32, z * 0.24);
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.fill();
      }
    });
  }

  /* ---------- how it hatches ---------- */
  const H = {
    hush: 0.32, // it stops wobbling. Everybody has seen that
    clear: 0.95, // the colour has gone out of the jelly
    one: 1.12, // a foot
    two: 1.46, // the other foot
    pop: 1.84, // both feet
    sit: 2.1,
    shake: 2.36,
    dry: 2.96,
    eye: 3.12, // one eye
    eyes: 3.42, // two
    peep: 3.62,
    leap: 4.12
  };
  let out = null; // { q, t, was, rate, at, size, from }
  function hatch(x) {
    const e = g && byNumber(x),
      q = e && (eggs.get(e.u) || newEgg(e));
    if (!e || e.left > 0 || out || nobody()) return false;
    if (R.full()) {
      q.tap = V.t;
      if (!V.calm) q.leanv += 3;
      sfx('no');
      TE.main.voice('There is no room for another rare. Somebody has to go first.', { p: 5, cue: 1, need: 1 });
      return false;
    }
    if (show && show.q === q) over();
    S.quiet = 0;
    held = null;
    q.pop = 1;
    out = { q, t: 0, was: 0, rate: S.life.hatched > 1 ? 1.35 : 1, drops: seeded(e.s) };
    if (sit) sit.till = 0;
    if (V.calm) out.rate = 2.4;
    return true;
  }
  function stepOut(dt) {
    const o = out,
      q = o.q,
      e = q.e,
      p = spot(q.i);
    if (!S.eggs.includes(e)) {
      out = null;
      return eyesOn();
    }
    if (document.querySelector('dialog')) return; // somebody is reading something
    o.was = o.t;
    o.t += dt * o.rate;
    const t = o.t,
      now = at => o.was < at && t >= at,
      P = TE.eggs.plan(e),
      mid = p.y - p.z * 0.45;
    // it is on its way to a card, and is cut from the large sheet there. So that is fetched while it is still in its egg
    TE.paperToads.expect(P.child, sizeOn({ id: P.child }) * Math.min(3, root.devicePixelRatio || 1));
    if (now(0.02)) {
      eyesOn(p.x, mid);
      sfx('clearing');
      A.duck(0.25, 3.4 / o.rate, 0.3, 0.9);
    }
    if (V.calm) {
      if (t >= H.leap) leap();
      return;
    }
    const kick = (d, n) => {
      q.leanv += d * 4.6;
      q.sqv += n ? 7 : 5;
      sfx('kickegg', { n, pan: pan(p.x) });
      V.ripple(p.x, p.y, p.z * (0.8 + n * 0.3));
    };
    if (now(H.one)) kick(-1, 0);
    if (now(H.two)) kick(1, 1);
    if (now(H.pop)) {
      sfx('outegg', { pan: pan(p.x) });
      V.stop = 0.05;
      for (let i = 0; i < 18; i++)
        V.burst(p.x + Math.cos(i * 0.35) * p.z * 0.46, mid + Math.sin(i * 0.35) * p.z * 0.44, 1, [P.lit, P.one, P.pale, '#ffffff'], 1, 1.5);
      V.ripple(p.x, p.y, p.z * 1.5);
      V.stir(0.4, p.y);
      q.sqv = 11;
      q.lean = q.leanv = 0;
    }
    if (now(H.shake)) sfx('shakeoff', { pan: pan(p.x) });
    if (t > H.shake && t < H.dry - 0.15 && Math.floor(t * 26) !== Math.floor(o.was * 26))
      V.burst(p.x + (o.drops() - 0.5) * p.z * 0.6, mid - p.z * o.drops() * 0.3, 2, [P.lit, '#e8fbf2'], 0.9, 0.9);
    if (now(H.eye)) sfx('blink');
    if (now(H.eyes)) {
      sfx('blink');
      if (!sit) V.hero.happy = 0.35; // and you blink as well
    }
    if (now(H.peep)) {
      q.sqv += 7;
      sfx('firstword', { id: e.c.k, pan: pan(p.x) });
      V.say((o.voice = voiceOf(q)), pick(['oh', 'hello', 'is this it', 'big', 'you are green']), '', 0.9);
    }
    if (t >= H.leap) leap();
  }
  // In the nest, instead of the egg.
  function paintOut(c, p) {
    const o = out,
      q = o.q,
      e = q.e,
      t = o.t,
      P = TE.eggs.plan(e),
      m = TE.eggs.room(P.child);
    glow(c, p.x, p.y - p.z * 0.5, p.z * (1.3 + 0.5 * ramp(t, 0, H.pop)), 0.62 * ramp(t, 0, H.clear) * (1 - 0.5 * ramp(t, H.pop, H.leap)));
    c.globalAlpha = V.seen;
    if (t < H.pop || V.calm) {
      const still = ramp(t, 0, 0.2);
      Object.assign(how, {
        t: V.t,
        dpr: V.dpr,
        calm: V.calm,
        squash: clamp(q.sq, -1, 1),
        lean: clamp(q.lean, -0.45, 0.45),
        stir: 0.2 + 0.8 * (1 - still),
        ripe: true,
        clear: soft(ramp(t, H.hush, H.clear)),
        lid: ramp(t, H.hush - 0.1, H.hush + 0.06)
      });
      TE.eggs.draw(c, e, p.x, p.y, p.z, how);
      return;
    }
    TE.eggs.bed(c, e, p.x, p.y, p.z, false, how);
    const k = ramp(t, H.pop, H.sit),
      z = lerp(0.62, 1.02, past(k)) * p.z * clamp(105 / m.h, 0.6, 1.4),
      shake = t > H.shake && t < H.dry ? Math.sin((t - H.shake) * 44) * 0.3 * (1 - ramp(t, H.dry - 0.25, H.dry)) : 0,
      lid = d => (t < H.eye ? 1 : d < 0 && t < H.eyes ? 1 : 1 - ramp(t, d < 0 ? H.eyes : H.eye, (d < 0 ? H.eyes : H.eye) + 0.1)),
      crouch = soft(ramp(t, H.leap - 0.22, H.leap));
    eyesOf(p);
    drawToad(
      c,
      P.child,
      p.x - m.x * z * 0.01,
      p.y - p.z * 0.03 - Math.sin(k * Math.PI) * p.z * 0.3,
      z,
      {
        wink: [lid(-1), lid(1)],
        look: t < H.peep ? { x: Math.sin(t * 5) * 0.4, y: -0.2 } : look,
        squash: clamp(q.sq + crouch * 0.8 + Math.sin(V.t * 2.4) * 0.05, -1, 1),
        lean: shake,
        puff: bump(t, H.peep, H.peep + 0.3),
        t: V.t,
        awake: t > H.eyes
      },
      V.dpr,
      'hero',
      1
    );
    TE.eggs.bed(c, e, p.x, p.y, p.z, true, how);
    // what is left of the jelly, still on its way out
    const r = ramp(t, H.pop, H.pop + 0.3);
    if (!TE.paperNest.rags(c, p, e, t - H.pop) && r < 1) {
      oval(c, p.x, p.y - p.z * 0.42, p.z * (0.46 + 0.5 * eOut(r)), p.z * (0.44 + 0.34 * eOut(r)));
      c.lineWidth = p.z * 0.1 * (1 - r);
      c.strokeStyle = alpha(P.lit, 0.95 * (1 - r));
      c.stroke();
    }
    o.head = [p.x, p.y - p.z * 0.03, z];
  }
  // Out of the nest, and into your life. This is where the rules hear about it.
  function leap() {
    const q = out.q,
      p = spot(q.i),
      at = out.head || [p.x, p.y, p.z * 0.8],
      said = out.voice,
      r = R.hatchEgg(q.e.u);
    V.says = V.says.filter(s => s.q !== said); // nobody is there any more to have said it
    out = null;
    eggs.delete(q.e.u);
    eyesOn();
    if (!r) return;
    const b = V.cv.getBoundingClientRect();
    meet(r, { x: b.left + at[0], y: b.top + at[1], size: at[2], i: q.i });
  }

  /* ---------- somebody new ---------- */
  const esc = t => TE.ui.esc(t),
    low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
    an = t => (/^[aeiou]/i.test(t) ? 'An ' : 'A ') + t,
    and = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  let card = null;
  // from: where it is just now, on the page: { x, y, size, i }. It comes to you from there, and is grown up when it lands.
  function meet(r, from) {
    if (card) card.d.close();
    const D = g.derived,
      t = X.TIERS[r.t],
      kind = id => low(X.TOAD[id].name),
      all = TE.rares.words(r.l),
      plain = all.filter(w => !/^a little /.test(w)),
      looks = (plain.length ? plain : all).slice(0, 4), // what can be seen from across the pond, if there is anything
      [p, m] = r.e,
      act = m ? { name: X.BLENDS[p][m], does: X.VERBS[p].does + ' ' + X.MODS[m].does } : { name: X.ELEMENT[p].name, does: X.ELEMENT[p].does },
      better = (R.leads(r) - 1) * D.x('lead.power'),
      same = R.led().find(q => q.k === r.k),
      room = R.led().length < D.leadSlots,
      can = r.u !== S.me && !S.lead.includes(r.u);
    const knacks = Object.entries(r.n).filter(([k]) => X.KNACK[k]),
      many = id => esc(low(X.TOAD[id].many)),
      parts = [
        '<div class="up"><canvas aria-hidden="true"></canvas></div><div class="in">',
        `<p class="tier" style="--t:${t.col}">${t.name}</p>`,
        `<h2 id="bornName" tabindex="-1">${esc(r.m)}</h2>`,
        `<p class="sight">${esc(an(kind(r.k)))}${r.w ? ', half ' + esc(kind(r.w)) : ''}.`,
        looks.length ? ` ${esc(looks[0][0].toUpperCase() + and(looks).slice(1))}.</p>` : '</p>',
        r.p && r.p.length ? `<p class="soft of">Out of ${esc(and(r.p))}.</p>` : '',
        // the picture is painted by pictures(), or by the page with the rares on it, which goes by data-act and data-drop
        `<div class="can"><canvas ${m ? `data-act="${p}+${m}"` : `data-drop="${p}"`} data-z="46" aria-hidden="true"></canvas>`,
        `<p><b>${esc(act.name)}</b> ${esc(act.does)}</p></div>`,
        `<ul class="also">${knacks.map(([k, l]) => `<li><b>${esc(X.KNACK[k].name)}.</b> ${esc(X.KNACK[k].does(l))}</li>`).join('')}</ul>`,
        can ? `<p class="soft then">In charge, it makes all ${many(r.k)} ${Math.round(better * 100)}% better` : '',
        can ? (r.w ? `, and ${many(r.w)} half as much.</p>` : '.</p>') : '',
        '<div class="ask"><button class="quiet" data-keep>Keep</button>',
        can ? `<button class="leafy" data-lead>Put in charge${same ? ' instead of ' + esc(same.m) : ''}</button>` : '',
        '</div></div>'
      ],
      d = TE.ui.dialog(parts.join(''), 'born t' + r.t);
    d.setAttribute('aria-labelledby', 'bornName');
    d.querySelector('#bornName').focus({ preventScroll: true });
    const me = (card = {
      d,
      r,
      cv: d.querySelector('.up canvas'),
      t: 0,
      sq: 0,
      sqv: 0,
      puff: 0,
      look: { x: 0, y: 0 },
      to: null,
      drops: [],
      from,
      id: TE.variants.look(r),
      landed: V.calm || !from,
      at: performance.now(),
      blink: 0
    });
    pictures(d, r);
    // Whoever was tapping flies a moment ago does not mean any of these buttons.
    let deaf = true;
    setTimeout(() => (deaf = false), me.landed ? 700 : LEAP + 450);
    for (const k of ['click', 'pointerdown', 'keydown'])
      d.addEventListener(
        k,
        e => {
          if (!deaf || (k === 'keydown' && e.key === 'Tab')) return;
          e.stopImmediatePropagation();
          e.preventDefault();
        },
        true
      );
    d.addEventListener('cancel', e => deaf && e.preventDefault());
    d.addEventListener('pointermove', e => (me.to = [e.clientX, e.clientY]));
    d.addEventListener('pointerdown', e => (me.to = [e.clientX, e.clientY]));
    me.cv.parentNode.onclick = () => hello(me, 1);
    d.querySelector('[data-keep]').onclick = () => d.close();
    const b = d.querySelector('[data-lead]');
    if (b)
      b.onclick = () => {
        if (same || room || R.led().length < D.leadSlots) return charge(R.led().findIndex(q => q === same));
        // somebody has to give up their place
        const list = R.led().map((q, i) => `<button class="quiet" data-i="${i}">${esc(q.m)}<small>${esc(kind(q.k))}</small></button>`);
        d.querySelector('.ask').innerHTML = `<p>Instead of whom?</p>${list.join('')}<button class="quiet" data-keep>Nobody</button>`;
        d.querySelectorAll('[data-i]').forEach(n => (n.onclick = () => charge(+n.dataset.i)));
        d.querySelector('[data-keep]').onclick = () => d.close();
        d.querySelector('[data-i]').focus();
      };
    function charge(slot) {
      R.lead(r.u, slot < 0 ? undefined : slot);
      sfx('stepup' in A.SFX ? 'stepup' : 'warmenough');
      me.led = true;
      d.close();
    }
    d.addEventListener('close', () => {
      if (card === me) card = null;
      TE.ui.refresh(true);
      goHome(r, from ? from.i : 0);
    });
    fly(me);
    let last = performance.now();
    const go = now => {
      if (!d.isConnected) return;
      requestAnimationFrame(go);
      stepCard(me, Math.min(0.05, (now - last) / 1000));
      last = now;
    };
    requestAnimationFrame(go);
    return d;
  }
  // The small picture beside what it can do. The page with the rares on it has better ones, if it is there.
  function pictures(d, r) {
    const cv = d.querySelector('.can canvas');
    if (TE.rarepage && TE.rarepage.ink) return TE.rarepage.ink(d.querySelector('.can'));
    TE.ui.paint(cv, 46, 46, c => {
      r.e.forEach((id, i) => {
        oval(c, r.e.length > 1 ? 17 + i * 13 : 23, r.e.length > 1 ? 20 + i * 8 : 23, 13 - i * 3, 13 - i * 3);
        c.fillStyle = X.ELEMENT[id].col;
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = '#0d3a35';
        c.stroke();
      });
    });
  }
  const BIG = { w: 352, h: 262, foot: 46 }, // the picture of it, in CSS pixels, and how far up its feet are
    LEAP = 860;
  function fly(me) {
    const { cv, from, d } = me;
    TE.ui.paint(cv, BIG.w, BIG.h, () => {});
    if (me.landed) {
      sfx('born', { t: me.r.t });
      return;
    }
    const a = cv.getBoundingClientRect(),
      k = clamp(from.size / sizeOn(me), 0.1, 1),
      dx = from.x - (a.left + a.width / 2),
      dy = from.y - (a.top + BIG.h - BIG.foot);
    cv.style.transformOrigin = `50% ${BIG.h - BIG.foot}px`;
    d.classList.add('coming');
    const at = (x, y, z, r = 0) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${z.toFixed(3)})`;
    cv.animate(
      [
        { transform: at(dx, dy, k), easing: 'cubic-bezier(.2,.6,.6,1)' },
        { transform: at(dx * 0.42, Math.min(dy * 0.5, 0) - 96, lerp(k, 1, 0.55), dx > 0 ? -7 : 7), offset: 0.52, easing: 'cubic-bezier(.4,0,.8,.5)' },
        { transform: at(0, 0, 1) }
      ],
      { duration: LEAP, fill: 'backwards' }
    ).onfinish = () => {
      if (!d.isConnected) return;
      me.landed = true;
      me.at = performance.now();
      me.sqv = 13;
      d.classList.remove('coming');
      d.classList.add('landed');
      sfx('born', { t: me.r.t });
      splashOn(me);
      setTimeout(() => d.isConnected && hello(me, 0.8), 420);
    };
    sfx('growup');
  }
  const sizeOn = me => {
    const m = TE.eggs.room(me.id);
    return Math.min(268 / m.w, 192 / m.h) * 100;
  };
  function hello(me, v) {
    if (!me.landed) return;
    me.puff = 1;
    if (!V.calm) me.sqv += 7;
    sfx('ribbit', { id: me.r.k, v });
  }
  function splashOn(me) {
    if (V.calm) return;
    for (let i = 0; i < 22; i++) {
      const a = Math.PI * (0.08 + 0.84 * Math.random()) * (Math.random() < 0.5 ? 1 : -1),
        v = 90 + Math.random() * 190;
      me.drops.push({
        x: BIG.w / 2 + Math.cos(a) * 60,
        y: BIG.h - BIG.foot,
        vx: Math.cos(a) * v,
        vy: -Math.abs(Math.sin(a)) * v,
        t: 0,
        z: 2 + Math.random() * 3.2
      });
    }
  }
  // The one on the card. It is alive as well.
  function stepCard(me, dt) {
    const P = me.r,
      els = [...new Set(P.e)];
    me.t += dt;
    for (let n = 0; n < 3; n++) {
      me.sqv += ((-me.sq * 260 - me.sqv * 15) * dt) / 3;
      me.sq = clamp(me.sq + (me.sqv * dt) / 3, -1.2, 1.2);
    }
    me.puff = Math.max(0, me.puff - dt * 3);
    const r = me.cv.getBoundingClientRect(),
      to = me.to && V.ptr ? [(me.to[0] - r.left - r.width / 2) / 160, (me.to[1] - r.top - r.height * 0.4) / 160] : [Math.sin(me.t * 0.6) * 0.5, -0.1],
      m = Math.max(1, Math.hypot(...to)),
      e = 1 - Math.exp(-dt * 7);
    me.look.x += (to[0] / m - me.look.x) * e;
    me.look.y += (to[1] / m - me.look.y) * e;
    if ((me.wink = (me.wink === undefined ? 1.4 : me.wink) - dt) < 0) {
      me.wink = 1.5 + Math.random() * 3.5;
      me.blink = 0.15;
    }
    me.blink = Math.max(0, me.blink - dt);
    for (const q of me.drops) {
      q.t += dt;
      q.vy += 620 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    }
    me.drops = me.drops.filter(q => q.t < 0.8);
    const w = BIG.w,
      h = BIG.h,
      y = h - BIG.foot,
      z = sizeOn(me),
      box = TE.eggs.room(me.id);
    TE.ui.paint(me.cv, w, h, c => {
      const up = !me.landed;
      if (!up) {
        // the evening, a lily pad, and what is in its blood, going round
        const k = ramp(performance.now() - me.at, 0, 350);
        if (!TE.paperNest.card(c, { w, y, k, t: me.t, tier: P.t, els })) {
          c.globalAlpha = k;
          halfLight(c, w / 2, y - 76, 150, X.TIERS[P.t].col);
          TE.backdrop.padFor(S.pond)(c, w / 2, y + 1, 124 * (0.8 + 0.2 * k), { notch: -0.5 });
          els.forEach((id, i) => {
            for (let n = 0; n < 5; n++) {
              const a = me.t * (0.3 + i * 0.08) + (n / 5) * TAU + i * 0.6,
                s = 2.4 + ((n * 7 + i * 3) % 4) * 0.7;
              oval(c, w / 2 + Math.cos(a) * 146, y - 88 + Math.sin(a) * 74 + Math.sin(me.t * 1.3 + n) * 5, s, s);
              c.fillStyle = X.ELEMENT[id].col;
              c.fill();
            }
          });
          c.globalAlpha = 1;
        }
      }
      const breath = Math.sin(me.t * 1.9) * 0.05;
      const pose = {
        look: up ? { x: 0, y: -0.6 } : me.look,
        blink: me.blink > 0 ? Math.sin((me.blink / 0.15) * Math.PI) : 0,
        squash: clamp((up ? -0.35 : me.sq) + breath, -1, 1),
        puff: Math.sin(me.puff * Math.PI) * 0.9,
        dangle: up ? 1 : 0,
        awake: up,
        whole: 1, // in paper a picture on a page is a little smaller otherwise
        t: me.t
      };
      drawToad(c, me.id, w / 2 - (box.x * z) / 100, y - ((box.y + box.h / 2 - 5) * z) / 100 - (up && TE.paperNest.on ? 9 : 0), z, pose, 2);
      if (TE.paperNest.drops(c, me.drops)) return;
      for (const q of me.drops) {
        c.globalAlpha = 1 - q.t / 0.8;
        oval(c, q.x, q.y, q.z, q.z);
        c.fillStyle = '#bfe9dc';
        c.fill();
      }
      c.globalAlpha = 1;
    });
  }
  function halfLight(c, x, y, r, col) {
    const f = c.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, alpha(col, 0.5));
    f.addColorStop(0.6, alpha(col, 0.16));
    f.addColorStop(1, alpha(col, 0));
    c.fillStyle = f;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // And off it goes, to wherever they go. It looks back once.
  function goHome(r, i) {
    if (nobody() || !R.of(r.u) || S.me === r.u) return;
    const p = spot(i),
      a = { r, i, id: TE.variants.look(r), x: p.x, y: p.y, hop: 0, size: grown(r), t: 0, was: 0 };
    a.item = {
      v: 0,
      draw(c) {
        const back = bump(a.t, 0.15, 0.62);
        c.globalAlpha = V.calm ? 1 - ramp(a.t, 0.5, 0.9) : 1;
        const pose = {
          look: { x: -0.9 * back + 0.6 * (1 - back), y: -0.3 * back },
          squash: a.hop ? -0.5 : 0.7 * ramp(a.t, 0.62, 0.78),
          dangle: a.hop ? 1 : 0,
          awake: true,
          t: V.t
        };
        drawToad(c, a.id, a.x, a.y - a.hop, a.size, pose, V.dpr, 'hero', 1);
        c.globalAlpha = 1;
      }
    };
    gone = a;
  }
  function stepGone(dt) {
    const a = gone,
      p = spot(a.i),
      h = V.hero;
    a.was = a.t;
    a.t += dt;
    const k = V.calm ? 0 : ramp(a.t, 0.78, 1.26);
    a.x = lerp(p.x, p.x + h.size * 0.86, k);
    a.y = lerp(p.y, p.y + h.size * 0.22, k);
    a.hop = Math.sin(k * Math.PI) * h.size * 0.5;
    a.item.v = V.depthOf(a.y) + 0.006;
    if (a.was < 0.78 && a.t >= 0.78 && !V.calm) sfx('blink');
    if (k >= 1 || (V.calm && a.t > 0.9)) {
      if (!V.calm) wet(a.x, a.y, a.size);
      gone = null;
    }
  }

  /* ---------- the clock ---------- */
  function spring(o, at, v, hard, drag, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.012)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      o[v] += (-o[at] * hard - o[v] * drag) * h;
      o[at] += o[v] * h;
    }
  }
  const EDGE = V.flower,
    FRONT = TE.paperNest.on ? [0.22, 0.35] : [0.48, 0.31];
  function wire() {
    g = TE.game;
    S = g.state;
    R = g.rares;
    eggs.clear();
    for (const e of S.eggs) newEgg(e);
    built.forEach((_, i) => (built[i] = wanted(i) ? 1 : 0)); // it was there when you came
    g.on('laid', p => laid(p.egg, p.a, p.b));
  }
  V.join('step', dt => {
    if (g !== TE.game) wire();
    // they are the rules' eggs, and here is only how they look
    for (const e of S.eggs) if (!eggs.has(e.u)) newEgg(e);
    for (const [u, q] of eggs) if (!S.eggs.includes(q.e)) eggs.delete(u);
    // more eggs than there are places for: they wait where nobody can see them until there is one
    for (const q of eggs.values()) if (q.i >= PLACES.length) q.i = Math.min(q.i, seat());
    // the flower stood just there, so it has moved round to the front
    const f = !away() && wanted(0) ? FRONT : EDGE;
    if (V.flower !== f) V.flower = f;
    for (let i = 0; i < built.length; i++) {
      const want = !away() && wanted(i);
      if (!want) built[i] = 0;
      else if (built[i] < 1) {
        if (!built[i] && !nobody()) {
          sfx('plop', { size: 0.8, pan: pan(spot(i).x) });
          V.ripple(spot(i).x, spot(i).y, spot(i).z * 1.6);
        }
        built[i] = Math.min(1, built[i] + dt / 0.5);
      }
    }
    if (nobody()) {
      // Something larger is going on. The two of them leave quietly, and whoever was just coming out waits
      stand();
      held = null;
      if (away()) {
        if (show) over();
        out = gone = null;
      } else {
        if (show) {
          if (show.t < T.off) show.t = show.was = T.off;
          show.talk = false;
          stepShow(dt);
        }
        if (gone) stepGone(dt);
      }
      waiting.length = 0;
      for (const q of eggs.values()) q.pop = 1;
      return;
    }
    if (show) stepShow(dt);
    if (sit) stepSit(dt);
    if (out) stepOut(dt);
    if (gone) stepGone(dt);
    if (held && (!V.ptr.down || !S.eggs.some(e => e.u === held.u && e.left))) held = null;
    if (held && Math.hypot(V.ptr.x - held.x, V.ptr.y - held.y) > V.U * 0.12) held = V.grab = null; // it is after flies now
    if (held && (held.t -= dt) < 0) {
      // for as long as you hold it. It knows the difference between that and somebody in a hurry
      held.t = 0.3;
      warm(held.u);
    }
    for (const q of eggs.values()) {
      const e = q.e;
      if (q.pop > 0 && q.pop < 1) q.pop = Math.min(1, q.pop + dt / 0.42);
      if (!(sit && sit.q === q && sit.how === 'on')) q.press *= Math.exp(-dt * 18);
      spring(q, 'sq', 'sqv', 300, 9, dt);
      spring(q, 'lean', 'leanv', 210, 6, dt);
      q.stir = Math.max(0, q.stir - dt * 0.9);
      // The first one ever has to say what it wants, if nobody has thought of it.
      const since = V.t - Math.max(q.tap, q.word, asking);
      if (e.left && !S.flags.b_sat && q.asked < 3 && q.pop >= 1 && !show && since > (q.asked ? 40 : 16) && !V.ptr.down) {
        q.asked++;
        q.word = asking = V.t;
        q.stir = 1;
        q.leanv += V.calm ? 0 : 2;
        sfx('eggsays', { s: e.s, n: 3, pan: pan(spot(q.i).x) });
        V.say(voiceOf(q), pick(['it is cold in here', 'could somebody sit on this']), '', 2.6);
      }
      if (e.left || q.pop < 1 || (out && out.q === q) || q.i >= PLACES.length) continue;
      // It is ready, and it would like to be asked.
      if (!q.ripe) {
        q.ripe = true;
        q.knock = 0;
        sfx('ripe');
      }
      if ((q.knock -= dt) > 0) continue;
      q.knock = q.knocks < 14 ? 2.2 : 4.4; // it can wait. It has had practice
      q.knocks++;
      q.knockT = V.t;
      q.stir = 1;
      const p = spot(q.i);
      if (!V.calm) {
        for (const [at, d] of [[0, 1], [0.17, -1], [0.34, 1]])
          V.after(at, () => {
            if (out && out.q === q) return;
            q.leanv += d * 6.4;
            q.sqv += 5;
          });
        V.ripple(p.x, p.y + p.z * 0.1, p.z * 1.5);
      }
      if (q.knocks < 4 || (q.knocks % 6 === 0 && q.knocks < 40 && !R.full())) sfx('knockegg', { s: e.s, v: q.knocks < 4 ? 1 : 0.55, pan: pan(p.x) });
      // whoever sits nearby has heard it
      if (!V.lookAt)
        for (const o of V.toads)
          if (Math.hypot(o.x - p.x, o.y - p.y) < V.U * 0.3 && Math.random() < 0.6) o.aimAt = { x: p.x, y: p.y - p.z * 0.5, t: V.t + 1.1 };
    }
  });
  V.stage.nest = () => !!(show || out || card);

  /* ---------- sounds ---------- */
  // All of it is small and wet, and in the pond's own key.
  const K = A && A.kit;
  if (K) {
    const at = d => K.hz(K.degree(d) + 24),
      NOTE = { storm: 0, moss: 1, ember: 2, moon: 3, frost: 4, gold: 5 };
    Object.assign(A.SFX, {
      // one from each of them, and then both are the same thing
      give(d, t, o) {
        [o.a, o.b].forEach((id, i) => {
          const f = at(5 + (NOTE[id] || 0));
          K.tone(d, t + i * 0.12, 'sine', [[0, f * 0.5], [0.5, f]], [[0.12, 0.07], [0.5, 0.09], [0.95, 0]]);
          K.tone(d, t + i * 0.12, 'triangle', [[0, f], [0.5, f * 2]], [[0.12, 0.02], [0.5, 0.03], [0.9, 0]]);
        });
      },
      // plip
      anegg(d, t, o) {
        const f = at(5 + (o.s % 5));
        K.tone(d, t, 'sine', [[0, f * 0.42], [0.06, f * 1.05], [0.1, f]], [[0.006, 0.34], [0.09, 0.2], [0.3, 0]]);
        K.hiss(d, t, 0.09, 0.14, 1300, 420, 0.8);
        [0, 2, 4].forEach((s, i) =>
          K.tone(d, t + 0.14 + i * 0.09, 'triangle', [[0, at(10 + s)]], [[0.008, 0.07], [0.7, 0]])
        );
      },
      sitegg(d, t) {
        K.tone(d, t, 'sine', [[0, 230], [0.09, 96]], [[0.006, 0.26], [0.08, 0.16], [0.16, 0]]);
        K.hiss(d, t, 0.13, 0.2, 520, 1250, 1.6);
        K.tone(d, t + 0.11, 'sine', [[0, 120], [0.09, 168]], [[0.01, 0.1], [0.1, 0]]);
      },
      // a little higher each time, until it will not go any higher
      warmegg(d, t, o) {
        const f = at(Math.round((o.k || 0) * 9)) / 2;
        K.tone(d, t, 'sine', [[0, f * 0.8], [0.05, f]], [[0.012, 0.18], [0.1, 0.1], [0.34, 0]]);
        K.tone(d, t, 'triangle', [[0, f * 2]], [[0.012, 0.035], [0.2, 0]]);
      },
      warmenough(d, t) {
        [0, 2, 4, 5].forEach((s, i) =>
          K.tone(d, t + i * 0.055, 'triangle', [[0, at(s + 5) / 2]], [[0.008, 0.11], [0.12, 0.07], [0.6, 0]])
        );
      },
      // Each of them has two notes of its own, and they get louder as it does. s: whose. n: how old
      eggsays(d, t, o) {
        const a = o.s % 5,
          b = a + 1 + (o.s % 3);
        [a, b].forEach((s, i) => {
          const f = at(s + 5) * (o.n > 3 ? 1 : 1.5);
          K.tone(
            d,
            t + i * 0.085,
            'sine',
            [[0, f * 0.7], [0.03, f]],
            [[0.004, 0.05 + 0.014 * o.n], [0.075, 0]],
            { type: 'lowpass', f: 900 + 260 * o.n }
          );
        });
      },
      ripe(d, t) {
        [4, 5, 7, 9].forEach((s, i) =>
          K.tone(d, t + i * 0.1, 'triangle', [[0, at(s)]], [[0.01, 0.09], [0.12, 0.06], [0.8, 0]])
        );
      },
      knockegg(d, t, o) {
        [0, 0.16, 0.32].forEach((s, i) => {
          K.tone(d, t + s, 'sine', [[0, 300], [0.03, 170]], [[0.002, 0.2 * o.v], [0.07, 0]]);
          K.tone(d, t + s, 'triangle', [[0, at((o.s % 5) + (i > 1 ? 7 : 5)) * 0.5]], [[0.002, 0.05 * o.v], [0.09, 0]]);
        });
      },
      clearing(d, t) {
        [0, 4, 7, 9].forEach((s, i) =>
          K.tone(d, t + i * 0.16, 'sine', [[0, at(s + 5) / 2]], [[0.5, 0.045], [1.2, 0.03], [2.4, 0]])
        );
      },
      kickegg(d, t, o) {
        K.tone(d, t, 'sine', [[0, 190 + 40 * o.n], [0.06, 88]], [[0.003, 0.4], [0.12, 0]]);
        K.hiss(d, t, 0.05, 0.2, 900, 380, 1);
        K.tone(d, t + 0.02, 'triangle', [[0, at(5 + o.n * 2)]], [[0.006, 0.1], [0.3, 0]]);
      },
      outegg(d, t) {
        K.tone(d, t, 'sine', [[0, 150], [0.05, 560], [0.09, 620]], [[0.004, 0.36], [0.07, 0.2], [0.14, 0]]);
        K.hiss(d, t, 0.26, 0.3, 2300, 460, 0.7);
        K.tone(d, t + 0.02, 'triangle', [[0, at(9)]], [[0.006, 0.12], [0.6, 0]]);
      },
      shakeoff(d, t) {
        for (let i = 0; i < 9; i++) K.hiss(d, t + i * 0.052, 0.05, 1.1 * (1 - i * 0.07), 1300 + (i % 2) * 900, 2400, 0.9);
      },
      // very small, and in its own voice, more or less
      firstword(d, t, o) {
        const say = K.VOICES[o.id] || K.VOICES.you,
          v = 1.3 * Math.sqrt(A.even(o.id));
        say(d, t, K.degree(7) + 12, v);
        say(d, t + 0.15, K.degree(9) + 12, v * 0.85);
      },
      // It is about as loud as somebody humming. t: how rare; each kind of rare has one note more
      born(d, t, o) {
        const line = [0, 2, 4, 5, 7, 9, 10].slice(0, 4 + Math.min(3, o.t || 0));
        line.forEach((s, i) => {
          K.tone(d, t + i * 0.13, 'triangle', [[0, at(s)]], [[0.012, 0.12], [0.16, 0.07], [0.9, 0]]);
          K.tone(d, t + i * 0.13, 'sine', [[0, at(s) / 2]], [[0.02, 0.09], [0.7, 0]]);
        });
        K.triad().forEach(s =>
          K.tone(d, t + line.length * 0.13, 'triangle', [[0, at(s + 5)]], [[0.03, 0.07], [0.5, 0.05], [1.8, 0]])
        );
      }
    });
  }

  TE.nest = { spot, at, laid, hatch, warm, meet, busy: () => V.stage.nest() };
})(typeof window !== 'undefined' ? window : globalThis);
