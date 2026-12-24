/* Toadal Eclipse: the living pond.
   This file only shows things and passes on taps. It asks the game what exists (TE.game) and tells it what was caught.
   Coordinates are CSS pixels. U is the "pond unit": every size on screen is a share of it, so phones and desktops match. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const { oval, line, mix, alpha, TAU, smooth } = TE.draw;
  const { LOOKS, drawToad, mouthPoint } = TE.toads;
  const { drawFly } = TE.flies;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)];

  // Where everybody sits: [across 0..1, down the water 0..1]. The hero is at .5, .8. Small ones crowd together.
  const SEATS = {
    common: [[0.392, -0.02], [0.84, -0.02], [0.504, -0.02], [0.728, -0.02], [0.616, -0.02]],
    peeper: [[0.185, 0.291], [0.23, 0.345], [0.14, 0.345], [0.208, 0.427], [0.253, 0.263]],
    redeye: [[0.774, 0.286], [0.846, 0.324], [0.912, 0.286], [0.828, 0.24]],
    bullfrog: [[0.881, 0.604], [0.958, 0.696], [0.895, 0.795]],
    dart: [[0.122, 0.153], [0.176, 0.19], [0.068, 0.19], [0.221, 0.135]],
    surinam: [[0.752, 0.706], [0.283, 0.738], [0.807, 0.601]],
    wood: [[0.807, 0.071], [0.876, 0.121], [0.754, 0.081]],
    cane: [[0.07, 0.512], [0.139, 0.584], [0.035, 0.641], [0.174, 0.504], [0.095, 0.721]],
    spadefoot: [[0.101, 1.014], [0.194, 1.03], [0.03, 1.03]],
    glass: [[0.786, 0.326], [0.848, 0.376], [0.741, 0.393]],
    goliath: [[0.1, 0.15], [0.94, 0.12]],
    clawed: [[0.965, 0.36], [0.03, 0.3]],
    axolotl: [[0.777, 0.991], [0.878, 1.03], [0.711, 1.03]],
    purple: [[0.242, 0.761]]
  };
  const PLUMP = { goliath: 0.6, bullfrog: 0.72, cane: 0.74, axolotl: 0.86, surinam: 0.86, spadefoot: 0.86 };
  const NO_PAD = { surinam: 1, spadefoot: 1, goliath: 1, axolotl: 1, purple: 1 },
    NO_TONGUE = { surinam: 1, clawed: 1, axolotl: 1, purple: 1 };

  const S = {
    cv: null,
    c: null,
    W: 0,
    H: 0,
    U: 0,
    dpr: 1,
    t: 0,
    hz: 0.55,
    bg: null,
    flies: [],
    toads: [],
    tongues: [],
    bits: [],
    pops: [],
    rings: [],
    waves: [],
    says: [],
    smacks: [],
    puffs: [],
    later: [],
    gliders: [],
    babies: [],
    ptr: { x: 0, y: 0, in: false, down: false, mouse: false },
    hudW: 0,
    hudH: 0,
    hero: null,
    shake: 0,
    calm: false,
    moon: { x: 0.79, y: 0.2, r: 0.1, gone: false },
    big: 0,
    owed: {},
    only: false,
    rainK: 0,
    flash: 0,
    purpleUp: 0,
    bent: null,
    hover: false,
    bigFlies: 1,
    busyUI: false,
    play: {}, // what is being played with on the far bank, by name: { hop, turn, sq, draw, ... } (answers.js)
    lively: 0, // until when the far bank is painted more often than it need be
    spider: null // what Susan is doing, if she is doing something: { x, y, wipe, rub, shut }
  };
  // Other files join in here. Each layer is a list of functions (c, W, H, U), painted in this order:
  //   sky: behind the far bank. water: on the water, under the lily pads. middle: over the toads, under the flies and tongues.
  //   flies: with the flies. front: over the pond, under the numbers. top: over everything.
  // join('step', dt => ...)              every frame, with the time gone by
  // join('touch', (x, y, r, how) => ...) sees every tap ('tap') and every place the long tongue goes ('hold') before the flies do;
  //                                      say true if it was yours, and nobody else gets it
  // join('hand', (what, x, y, e) => ...) sees the pointer itself: 'down', 'move' (pressed or not: S.ptr.down) and 'up'; say true to keep it
  // join('pose', (q, pose) => ...)       may change how a toad is drawn this frame (see drawToad)
  // join('worn', (c, q, pose, at, z) => ...)  paints on a toad the moment it has been drawn (a hat that is in the air)
  // join('toad', (q, x, y) => ...)       a toad has been touched, just there. Say true if you have seen to it
  // join('poke', (x, y, caught) => ...)  a real tap, once the flies, the Moon and the toads have had their chance. caught: a fly was had
  //                                      by the same tap, so keep it short. Say true if there was something there and it has answered
  // A third argument of true puts you first in the line.
  // A toad that is somewhere else for a while has q.away = { x, y, size?, v? }: that is where it is drawn, touched and sorted.
  const layers = { sky: [], water: [], middle: [], flies: [], front: [], top: [] },
    hooks = { step: [], touch: [], hand: [], pose: [], worn: [], toad: [], poke: [] };
  const join = (where, fn, first) => (hooks[where] || layers[where])[first ? 'unshift' : 'push'](fn);
  const heard = (what, x, y, e) => hooks.hand.some(fn => fn(what, x, y, e));
  const paint = (where, c) => {
    for (const fn of layers[where]) fn(c, S.W, S.H, S.U);
  };
  const G = () => TE.game,
    count = id => {
      const d = G().derived.toad[id];
      return id === 'axolotl' ? G().state.axo : d ? d.n : 0;
    };

  /* ---------- size ---------- */
  function resize() {
    const r = S.cv.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    S.W = r.width;
    S.H = r.height;
    S.U = Math.min(S.W, S.H * 1.15);
    S.dpr = Math.min(root.devicePixelRatio || 1, 2) * (S.slow ? 0.8 : 1);
    S.cv.width = Math.round(S.W * S.dpr);
    S.cv.height = Math.round(S.H * S.dpr);
    TE.flies.dpr = S.dpr;
    S.hz = S.H / S.W > 1.25 ? 0.6 : 0.55;
    S.moon.y = clamp(0.115 + (0.1 * S.U) / S.H, 0.17, 0.25);
    for (const q of S.toads) seat(q);
    if (S.hero) {
      seat(S.hero);
      S.cv.parentNode.style.setProperty('--head', Math.round(S.H - S.hero.y + S.hero.size * 1.06) + 'px');
    }
    if (S.alive) draw(); // changing a canvas's size wipes it, so paint again before anybody sees
  }
  const waterY = v => S.H * (S.hz + (1 - S.hz) * (0.05 + 0.9 * v));
  function seat(q) {
    const L = LOOKS[q.id],
      room = S.lane ? 40 : 0;
    q.x = q.hero ? q.u * S.W : q.u * (S.W - room);
    q.y = waterY(q.v);
    q.size = q.hero ? S.U * 0.172 * L.scale * heroScale(q.id) : S.U * 0.2 * (0.4 + 0.5 * q.v) * L.scale * (PLUMP[q.id] || 0.92);
  }
  const heroScale = id => (id === 'you' ? 1 : (1.25 / LOOKS[id].scale) * clamp(0.75 + LOOKS[id].scale * 0.25, 0.85, 1.12)); // whatever you are, you are the main character

  /* ---------- toads ---------- */
  const blank = () => ({
    blink: 0,
    nextBlink: rnd(0.5, 5),
    look: { x: 0, y: -0.4 },
    aim: { x: 0, y: -0.4 },
    open: 0,
    puff: 0,
    puffTo: 0,
    sq: 0,
    sqv: 0,
    hop: 0,
    hopv: 0,
    busy: 0,
    seed: Math.random() * 9,
    vy: 0,
    dropY: 0,
    full: 0,
    lean: 0,
    leanTo: 0,
    wings: 0,
    side: 0
  });
  // Everybody keeps their name from life to life, because it is always them who come back. The first is always Gerald.
  function newToad(id, i, drop) {
    const p = SEATS[id][i],
      q = Object.assign(blank(), { id, i, u: p[0], v: p[1], name: (TE.text.NAMES[id] || [])[i] || 'Gerald' });
    seat(q);
    if (drop) q.dropY = -S.H * 0.35 - q.y * 0.4;
    return q;
  }
  function makeHero(id) {
    const old = S.hero;
    S.hero = Object.assign(blank(), { id: id || 'you', hero: true, u: 0.5, v: 0.7, seed: 1, hats: old ? old.hats : [], warts: old ? old.warts : 0 });
    seat(S.hero);
  }
  const showCount = n => (n <= 0 ? 0 : n < 3 ? n : n < 10 ? 3 : n < 30 ? 4 : 5);
  // Match the toads on screen to the toads owned.
  function syncToads(quiet) {
    if (S.leaving) return;
    for (const id in SEATS) {
      const want = Math.min(SEATS[id].length, showCount(count(id))),
        have = S.toads.filter(q => q.id === id).length;
      for (let i = have; i < want; i++) S.toads.push(newToad(id, i, !quiet && !NO_PAD[id]));
      if (have > want) S.toads = S.toads.filter(q => q.id !== id || q.i < want);
    }
    S.toads.sort((a, b) => a.v - b.v);
  }
  const plop = q => {
    q.sqv = 9;
    splash(q.x, q.y, q.size);
    TE.audio.sfx('plop', { size: LOOKS[q.id].scale, pan: q.u * 1.4 - 0.7 });
  };
  const sunk = q =>
    q.hero
      ? 0
      : q.id === 'spadefoot'
        ? (1 - (S.mudK || 0)) * q.size * 0.56
        : q.id === 'purple' && !(S.purpleUp > 0 || G().derived.toad.purple.total > 0)
          ? q.size * 0.56
          : 0;
  const where = q => {
    const p = place(q);
    return { x: p.x, y: p.y + q.dropY - q.hop + sunk(q) };
  }; // its feet, as they are drawn
  function stepToad(q, dt) {
    if (q.home && (q.home.t += dt) >= q.home.d) {
      q.home = null;
      plop(q);
    }
    if (q.dropY) {
      q.vy += S.H * 5 * dt;
      q.dropY += q.vy * dt;
      if (q.dropY >= 0) {
        q.dropY = 0;
        q.sqv = 9;
        splash(q.x, q.y, q.size);
        TE.audio.sfx('plop', { size: LOOKS[q.id].scale, pan: q.u * 1.4 - 0.7 });
      }
    }
    q.sqv += (-q.sq * 260 - q.sqv * 15) * dt;
    q.sq = clamp(q.sq + q.sqv * dt, -1.2, 1.2);
    if (q.hop || q.hopv) {
      q.hopv -= S.U * 3.4 * dt;
      q.hop += q.hopv * dt;
      if (q.hop <= 0) {
        q.hop = 0;
        q.hopv = 0;
        q.sqv = 6;
      }
    }
    q.nextBlink -= dt;
    if (q.nextBlink < 0) {
      q.blinkT = 0.16;
      q.nextBlink = Math.random() < 0.2 ? 0.25 : rnd(1.6, 6);
    }
    if (q.blinkT > 0) {
      q.blinkT -= dt;
      q.blink = Math.sin(clamp(q.blinkT / 0.16, 0, 1) * Math.PI);
    } else q.blink = 0;
    if (q.happy > 0) {
      q.happy -= dt;
      q.blink = 1;
    }
    q.thinkIn = (q.thinkIn || 0) - dt;
    if (q.thinkIn < 0) {
      q.thinkIn = rnd(0.2, 0.7);
      aimEyes(q);
    }
    const k = 1 - Math.pow(0.0009, dt);
    q.look.x += (q.aim.x - q.look.x) * k;
    q.look.y += (q.aim.y - q.look.y) * k;
    q.open += ((q.busy > 0 ? 1 : 0) - q.open) * Math.min(1, dt * (q.busy > 0 ? 26 : 60)); // it shuts a good deal faster than it opens
    if (q.busy > 0) q.busy -= dt;
    q.puff += (q.puffTo - q.puff) * Math.min(1, dt * (q.puffTo > q.puff ? 20 : 9));
    if (q.puffTo > 0 && (q.puffT -= dt) <= 0) q.puffTo = 0;
    if (q.gulp > 0 && (q.gulp = Math.max(0, q.gulp - dt * 4.2)) === 0 && q.gulps && q.gulps.length) {
      q.side = q.gulps.shift();
      q.gulp = 1;
      q.sqv += 4;
      TE.audio.sfx('glp', { big: true });
    }
    if (q.wings > 0) q.wings = q.busy > 0 ? 0 : Math.max(0, q.wings - dt * 6.5);
    if (q.hero) q.lean += (q.leanTo - q.lean) * Math.min(1, dt * 26);
    if (!q.hero && q.busy <= 0 && !S.calm && Math.random() < dt * (G().state.buffs.dance ? 1.6 : 0.012)) hop(q, 0.5);
    q.breath = Math.sin(S.t * 1.9 + q.seed * 3) * 0.055;
  }
  function aimEyes(q) {
    const hx = q.x,
      hy = q.y - q.size * 0.8;
    let best = null,
      bd = 1e9;
    if (S.lookAt) best = S.lookAt;
    else if (S.belch && S.belch.t > WIND && !q.hero) best = { x: S.hero.x, y: S.hero.y - S.hero.size * 0.6 };
    else if (q.aimAt && q.aimAt.t > S.t) best = q.aimAt;
    else {
      for (const f of S.flies) {
        if (f.dead || (f.still && !q.hero)) continue;
        const d = Math.hypot(f.x - hx, f.y - hy) * (f.special ? 0.25 : f.bent ? 0.1 : 1);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      if (S.ptr.in && (q.hero || Math.random() < 0.3)) best = S.ptr;
    }
    if (!best) {
      q.aim.x = Math.sin(S.t + q.seed) * 0.5;
      q.aim.y = -0.3;
      return;
    }
    const dx = best.x - hx,
      dy = best.y - hy,
      m = Math.hypot(dx, dy) || 1,
      k = Math.min(1, m / (S.U * 0.12));
    q.aim.x = (dx / m) * k;
    q.aim.y = (dy / m) * k;
  }
  function hop(q, p = 1) {
    if (q.hop || q.dropY || q.up || q.home || (NO_PAD[q.id] && !q.hero) || (q.id === 'goliath' && p < 1)) return;
    q.hopv = S.U * 0.62 * p;
    q.sqv = -4;
  }
  function puffUp(id, dur = 0.26, power = 0.9) {
    if (S.solo) return; // somebody is singing, and it is not the chorus (answers.js)
    for (const q of S.toads)
      if (q.id === id && Math.random() < 0.75) {
        q.puffTo = power;
        q.puffT = dur;
      }
  }
  const mouthOf = q => {
    const m = mouthPoint(q.id),
      k = q.size / 100,
      p = place(q);
    return { x: p.x - (q.lean || 0) * m.y * k, y: p.y + q.dropY - q.hop + m.y * k };
  };

  /* ---------- flies ---------- */
  const flyTop = () => S.H * 0.08,
    flyBottom = () => S.H * (S.hz - 0.02);
  function newFly(type = 'fly', o = {}) {
    const side = Math.random() < 0.5,
      odd = type !== 'fly' && type !== 'space' && type !== 'star',
      f = {
        type,
        x: side ? S.W + 20 : -20,
        y: rnd(flyTop() + S.H * 0.06, flyBottom()),
        vx: 0,
        vy: 0,
        wait: 0,
        t: Math.random() * 50,
        seed: Math.random() * 99,
        size: S.U * (odd ? 0.088 : rnd(0.052, 0.064)) * S.bigFlies,
        rot: 0,
        special: odd,
        grow: 0,
        ...o
      };
    if (o.x === undefined && Math.random() < 0.5) {
      f.x = rnd(0.1, 0.9) * S.W;
      f.y = -16;
    }
    wander(f, true);
    return f;
  }
  // The counter and the buttons are in front of the sky, and a fly behind them cannot be seen or tapped.
  const behind = (x, y, room = 0) => (x > S.W - 130 && y < 84 + room) || (x < S.hudW + 14 && y < S.hudH + 22 + room);
  function wander(f, inward) {
    for (let i = 0; i < 6; i++) {
      f.wx = rnd(inward ? 0.16 : 0.06, inward ? 0.84 : 0.92) * S.W;
      f.wy = rnd(flyTop(), flyBottom());
      if (!behind(f.wx, f.wy, S.U * 0.03)) break;
    }
    f.wait = Math.random() < 0.3 ? rnd(0.2, 0.9) : 0;
    f.perch = null;
  }
  // Now and then an ordinary fly sits down. Toads cannot see it then. You can.
  function perch(f) {
    const spots = [...S.toads.filter(q => !NO_PAD[q.id] && !q.dropY && q.id !== 'clawed'), S.hero].filter(Boolean),
      q = pick(spots),
      edge = Math.random() < 0.6,
      d = Math.random() < 0.5 ? -1 : 1;
    if (!q || S.flies.some(o => o.perch && o.perch.q === q)) return;
    f.perch = { q, dx: edge ? d * 0.78 : d * 0.2, dy: edge ? 0.04 : -1.02 };
    f.wait = 0;
  }
  const STYLE = {
    horse: 1.5,
    dragon: 2.3,
    may: 1.25,
    robber: 1.2,
    stone: 0.45,
    crane: 0.55,
    butter: 0.8,
    house: 0.5,
    time: 0.9,
    gold: 1.15,
    dance: 0.9,
    lord: 0.5
  };
  const roost = p => (p.dy < -0.5 ? place(p.q) : p.q); // on its head, wherever that is, or on its pad, which has not moved
  function stepFly(f, dt) {
    f.t += dt;
    f.grow = Math.min(1, f.grow + dt * 3.2);
    if (f.hurt) f.hurt = Math.max(0, f.hurt - dt);
    if (f.held) return;
    if (f.still) {
      f.stay -= dt;
      if (f.daze) {
        // upside down, and thinking about it
        f.daze += dt;
        const k = clamp(f.daze / 0.2, 0, 1),
          b = f.stay < 0.16 ? clamp(f.stay / 0.16, 0, 1) : 1;
        f.rot = Math.PI * (1 + 0.35 * Math.sin(k * Math.PI)) * k * b + Math.sin(f.t * 2.2 + f.seed) * 0.16;
        f.y = Math.min(f.y + S.U * 0.02 * dt, flyBottom() + S.H * 0.03);
        f.x += Math.sin(f.t * 1.7 + f.seed) * S.U * 0.02 * dt;
        if (f.stay < 0) f.daze = 0;
      }
      const p = f.perch;
      if (p) {
        const s = roost(p);
        f.x = s.x + p.dx * p.q.size;
        f.y = s.y + p.dy * p.q.size - p.q.hop;
      }
      if (f.stay < 0) {
        f.still = false;
        wander(f);
        f.vy = -S.U * 0.2;
      }
      return;
    }
    if (f.perch) {
      const s = roost(f.perch);
      f.wx = s.x + f.perch.dx * f.perch.q.size;
      f.wy = s.y + f.perch.dy * f.perch.q.size;
    }
    const sp = S.U * 0.2 * (STYLE[f.type] || 1) * (f.flee || 1),
      dx = f.wx - f.x,
      dy = f.wy - f.y,
      d = Math.hypot(dx, dy) || 1;
    if (f.perch && d < S.U * 0.016) {
      f.still = true;
      f.stay = rnd(6, 12);
      f.vx = f.vy = 0;
      f.rot = f.perch.dx * 0.2;
      return;
    }
    if (f.wait > 0) {
      f.wait -= dt;
      f.vx *= 0.92;
      f.vy *= 0.92;
    } else {
      const k = Math.min(1, dt * (f.perch ? 8 : 3.4));
      f.vx += ((dx / d) * sp - f.vx) * k;
      f.vy += ((dy / d) * sp - f.vy) * k;
      if (d < S.U * 0.05 && !f.perch) {
        if (!f.special && !f.bent && Math.random() < 0.16) {
          perch(f);
          if (!f.perch) wander(f);
        } else wander(f);
      }
    }
    const j = S.U * (f.perch ? 0.015 : 0.055),
      n = f.t * 5 + f.seed;
    let ox = Math.sin(n * 1.7) * j,
      oy = Math.cos(n * 1.3) * j;
    if (f.type === 'horse') oy = -Math.abs(Math.sin(f.t * 9)) * S.U * 0.3;
    if (f.type === 'dance') {
      ox = Math.sin(f.t * 6) * S.U * 0.16;
      oy = Math.cos(f.t * 12) * S.U * 0.05;
    }
    if (f.type === 'stone') {
      ox = 0;
      oy = Math.sin(f.t * 3) * S.U * 0.02;
    }
    if (f.type === 'butter') oy = Math.sin(f.t * 5) * S.U * 0.14;
    f.x += (f.vx + ox) * dt;
    f.y += (f.vy + oy) * dt;
    if (!f.perch && !f.leaving) {
      f.y = clamp(f.y, flyTop() * 0.7, flyBottom() + S.H * 0.03);
      if (behind(f.x, f.y)) {
        f.y += S.U * 0.5 * dt;
        f.vy = Math.max(f.vy, S.U * 0.1);
      }
    }
    f.rot = clamp((f.vx / (sp || 1)) * 0.32, -0.5, 0.5);
  }

  /* ---------- a good streak ---------- */
  // You fill up as you go. When it stops, it has to come out somewhere.
  const WIND = 0.32; // how long you breathe in for
  function burp(n, pay, great) {
    if (S.only || S.noHero || S.leaving || (S.belch && !great)) return;
    S.belch = { t: 0, k: great ? 1 : (n / (n + 60)) * 0.7, n, pay, great };
    S.hero.puffTo = 1;
    S.hero.puffT = WIND;
  }
  function stepBurp(dt) {
    const q = S.hero,
      b = S.belch,
      lv = b && b.t < WIND ? q.full : Math.floor((G().state.streak.full || 0) * 5.99);
    if (lv > q.full) {
      q.full = lv;
      q.sqv += 4;
    } else if (lv < q.full && (S.thin = (S.thin || 0) - dt) < 0) {
      q.full--;
      S.thin = 0.05;
    }
    if (!b) return;
    const was = b.t;
    b.t += dt;
    if (b.t < WIND) {
      q.sq += (-0.6 - q.sq) * Math.min(1, dt * 12);
      q.sqv = 0;
    } else if (was < WIND) {
      const m = mouthOf(q),
        k = b.k;
      b.len = 0.2 + k * 0.8;
      q.busy = b.len;
      q.sqv = 9;
      TE.audio.sfx('burp', { k });
      if (b.great) for (let i = 0; i < 2; i++) S.waves.push({ x: m.x, y: m.y, t: -i * 0.1, s: 1.6 });
      else for (let i = 0; i < 1 + Math.round(k * 3); i++) S.waves.push({ x: m.x, y: m.y, t: -i * 0.11, s: 0.3 + k * 0.55 });
      burst(m.x, m.y, 3 + Math.round(k * 14), ['#eefaff', '#cfe6ea', '#5d6c7b'], 0.7 + k * 0.7, 1.25);
      for (let i = 0; i < 2 + Math.round(k * 5); i++)
        S.puffs.push({ x: m.x + rnd(-0.02, 0.02) * S.U, y: m.y, vx: rnd(-0.07, 0.07) * S.U, vy: -rnd(0.09, 0.2) * S.U, r: S.U * rnd(0.012, 0.02) * (1 + k), t: -i * 0.05, life: rnd(0.8, 1.3) });
      if (b.pay) pop(m.x, m.y - q.size * 0.75, '+' + TE.fmt(b.pay), { size: S.U * (0.044 + 0.03 * k), col: '#d6f7c0', life: 1.4 });
      for (const o of S.toads) o.sqv += 5 * k;
      G().emit('burp', b);
    } else if (b.t < WIND + b.len) {
      q.sq += Math.sin(b.t * 90) * 0.05;
      if (b.great) {
        // whatever the wave reaches falls over
        const m = mouthOf(q),
          far = (b.t - WIND) * S.U * 1.75;
        for (const f of S.flies)
          if (plain(f) && !f.daze && Math.hypot(f.x - m.x, f.y - m.y) < far) {
            f.daze = 0.001;
            f.still = true;
            f.perch = null;
            f.stay = 5 + Math.random() * 0.5;
            f.vx = f.vy = 0;
          }
      }
    }
    else if (was < WIND + b.len + 0.35 && b.t >= WIND + b.len + 0.35 && b.n >= 30) {
      // The others give it a mark. Nobody has ever been given a ten for anything under five hundred.
      const list = S.toads.filter(o => !o.dropY && !NO_PAD[o.id]),
        mark = b.n >= 500 ? 9 : clamp(Math.round(1 + b.k * 8 + rnd(-1, 0.6)), 0, 8);
      if (list.length) say(pick(list), ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][mark], '', 1.3);
    }
    if (b.t > WIND + (b.len || 0) + 1) S.belch = null;
  }

  /* ---------- tongues ---------- */
  // Out, stuck, home again with the fly on the end of it, and down. Whatever a tongue has caught rides back on it.
  function shoot(q, target, o = {}) {
    const m = mouthOf(q);
    let from = null,
      riders = [];
    // You have one tongue. If it is out already it goes on from where it is, and what was on it starts running home.
    if (q.hero && !o.solo) {
      const was = S.tongues.find(g => g.q === q && !g.over && !g.solo);
      if (was) {
        if (!was.hit && was.onHit) {
          was.hit = true;
          was.onHit(was);
        }
        was.over = true;
        from = { x: was.x, y: was.y };
        riders = [...was.riders, ...was.load.map((f, i) => ({ id: f.id, size: f.size, seed: f.t, t: -0.03 * i }))];
      }
    }
    const d = from ? Math.hypot(target.x - from.x, target.y - from.y) : Math.hypot(target.x - m.x, target.y - m.y);
    S.tongues.push({
      from,
      riders,
      solo: o.solo,
      q,
      target,
      m,
      tx: target.x,
      ty: target.y,
      t: 0,
      k: 0,
      x: m.x,
      y: m.y,
      out: from ? clamp(0.03 + (d / S.U) * 0.06, 0.03, 0.09) : clamp(0.045 + (d / S.U) * 0.05, 0.05, 0.11),
      hold: o.hold || 0.02,
      back: clamp(0.09 + (d / S.U) * 0.1, 0.1, 0.24),
      load: [],
      w: S.U * 0.0125 * (o.w || 1) * clamp(q.size / (S.U * 0.23), 0.42, 1.2),
      bend: rnd(-0.16, 0.16),
      hit: false,
      onHit: o.onHit,
      onHome: o.onHome,
      chain: o.chain || null
    });
    q.busy = 0.3;
    if (q.hero && !S.calm) {
      q.leanTo = clamp((target.x - m.x) / S.U, -1, 1) * 0.17;
      q.sqv -= 5;
    }
    q.aimAt = { x: target.x, y: target.y, t: S.t + 0.25 };
    aimEyes(q);
  }
  const eOut = t => 1 - Math.pow(1 - t, 3),
    eIn = t => t * t;
  function stepTongue(g, dt) {
    if (g.over) return;
    g.t += dt;
    if (g.riders.length) {
      for (const b of g.riders) b.t += dt;
      const n = g.riders.length;
      g.riders = g.riders.filter(b => b.t < 0.17);
      if (g.riders.length < n) {
        if (!(g.q.gulp > 0.3)) g.q.gulp = 1;
        TE.audio.sfx('glp');
      }
    }
    const m = (g.m = mouthOf(g.q));
    if (!g.hit) {
      if (!g.target.dead) {
        g.tx = g.target.x;
        g.ty = g.target.y;
      }
      if (g.t >= g.out) {
        g.hit = true;
        if (g.onHit) g.onHit(g);
      }
    }
    const home = g.out + g.hold;
    const e = g.t < g.out ? eOut(g.t / g.out) : 1;
    g.k = g.t < g.out ? (g.from ? 1 : e) : 1 - eIn(clamp((g.t - home) / g.back, 0, 1));
    g.x = g.from && g.t < g.out ? lerp(g.from.x, g.tx, e) : lerp(m.x, g.tx, g.k);
    g.y = g.from && g.t < g.out ? lerp(g.from.y, g.ty, e) : lerp(m.y, g.ty, g.k);
    if (g.t > home + g.back) {
      g.over = true;
      swallow(g);
    }
  }
  // A caught fly stops being a fly and becomes something on a tongue.
  function stick(g, f) {
    f.dead = true;
    g.load.push({ id: f.look || f.type, x: f.x, y: f.y, size: f.size * f.grow * (f.special ? 1.12 : 1), rot: f.rot || 0, t: f.t, big: f.special });
  }
  // Toads shut their eyes to swallow, because it is the eyes that push it down.
  function swallow(g) {
    const q = g.q;
    q.sqv += g.load.length ? 7 : 4;
    if (!g.load.length) return;
    const last = !S.tongues.some(o => o !== g && o.q === q && !o.over) && !(q.hero && S.whip);
    if (!(q.gulp > 0.45)) {
      q.gulp = 1;
      q.side = 0;
    }
    if (last) q.busy = 0;
    if (q.hero) {
      TE.audio.sfx('glp', { big: g.feast });
      if (last) q.wings = 1; // the wings always go last
      // Something large takes three goes: one eye, the other eye, and then both together.
      if (g.feast && last && S.t - (S.feasted || -9) > 1.5) {
        S.feasted = S.t;
        q.side = -1;
        q.gulps = [1, 0];
        q.puffTo = 0.62;
        q.puffT = 0.75;
      }
    }
    if (g.onHome) g.onHome(g);
  }
  function tonguePath(c, w, path, ex, ey) {
    c.lineCap = c.lineJoin = 'round';
    path();
    c.lineWidth = w * 1.75;
    c.strokeStyle = '#a82a4c';
    c.stroke();
    path();
    c.lineWidth = w * 1.12;
    c.strokeStyle = '#ff6d8a';
    c.stroke();
    path();
    c.lineWidth = w * 0.3;
    c.strokeStyle = 'rgba(255,214,222,.75)';
    c.stroke();
    oval(c, ex, ey, w * 1.35, w * 1.35);
    c.fillStyle = '#a82a4c';
    c.fill();
    oval(c, ex, ey, w * 1.02, w * 1.02);
    c.fillStyle = '#ff6d8a';
    c.fill();
    oval(c, ex + w * 0.3, ey - w * 0.35, w * 0.34, w * 0.28);
    c.fillStyle = 'rgba(255,230,235,.9)';
    c.fill();
  }
  function drawTongue(c, g) {
    const m = g.m,
      dx = g.x - m.x,
      dy = g.y - m.y,
      wob = g.hit ? Math.sin(g.t * 60) * 0.05 * g.k : 0,
      b = g.bend * (1 - g.k * 0.55) + wob,
      cx = (m.x + g.x) / 2 - dy * b,
      cy = (m.y + g.y) / 2 + dx * b,
      chain = g.hit && g.chain,
      at = p => [lerp(m.x, p.x, g.k), lerp(m.y, p.y, g.k)],
      end = chain && chain.length ? at(chain[chain.length - 1]) : [g.x, g.y];
    tonguePath(
      c,
      g.w,
      () => {
        c.beginPath();
        c.moveTo(m.x, m.y);
        c.quadraticCurveTo(cx, cy, g.x, g.y);
        if (chain) for (const p of chain) c.lineTo(...at(p));
      },
      end[0],
      end[1]
    );
    for (const b of g.riders) {
      const u = 1 - clamp(b.t / 0.17, 0, 1),
        v = 1 - u;
      drawFly(c, b.id, v * v * m.x + 2 * v * u * cx + u * u * g.x, v * v * m.y + 2 * v * u * cy + u * u * g.y, b.size * (0.6 + 0.4 * u), S.t + b.seed, 0);
    }
    if (!g.load.length) return;
    // squashed flat by the landing, pulled long by the journey, and smaller as it goes in
    const p = g.t - g.out,
      flat = p < 0.07 ? Math.sin((p / 0.07) * Math.PI) * 0.4 : 0,
      far = g.k < 1 ? Math.min(0.32, (1 - g.k) * 0.9) : 0,
      a = Math.atan2(dy, dx);
    for (const f of g.load) {
      const x = lerp(m.x, f.x, g.k),
        y = lerp(m.y, f.y, g.k),
        z = f.size * (0.5 + 0.5 * Math.min(1, g.k * 1.8));
      if (!g.q.hero) {
        drawFly(c, f.id, x, y, z, f.t + g.t, f.rot);
        continue;
      }
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(1 + far - flat, 1 - far * 0.55 + flat);
      c.rotate(f.rot - a);
      drawFly(c, f.id, 0, 0, z, f.t + g.t);
      c.restore();
      // the end of the tongue is wrapped round it
      const r = Math.min(g.w * 1.5, z * 0.34);
      oval(c, x - Math.cos(a) * z * 0.24, y - Math.sin(a) * z * 0.24, r * 1.16, r * 1.16);
      c.fillStyle = '#a82a4c';
      c.fill();
      oval(c, x - Math.cos(a) * z * 0.24, y - Math.sin(a) * z * 0.24, r * 0.84, r * 0.84);
      c.fillStyle = '#ff6d8a';
      c.fill();
    }
  }

  /* ---------- little effects ---------- */
  // The moment of contact: a few short strokes, flying apart.
  function smack(x, y, r, big) {
    if (S.smacks.length < 16) S.smacks.push({ x, y, r, big, t: 0, a: Math.random() * 3 });
  }
  function drawSmack(c, s) {
    const life = s.big ? 0.26 : 0.13,
      p = s.t / life,
      e = eOut(p),
      n = s.big ? 11 : 7,
      r0 = s.r * (0.75 + e * (s.big ? 1.5 : 0.8)),
      r1 = r0 + s.r * (s.big ? 1.1 : 0.62) * (1 - p * 0.8);
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = s.a + (i * TAU) / n,
        x = Math.cos(a),
        y = Math.sin(a),
        k = i % 2 ? 1 : 0.82;
      c.moveTo(s.x + x * r0, s.y + y * r0);
      c.lineTo(s.x + x * r1 * k, s.y + y * r1 * k);
    }
    c.lineCap = 'round';
    c.lineWidth = s.r * (s.big ? 0.3 : 0.24) * (1 - p) + 2.2;
    c.strokeStyle = '#0d3a35';
    c.stroke();
    c.lineWidth = s.r * (s.big ? 0.3 : 0.24) * (1 - p);
    c.strokeStyle = s.big ? '#ffe27a' : '#fffdf0';
    c.stroke();
  }
  function pop(x, y, text, o = {}) {
    if (S.pops.length > 34) S.pops.shift();
    const half = Math.min(S.W / 2 - 4, Math.max(26, String(text).length * (o.size || S.U * 0.042) * 0.27 + 6));
    S.pops.push({
      x: clamp(x, half, S.W - half),
      y: Math.max(20, y),
      text,
      t: 0,
      life: o.life || 0.85,
      size: o.size || S.U * 0.042,
      col: o.col || '#fff6d6',
      vy: -S.U * 0.12
    });
  }
  function burst(x, y, n, cols, sp = 1, sz = 1) {
    if (S.calm) n = Math.ceil(n / 3);
    for (let i = 0; i < n && S.bits.length < 260; i++) {
      const a = Math.random() * TAU,
        v = S.U * rnd(0.08, 0.4) * sp;
      S.bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - S.U * 0.1,
        t: 0,
        life: rnd(0.35, 0.8),
        s: S.U * rnd(0.004, 0.0095) * sz,
        col: pick(cols),
        spin: rnd(-9, 9)
      });
    }
  }
  function splash(x, y, size) {
    S.rings.push({ x, y, t: 0, r: size * 0.5 }, { x, y, t: -0.12, r: size * 0.42 });
    burst(x, y, 9, ['#e8fbf2', '#bfe9dc', '#8fd0c0'], 0.8, 1.1);
  }
  function ripple(x, y, r) {
    if (S.rings.length < 40) S.rings.push({ x, y, t: 0, r });
  }
  function say(q, text, name, dur = 1.5) {
    if (!text) return;
    S.says = S.says.filter(s => s.q !== q);
    S.says.push({ q, text, name, t: 0, dur });
  }

  /* ---------- catching ---------- */
  // Everything within reach of a tap, nearest first. Odd flies win ties.
  function near(x, y, r) {
    const a = [];
    for (const f of S.flies) {
      if (f.dead || f.held || (f.leaving && !f.bent)) continue;
      const d = Math.hypot(f.x - x, f.y - y) - f.size * (f.special || f.bent ? 0.7 : 0.45);
      if (d < r) a.push([d - (f.special || f.bent ? r * 0.5 : f.still ? r * 0.2 : 0), f]);
    }
    return a.sort((p, q) => p[0] - q[0]).map(p => p[1]);
  }
  const reach = () => G().derived.radius * clamp(S.U / 520, 0.74, 1.35) * (S.ptr.mouse ? 1 : 1.15) * S.bigFlies;
  function tap(x, y, sweeping) {
    const g = G();
    if (S.egg) return sweeping ? false : tapEgg(x, y);
    if (!sweeping) {
      const w = (S.webAt || []).find(q => Math.hypot(q.x - x, q.y - y) < Math.max(22, q.r * 1.5));
      if (w) {
        openWeb(w);
        return true;
      }
    }
    for (const fn of hooks.touch) if (fn(x, y, reach(), 'tap')) return true;
    const hits = near(x, y, reach());
    if (hits.length) {
      if (hits[0].bent) return dodge(hits[0]);
      if (g.canLick()) {
        // whatever was behind it feels it as well
        if (!sweeping) for (const fn of hooks.poke) fn(x, y, true);
        return snap(hits[0]);
      }
      if (!sweeping) g.emit('noTongue'); // nothing to catch it with, so whoever is behind it has the tap
    }
    if (sweeping) return false;
    // Somebody got there half a second before you. Nobody could have aimed at that, so there was another one behind it.
    const ghost = g.canLick() && (S.ghosts || []).find(q => S.t - q.t < 0.5 && Math.hypot(q.f.x - x, q.f.y - y) < reach() + q.f.size * 0.45);
    if (ghost) {
      S.ghosts = S.ghosts.filter(q => q !== ghost);
      const f = newFly('fly', { x: ghost.f.x, y: ghost.f.y, grow: 1, look: ghost.f.look });
      S.flies.push(f);
      return snap(f);
    }
    if (S.parcel) {
      const [px, py, z] = parcelAt();
      if (Math.hypot(x - px, y - py + z * 0.5) < Math.max(24, z * 0.75)) {
        g.emit('parcel');
        return true;
      }
    }
    const u = Math.min(S.W, S.H * 1.15);
    if (!S.moon.gone && Math.hypot(x - S.moon.x * S.W, y - S.moon.y * S.H) < S.moon.r * u * 1.15) {
      g.emit('moonTap');
      return true;
    }
    const m = S.mumAt;
    if (m && Math.abs(x - m.x) < m.size * 0.6 && y > m.y - m.size && y < m.y + 6) {
      say(m, pick(TE.text.MUM.filter(q => !q[1] || q[1](g.state, g.derived)))[0], 'Your mother', 2.4);
      TE.audio.sfx('ribbit', { id: g.state.mum.body });
      g.state.life.pets++;
      return true;
    }
    const q = toadAt(x, y);
    if (q) {
      touchToad(q, x, y);
      return true;
    }
    for (const fn of hooks.poke) if (fn(x, y, false)) return true;
    if (y < S.H * (S.hz + 0.1) && g.canLick()) {
      shoot(S.hero, { x, y, dead: true, air: true });
      TE.audio.sfx('miss');
      if (!G().state.flags.air) {
        G().state.flags.air = 1;
        g.emit('air');
      }
    } else {
      ripple(x, y, S.U * 0.05);
      TE.audio.sfx('tick');
    }
    return false;
  }
  const tagOf = (type, n) => (TE.data.SPECIAL[type] && TE.data.SPECIAL[type].tag) || (type === 'dragon' && n <= 1 ? 'too soon' : '');
  // One fly, and as many more nearby as your tongue has learned to bounce on to.
  function chainFrom(first) {
    const taken = [first];
    let from = first;
    first.held = true;
    for (let i = 0; i < G().derived.bounce; i++) {
      let best = null,
        bd = S.U * 0.32;
      for (const f of S.flies) {
        if (f.dead || f.held || f.special || f.bent) continue;
        const d = Math.hypot(f.x - from.x, f.y - from.y);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      if (!best) break;
      best.held = true;
      taken.push(best);
      from = best;
    }
    return taken;
  }
  // The moment of the touch. It is counted here, and nowhere else; onto() hangs it on whatever tongue touched it.
  function touch(taken, onto, held) {
    const g = G(),
      first = taken[0];
    let sum = 0,
      crit = false,
      still = false,
      streak = 0;
    for (const f of taken) {
      const res = g.catchFly(f.special ? f.type : 'fly', f.uid, f.daze ? 2 : f.still ? 1 : 0, f !== first);
      f.held = false;
      if (!res) {
        f.vx = (f.x < S.W / 2 ? 1 : -1) * rnd(0.6, 1.1) * S.U; // sideways, so that it does not hide behind the counter
        f.vy = rnd(-0.2, 0.3) * S.U;
        f.hurt = 0.25;
        smack(f.x, f.y, f.size * 0.5);
        burst(f.x, f.y, 4, ['#fff', '#ffd76b']);
        TE.audio.sfx('knock');
        continue;
      }
      const big = f.special;
      streak = res.streak || streak;
      onto(f, big ? 2 : res.crit ? 1 : 0);
      smack(f.x, f.y, f.size * (big ? 0.62 : 0.55), big || res.crit);
      if (!big) {
        sum += res.n;
        crit = crit || res.crit;
        still = still || res.still;
        burst(f.x, f.y, 2, ['#e8fbf2', '#bfe9dc'], 0.7);
        continue;
      }
      const said = tagOf(f.type, res.n);
      if (res.n > 0) {
        pop(f.x, f.y - f.size * 0.5, said || '+' + TE.fmt(res.n), { size: S.U * 0.074, col: '#ffe27a', life: 1.6 });
        TE.moments.stream(f.x, f.y, 14);
      } else pop(f.x, f.y, 'it did not', { size: S.U * 0.04 });
      burst(f.x, f.y, 18, ['#ffe27a', '#fff6d6', '#9be7d2'], 1.5, 1.5);
      TE.audio.sfx('gold');
      if (!S.calm) S.stop = 0.06;
    }
    if (sum) tell(first, sum, { crit, still, streak, held });
    TE.audio.sfx('lick', { streak: g.state.streak.n, pan: (first.x / S.W) * 1.2 - 0.6 });
  }
  // One number for each lick, however many flies were on it.
  function tell(f, n, o) {
    const size = S.U * (o.still ? 0.052 : 0.04 + Math.min(0.014, o.streak * 0.0005)),
      col = o.crit ? '#ffb3c2' : o.still ? '#d6f7c0' : '#fff6d6',
      x = f.x,
      y = Math.max(f.y - f.size * 0.4, S.hudH + size);
    pop(x, y, '+' + TE.fmt(n), { size: o.crit ? size * 1.25 : size, col, life: 0.85 });
  }

  // The hero's tongue goes for one fly, then bounces on to as many more as it has learned to.
  function snap(first) {
    const taken = chainFrom(first);
    shoot(S.hero, first, {
      w: 1 + Math.min(1, G().derived.bounce * 0.07),
      chain: taken.slice(1),
      onHit(tongue) {
        touch(taken, (f, heavy) => {
          stick(tongue, f);
          if (!heavy) return;
          tongue.hold = Math.max(tongue.hold, heavy > 1 ? 0.11 : 0.05);
          if (heavy > 1) tongue.feast = true;
        });
      }
    });
    return true;
  }

  /* ---------- holding: one long lick ---------- */
  // Hold, and the tongue stays out at your finger, and whatever it touches sticks to it. It comes home when it is full, when you
  // let go, or when the first fly has been stuck there for a while. Then it goes out again.
  const LONG = { wait: 1.2, home: 0.17, rest: 0.09 };
  const plain = f => !(f.dead || f.held || f.special || f.bent || f.leaving || f.past);
  function uncoil() {
    const q = S.hero,
      m = mouthOf(q),
      was = S.tongues.find(o => o.q === q && !o.over && !o.solo),
      w = (S.whip = { m, x: m.x, y: m.y, vx: 0, vy: 0, cx: m.x, cy: m.y, ux: 0, uy: 0, on: [], t: 0, first: -1, home: -1, hitAt: -9, stuckAt: -9 });
    if (was) {
      // the one that is out already will do
      if (!was.hit && was.onHit) was.onHit(was);
      was.over = true;
      w.x = was.x;
      w.y = was.y;
      w.cx = (m.x + w.x) / 2;
      w.cy = (m.y + w.y) / 2;
      w.on = was.load.map(f => ({ id: f.id, x: f.x, y: f.y, size: f.size, t: 0.05, seed: f.t, paid: true }));
      if (w.on.length) w.first = 0;
    }
    return w;
  }
  // How close to the tip a fly has to be.
  const stickAt = () => reach() * 0.76;
  function stepLong(dt, held) {
    const q = S.hero,
      g = G(),
      D = g.derived;
    S.longIn = (S.longIn || 0) - dt;
    let w = S.whip;
    if (!w) {
      if (!held || S.longIn > 0) return;
      w = uncoil();
    }
    const m = (w.m = mouthOf(q));
    w.t += dt;
    for (const b of w.on) b.t += dt;
    q.busy = 0.05;
    q.aimAt = { x: w.x, y: w.y, t: S.t + 0.2 };
    if (!S.calm) q.leanTo = clamp((w.x - q.x) / S.U, -1, 1) * 0.17;
    if (w.home < 0) {
      if (w.first >= 0) w.first += dt;
      if (!held || w.on.length >= D.room || w.first > LONG.wait) reel(w);
    }
    if (w.home >= 0) {
      const k = Math.pow(Math.min(1, (w.home += dt) / LONG.home), 2),
        [x, y, cx, cy] = w.from;
      w.x = lerp(x, m.x, k);
      w.y = lerp(y, m.y, k);
      w.cx = lerp(cx, m.x, k);
      w.cy = lerp(cy, m.y, k);
      if (k >= 1) haul(w);
      return;
    }
    // where it is going: your finger, or if there is no finger the nearest fly
    let gx = S.ptr.x,
      gy = S.ptr.y - (S.ptr.mouse ? 0 : S.U * 0.05);
    if (S.keyHeld) {
      let best = null,
        bd = 1e9;
      for (const f of S.flies) {
        if (f.dead || f.held || f.leaving || f.bent) continue;
        const d = Math.hypot(f.x - w.x, f.y - w.y) * (f.special ? 0.3 : 1);
        if (d < bd) {
          bd = d;
          best = f;
        }
      }
      if (!w.at) w.at = [w.x, w.y];
      if (best) {
        const dx = best.x - w.at[0],
          dy = best.y - w.at[1],
          d = Math.hypot(dx, dy) || 1,
          s = Math.min(d, S.U * 1.4 * dt);
        w.at[0] += (dx / d) * s;
        w.at[1] += (dy / d) * s;
      }
      [gx, gy] = w.at;
    }
    gx = clamp(gx, 6, S.W - 6);
    gy = clamp(gy, 6, S.H - 6);
    const n = Math.max(1, Math.ceil(dt / 0.01)),
      h = dt / n;
    for (let i = 0; i < n; i++) {
      w.vx += ((gx - w.x) * 900 - w.vx * 54) * h;
      w.vy += ((gy - w.y) * 900 - w.vy * 54) * h;
      w.x += w.vx * h;
      w.y += w.vy * h;
      const mx = (m.x + w.x) / 2,
        my = (m.y + w.y) / 2;
      w.ux += ((mx - w.cx) * 150 - w.ux * (S.calm ? 25 : 14)) * h;
      w.uy += ((my - w.cy) * 150 - w.uy * (S.calm ? 25 : 14)) * h;
      w.cx += w.ux * h;
      w.cy += w.uy * h;
      // it bends like something with a will of its own, but not into a knot
      const bx = w.cx - mx,
        by = w.cy - my,
        far = Math.hypot(bx, by),
        most = Math.hypot(w.x - m.x, w.y - m.y) * (S.calm ? 0.12 : 0.4) + 2;
      if (far > most) {
        w.cx = mx + (bx / far) * most;
        w.cy = my + (by / far) * most;
      }
      if (w.home < 0) stickTo(w, h);
    }
    // the others come to look at what is going on
    if (w.on.length > 3)
      for (const f of S.flies) {
        if (!plain(f) || f.still) continue;
        const dx = w.x - f.x,
          dy = w.y - f.y,
          d = Math.hypot(dx, dy);
        if (d < S.U * 0.3 && d > 1) {
          f.x += (dx / d) * S.U * 0.1 * dt;
          f.y += (dy / d) * S.U * 0.1 * dt;
        }
      }
  }
  function stickTo(w, dt) {
    const g = G(),
      r = stickAt();
    w.stuckAt -= dt;
    if (w.stuckAt > 0) return;
    for (const fn of hooks.touch) if (fn(w.x, w.y, r, 'hold', w)) return;
    let best = null,
      bd = 0;
    for (const f of S.flies) {
      if (f.dead || f.held || (f.leaving && !f.bent)) continue;
      const d = Math.hypot(f.x - w.x, f.y - w.y) - f.size * (f.special || f.bent ? 0.7 : 0.45) - r;
      if (d < bd && !(f.special && S.t - w.hitAt < 0.24)) {
        bd = d;
        best = f;
      }
    }
    if (!best) return;
    if (best.bent) return dodge(best);
    if (best.special) {
      // something odd ends the lick, and rides home on the tip
      w.hitAt = S.t;
      touch([best], (f, heavy) => {
        f.dead = true;
        w.on.unshift({ id: f.look || f.type, x: f.x, y: f.y, size: f.size * 1.1, t: 0, seed: f.t, paid: true });
        w.feast = heavy > 1;
        reel(w);
      });
      return;
    }
    best.dead = true;
    w.on.push({ id: best.look || best.type, x: best.x, y: best.y, size: best.size * best.grow, t: 0, seed: best.t, still: best.daze ? 2 : best.still ? 1 : 0, past: best.past });
    if (w.first < 0) w.first = 0;
    w.stuckAt = 0.032;
    g.holdStreak();
    TE.audio.sfx('bead', { i: w.on.length - 1, pan: (w.x / S.W) * 1.2 - 0.6 });
    if (w.on.length >= g.derived.room) reel(w);
  }
  function reel(w) {
    if (w.home >= 0) return;
    w.home = 0;
    w.from = [w.x, w.y, w.cx, w.cy];
    if (w.on.length) TE.audio.sfx('slurp', { n: w.on.length });
  }
  const WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  // Home, shut, down.
  function haul(w) {
    const q = S.hero,
      g = G(),
      fresh = w.on.filter(b => !b.paid),
      n = w.on.length;
    S.whip = null;
    S.longIn = LONG.rest / Math.max(1, 0.24 / g.derived.sweepEvery);
    q.busy = 0;
    q.sqv += n ? 8 : 4;
    if (!n) return;
    q.gulp = 1;
    q.side = 0;
    q.wings = 1;
    if (w.feast && S.t - (S.feasted || -9) > 1.5) {
      S.feasted = S.t;
      q.side = -1;
      q.gulps = [1, 0];
    }
    if (n > 5 || w.feast) {
      q.puffTo = Math.min(0.75, 0.3 + n * 0.04);
      q.puffT = w.feast ? 0.75 : 0.18;
    }
    TE.audio.sfx('glp', { big: n > 5 || w.feast });
    if (!fresh.length) return;
    const r = g.catchString(fresh.map(b => b.still));
    if (!r) return;
    let tall = 0;
    for (const h of q.hats) tall += TE.toads.HAT_TALL[h] || 24;
    const top = Math.max(q.y - q.size * (1.05 + tall / 100), S.hudH + S.U * 0.1),
      size = S.U * Math.min(0.074, 0.042 + 0.0024 * r.count);
    pop(q.x, top, '+' + TE.fmt(r.n), { size, col: r.crit ? '#ffd35a' : '#fff6d6', life: 1 });
    if (r.count > 4 && (r.best || S.t - (S.boastAt || -9) > 8)) {
      S.boastAt = S.t;
      pop(q.x, top - size * 1.05, `${WORD[r.count] || r.count} at once`, { size: S.U * 0.05, col: '#ffe27a', life: 1.4 });
    }
    if (r.count > 6) TE.moments.stream(q.x, q.y - q.size * 0.5, Math.min(10, Math.round(r.count * 0.6)));
  }
  // Where something stuck to the tongue is: they queue up behind the tip, taking sides.
  function onTongue(w, b, i) {
    const L = Math.hypot(w.x - w.m.x, w.y - w.m.y) || 1,
      t = clamp(1 - (i * S.U * 0.019 + S.U * 0.003) / L, 0.06, 1),
      u = 1 - t,
      x = u * u * w.m.x + 2 * u * t * w.cx + t * t * w.x + Math.sin(i * 2.4) * S.U * 0.011,
      y = u * u * w.m.y + 2 * u * t * w.cy + t * t * w.y + Math.cos(i * 2.4) * S.U * 0.011,
      k = clamp(b.t / 0.05, 0, 1);
    return [lerp(b.x, x, k), lerp(b.y, y, k)];
  }
  function drawLong(c) {
    const w = S.whip;
    if (!w) return;
    tonguePath(
      c,
      S.U * 0.0145 * clamp(S.hero.size / (S.U * 0.23), 0.8, 1.2),
      () => {
        c.beginPath();
        c.moveTo(w.m.x, w.m.y);
        c.quadraticCurveTo(w.cx, w.cy, w.x, w.y);
      },
      w.x,
      w.y
    );
    for (let i = w.on.length - 1; i >= 0; i--) {
      const b = w.on[i],
        [x, y] = onTongue(w, b, i),
        shy = Math.hypot(x - w.m.x, y - w.m.y) < S.hero.size * 0.12 ? 0.7 : 1;
      drawFly(c, b.id, x, y, b.size * 0.9 * shy, S.t + b.seed, Math.sin(i * 1.7) * 0.9, 0.15 + 0.2 * Math.sin(S.t * 30 + i));
    }
  }
  // The circle that counts as touching yourself. Inside it, a press is a poke, a tickle or a stroke. Dragged out of it, it is your tongue.
  const onSelf = (x, y) => !!S.hero && Math.hypot(x - S.hero.x, y - (S.hero.y - S.hero.size * 0.45)) < S.hero.size * 0.62;
  const feetOf = q => 0.33 + 0.0082 * Math.max(...(LOOKS[q.id].torso || [[50]]).map(p => p[0])), // how far out they go
    tallOf = q => (q.hats || []).reduce((n, h) => n + (TE.toads.HAT_TALL[h] || 24), 0); // how high the hats go, in its own units
  function toadAt(x, y) {
    const list = [...S.toads, S.hero].sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || b.v - a.v);
    for (const q of list)
      if (q && !(sunk(q) && y < q.y - q.size + sunk(q))) { // the water above somebody asleep in the mud is only water
        const p = place(q),
          low = q.id === 'surinam' ? 0.28 : 0.1; // she lies flat
        if (Math.abs(x - p.x) < q.size * 0.55 && y > p.y - q.size && y < p.y + q.size * low) return q;
        if (!q.hero) continue;
        // your hats are part of you, and so are your feet
        if (Math.abs(x - p.x) < q.size * 0.42 && y <= p.y - q.size && y > p.y - q.size * (1.06 + tallOf(q) / 100)) return q;
        if (Math.abs(x - p.x) < q.size * feetOf(q) && y > p.y - q.size * 0.2 && y < p.y + q.size * low) return q;
      }
    return null;
  }
  function touchToad(q, x, y) {
    const g = G(),
      id = q.id;
    if (id === 'wood' && !q.hero && g.state.ice >= 1) {
      if (g.thaw()) return;
    }
    for (const fn of hooks.toad) if (fn(q, x, y)) return;
    if (!g.canLick() && !q.hero && g.cheer(id)) {
      TE.audio.sfx('ribbit', { id, deg: q.deg, pan: q.u * 1.4 - 0.7 });
      hop(q, 1);
      say(q, 'oh, thank you', q.name);
      return;
    }
    hop(q, 0.8);
    q.sqv = -5;
    q.happy = 0.5;
    q.puffTo = 1;
    q.puffT = 0.25;
    TE.audio.sfx('ribbit', { id, deg: q.deg, pan: q.u * 1.4 - 0.7 }); // deg: everybody has a note of their own (answers.js)
    const T = TE.text;
    say(q, pick((Math.random() < 0.55 && T.PETS[id]) || T.PET), q.name);
    g.emit('pet', q);
  }

  function openWeb(w) {
    const r = G().unwrap(w.i);
    if (!r) return;
    burst(w.x, w.y, 20, ['#ffffff', '#ffe27a', '#ff8aa3'], 1.3, 1.4);
    pop(w.x + S.U * 0.05, w.y, r.n ? tagOf(r.type, r.n) || '+' + TE.fmt(r.n) : 'it did not', { size: S.U * 0.055, col: '#ffe27a', life: 1.3 });
    TE.audio.sfx('gold');
  }
  // Between lives there is only an egg, and it needs a bit of help.
  function enterEgg(kind) {
    S.egg = { n: 0, wob: 0, t: 0 };
    S.eggKind = kind;
    S.only = true;
    S.tongues = [];
    S.gliders = [];
    S.says = [];
  }
  function leaveEgg() {
    S.egg = null;
    S.only = false;
  }
  function tapEgg(x, y) {
    const e = S.egg,
      q = S.hero;
    if (Math.hypot(x - q.x, y - (q.y - S.U * 0.1)) > S.U * 0.2) {
      ripple(x, y, S.U * 0.04);
      return false;
    }
    e.n++;
    e.wob = 1;
    TE.audio.sfx('plop', { size: 0.8 + e.n * 0.2 });
    burst(q.x, q.y - S.U * 0.12, 7, ['#dff5ea', '#ffffff', '#bfe9dc'], 0.9, 1.2);
    if (e.n >= 3) setTimeout(() => G().emit('crack'), 220);
    return true;
  }
  function drawEgg(c, U) {
    const e = S.egg,
      q = S.hero,
      r = U * 0.125,
      x = q.x,
      y = q.y - r * 0.86,
      w = Math.sin(S.t * 34) * e.wob * 0.12,
      L = LOOKS[S.eggKind] || LOOKS.you,
      k = 1 + Math.sin(S.t * 1.7) * 0.02 + e.wob * 0.06;
    c.save();
    c.translate(x, y);
    c.rotate(w);
    c.scale(k, 2 - k);
    oval(c, 0, 0, r, r);
    c.fillStyle = 'rgba(222,244,232,.5)';
    c.fill();
    c.lineWidth = r * 0.05;
    c.strokeStyle = 'rgba(245,255,250,.85)';
    c.stroke();
    c.rotate(S.t * 0.5 + e.n * 1.2);
    const wag = Math.sin(S.t * 6) * r * 0.1;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-r * 0.1, r * 0.12);
    c.quadraticCurveTo(r * 0.5, r * 0.5 + wag, r * 0.56, -r * 0.12 + wag);
    c.lineWidth = r * 0.26;
    c.strokeStyle = L.dark;
    c.stroke();
    oval(c, -r * 0.2, -r * 0.04, r * 0.4, r * 0.33, 0.3);
    c.fillStyle = L.skin;
    c.fill();
    c.lineWidth = r * 0.05;
    c.strokeStyle = L.ink;
    c.stroke();
    for (const d of [-1, 1]) {
      oval(c, -r * 0.34 + d * r * 0.1, -r * 0.12 - d * r * 0.08, r * 0.085, r * 0.085);
      c.fillStyle = L.ink;
      c.fill();
      oval(c, -r * 0.32 + d * r * 0.1, -r * 0.15 - d * r * 0.08, r * 0.03, r * 0.03);
      c.fillStyle = '#fff';
      c.fill();
    }
    c.rotate(-S.t * 0.5 - e.n * 1.2);
    c.beginPath();
    c.ellipse(r * 0.38, -r * 0.5, r * 0.26, r * 0.13, 0.7, 0, TAU);
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fill();
    if (e.n)
      for (let i = 0; i < e.n * 2; i++)
        line(
          c,
          [
            [Math.cos(i * 2.4) * r * 0.96, Math.sin(i * 2.4) * r * 0.96],
            [Math.cos(i * 2.4 + 0.2) * r * 0.7, Math.sin(i * 2.4 + 0.2) * r * 0.7],
            [Math.cos(i * 2.4) * r * 0.5, Math.sin(i * 2.4) * r * 0.5]
          ],
          r * 0.03,
          'rgba(255,255,255,.9)'
        );
    c.restore();
  }

  // Susan. She came with the pond. She keeps the odd flies you miss.
  function susan(c, W, H, U) {
    const s = G().state;
    S.webAt = [];
    if (!s.flags.susan || S.only) return;
    const cx = 0,
      cy = S.hz * H * 0.7,
      R = U * 0.17,
      n = G().derived.webSlots;
    c.lineWidth = Math.max(1, U * 0.0022);
    c.strokeStyle = 'rgba(245,252,250,.62)';
    const ang = i => -1.15 + i * 0.46;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(ang(i)) * R, cy + Math.sin(ang(i)) * R);
    }
    for (let k = 1; k < 5; k++)
      for (let i = 0; i < 5; i++) {
        const r = (R * k) / 4.6,
          a = ang(i),
          b = ang(i + 1);
        c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        c.quadraticCurveTo(cx + Math.cos((a + b) / 2) * r * 0.9, cy + Math.sin((a + b) / 2) * r * 0.9, cx + Math.cos(b) * r, cy + Math.sin(b) * r);
      }
    c.stroke();
    const at = [
      [0.115, -0.05],
      [0.135, 0.035],
      [0.07, 0.085],
      [0.055, -0.095],
      [0.15, -0.115]
    ];
    for (let i = 0; i < n && i < at.length; i++) {
      const w = s.web[i];
      if (!w) continue;
      const x = cx + at[i][0] * U,
        y = cy + at[i][1] * U + Math.sin(S.t * 1.5 + i) * U * 0.003,
        r = U * 0.03;
      S.webAt.push({ x, y, r, i });
      c.beginPath();
      c.arc(x, y, r * 1.35, 0, TAU);
      c.fillStyle = 'rgba(255,240,170,.22)';
      c.fill();
      drawFly(c, w.type, x, y, r * 1.9, 0, Math.sin(S.t * 5 + i) * 0.12, 0.1);
      oval(c, x, y, r, r * 0.92);
      c.fillStyle = 'rgba(248,252,252,.42)';
      c.fill();
      for (let k = 0; k < 4; k++)
        line(
          c,
          [
            [x - r, y - r * 0.5 + k * r * 0.36],
            [x, y - r * 0.3 + k * r * 0.36],
            [x + r, y - r * 0.55 + k * r * 0.36]
          ],
          r * 0.09,
          'rgba(255,255,255,.85)'
        );
    }
    const P = S.spider || {}, // she may be busy (answers.js)
      x0 = cx + U * 0.062 + Math.sin(S.t * 0.6) * U * 0.008,
      y0 = cy - U * 0.012 + Math.sin(S.t * 1.1) * U * 0.006,
      x = x0 + (P.x || 0),
      y = y0 + (P.y || 0),
      r = U * 0.02,
      leg = (d, i, w = 0) => {
        // w: how far this one is up to her face
        const a = -0.7 + i * 0.46;
        line(
          c,
          [
            [x, y],
            [x + d * Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.5 - r * 0.7],
            [x + d * lerp(Math.cos(a) * r * 2.5, r * 0.28, w), y + lerp(Math.sin(a) * r * 2.3 + r * 0.3, -r * (1 - 0.8 * (P.rub || 0)), w)]
          ],
          r * 0.2,
          '#2a2230'
        );
      };
    if (P.y > 1) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x, y);
      c.lineWidth = Math.max(1, U * 0.0022);
      c.strokeStyle = 'rgba(245,252,250,.8)';
      c.stroke();
    }
    for (const d of [-1, 1]) for (let i = P.wipe ? 1 : 0; i < 4; i++) leg(d, i);
    oval(c, x, y + r * 0.5, r * 1.05, r * 1.1);
    c.fillStyle = '#4b3b57';
    c.fill();
    oval(c, x + r * 0.3, y + r * 0.1, r * 0.3, r * 0.2, -0.4);
    c.fillStyle = 'rgba(255,255,255,.3)';
    c.fill();
    oval(c, x, y - r * 0.5, r * 0.74, r * 0.66);
    c.fillStyle = '#5d4a6b';
    c.fill();
    for (const d of [-1, 1]) {
      oval(c, x + d * r * 0.3, y - r * 0.55, r * 0.25, r * (P.shut ? 0.05 : 0.27));
      c.fillStyle = P.shut ? '#1a141f' : '#fff';
      c.fill();
      if (P.shut) continue;
      oval(c, x + d * r * 0.26 + r * 0.05, y - r * 0.53, r * 0.12, r * 0.14);
      c.fillStyle = '#1a141f';
      c.fill();
    }
    if (P.wipe) for (const d of [-1, 1]) leg(d, 0, P.wipe);
    S.susanAt = [x, y, r * 2.4];
  }

  // Once your tongue is as long as it is wide, the Moon notices. Then it starts trying things.
  function moonFace(c, W, H, U) {
    if (S.moon.gone) return;
    const D = G().derived,
      act = S.moon.act,
      u = Math.min(W, H * 1.15),
      x = S.moon.x * W,
      y = S.moon.y * H,
      r = S.moon.r * u;
    if (D.reach < 3474800 && !act) return;
    if (act === 'off') {
      oval(c, x, y, r, r);
      c.fillStyle = '#12313c';
      c.fill();
      c.lineWidth = r * 0.04;
      c.strokeStyle = 'rgba(200,225,220,.25)';
      c.stroke();
    }
    if (act === 'back') {
      oval(c, x, y, r, r);
      c.fillStyle = '#e9ddb4';
      c.fill();
      c.lineWidth = r * 0.04;
      c.strokeStyle = '#b9a97a';
      c.stroke();
      c.save();
      c.translate(x, y);
      c.rotate(-0.12);
      c.fillStyle = '#fffdf2';
      c.fillRect(-r * 0.62, -r * 0.36, r * 1.24, r * 0.72);
      c.lineWidth = r * 0.03;
      c.strokeStyle = '#8f7f52';
      c.strokeRect(-r * 0.62, -r * 0.36, r * 1.24, r * 0.72);
      c.fillStyle = '#5a4d2b';
      c.textAlign = 'center';
      c.font = `800 ${r * 0.27}px "Baloo 2",sans-serif`;
      c.fillText('DO NOT', 0, -r * 0.04);
      c.fillText('LICK', 0, r * 0.25);
      c.restore();
      return;
    }
    const m = S.hero,
      blink = Math.sin(S.t * 0.9) > 0.975 || (act === 'off' && Math.sin(S.t * 2.1) > 0.6);
    for (const e of [-0.27, 0.14]) {
      const ex = x + e * r,
        ey = y - r * 0.28,
        z = r * 0.1;
      if (blink)
        line(
          c,
          [
            [ex - z, ey],
            [ex, ey + z * 0.4],
            [ex + z, ey]
          ],
          r * 0.035,
          act === 'off' ? '#e9f4dc' : '#7d6d45'
        );
      else {
        oval(c, ex, ey, z, z);
        c.fillStyle = '#fffef6';
        c.fill();
        const dx = m.x - ex,
          dy = m.y - ey,
          q = Math.hypot(dx, dy) || 1;
        oval(c, ex + (dx / q) * z * 0.4, ey + (dy / q) * z * 0.4, z * 0.5, z * 0.5);
        c.fillStyle = '#3a3220';
        c.fill();
      }
    }
    if (act === 'lamp') {
      c.beginPath();
      c.moveTo(x - r * 0.62, y - r * 1.25);
      c.lineTo(x + r * 0.62, y - r * 1.25);
      c.lineTo(x + r * 1.12, y - r * 0.34);
      c.quadraticCurveTo(x, y - r * 0.14, x - r * 1.12, y - r * 0.34);
      c.closePath();
      c.fillStyle = '#f2a65a';
      c.fill();
      c.lineWidth = r * 0.05;
      c.strokeStyle = '#8f4f1e';
      c.stroke();
      for (let i = -3; i < 4; i++)
        line(
          c,
          [
            [x + i * r * 0.3, y - r * 0.2 - Math.abs(i) * r * 0.03],
            [x + i * r * 0.3, y - r * 0.08]
          ],
          r * 0.03,
          '#ffd9a0'
        );
    }
    if (act === 'cloud') {
      c.beginPath();
      smooth(c, [
        [x - r * 1.5, y + r * 0.5],
        [x - r * 1.1, y - r * 0.1],
        [x - r * 0.4, y - r * 0.3],
        [x + r * 0.2, y - r * 0.62],
        [x + r * 0.9, y - r * 0.2],
        [x + r * 1.5, y + r * 0.42],
        [x, y + r * 0.7]
      ]);
      c.fillStyle = '#dfeeea';
      c.fill();
    }
  }

  // You can pick them up. They let you. You can put one on top of another. They let you do that too.
  const GRIP = { goliath: 1, spadefoot: 1, purple: 1, surinam: 1 };
  function lift(q) {
    if (!q || q.hero || q.dropY || q.home || GRIP[q.id]) return;
    q.up = { x: q.x, y: q.y, vx: 0 };
    q.on = null;
    S.carry = q;
    S.says = S.says.filter(s => s.q !== q);
    say(q, pick(['oh', 'up', 'hello', 'all right', 'I was sitting there', 'higher', 'is this about the noise']), q.name, 1.6);
    TE.audio.sfx('ribbit', { id: q.id });
    G().state.quiet = 0;
  }
  const letGo = () => {
    putDown();
    S.grab = null;
    S.ptr.down = false;
  };
  function putDown() {
    const q = S.carry;
    if (!q) return;
    S.carry = null;
    const x = q.up.x,
      y = q.up.y;
    let best = null,
      bd = S.U * 0.13;
    for (const o of [...S.toads, S.hero, ...(S.cowSeat ? [S.cowSeat] : [])]) {
      if (o === q || o.dropY || (GRIP[o.id] && o.id !== 'goliath') || riders(o) > 3 || below(o, q)) continue;
      const top = topOf(o),
        d = Math.hypot(x - top.x, y - top.y);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    if (best && best.cow && !riders(best)) {
      q.on = best;
      q.up = null;
      q.sqv = 8;
      G().emit('onCow', q);
    } else if (best) {
      let o = best,
        r;
      while ((r = S.toads.find(t => t.on === o))) o = r;
      q.on = o;
      q.up = null;
      q.sqv = 8;
      o.sqv = 7;
      TE.audio.sfx('ribbit', { id: o.id });
      say(o, pick(['ok', 'fine', 'you are heavy', 'nobody asked me', 'this is new', 'can you see anything']), o.name, 1.5);
      if (!G().state.flags.stack) {
        G().state.flags.stack = 1;
        G().emit('stacked');
      }
    } else {
      if (S.susanAt && Math.hypot(x - S.susanAt[0], y - S.susanAt[1]) < S.U * 0.15) G().emit('inWeb', q);
      q.home = { x: x - q.x, y: y - q.y, t: 0, d: clamp((Math.hypot(x - q.x, y - q.y) / S.U) * 0.6, 0.2, 0.5) };
      q.up = null;
    }
  }
  const topOf = o => {
      const p = place(o);
      return { x: p.x, y: p.y - o.size * 0.84 };
    },
    riders = o => {
      let n = 0,
        r = o;
      while ((r = S.toads.find(t => t.on === r))) n++;
      return n;
    },
    below = (o, q) => {
      for (let r = o, i = 0; r && i < 9; r = r.on, i++) if (r === q) return true;
      return false;
    };
  // Where a toad really is just now: in your hand, on somebody's head, or in its own place.
  function place(q) {
    if (q.away) return q.away;
    if (q.up) return { x: q.up.x, y: q.up.y };
    if (q.home) {
      const k = q.home.t / q.home.d;
      return { x: q.x + q.home.x * (1 - k), y: q.y + q.home.y * (1 - k * k) - Math.sin(k * Math.PI) * S.U * 0.08 };
    }
    if (q.on) {
      if (q.on !== S.hero && q.on !== S.cowSeat && !S.toads.includes(q.on)) {
        q.on = null;
        return q;
      }
      const p = place(q.on);
      let tall = 0;
      if (q.on.hero) for (const h of q.on.hats) tall += TE.toads.HAT_TALL[h] || 24;
      return { x: p.x, y: p.y + q.on.dropY - q.on.hop - q.on.size * (0.8 + tall / 100 - Math.max(0, q.on.sq) * 0.16) };
    }
    return q;
  }

  // One fly will not be caught. Not today.
  function bringBent() {
    S.bent = newFly('fly', { bent: true, x: -20, y: S.H * 0.3, size: S.U * 0.07 });
    S.bent.wx = S.W * 0.42;
    S.bent.wy = S.H * 0.3;
    S.bent.until = S.t + 14;
    S.flies.push(S.bent);
  }
  function dodge(f) {
    if (f.leaving) return false;
    const x = f.x,
      y = f.y;
    f.leaving = true;
    f.vx = S.U * 1.6;
    f.vy = -S.U * 1.2;
    f.wx = S.W * 0.96;
    f.wy = -S.H * 0.3;
    f.flee = 5;
    shoot(S.hero, { x, y, dead: true });
    TE.audio.sfx('miss');
    setTimeout(() => G().emit('bentGone', true), 500);
    return true;
  }

  // A toad you own catches something by itself. n is how many flies it was worth.
  function autoLick(id, n) {
    if (S.leaving) return;
    const O = S.owed;
    O[id] = (O[id] || 0) + n;
    if (id === 'you' && S.whip) return;
    const list = id === 'you' ? [S.hero] : S.toads.filter(q => q.id === id && q.busy <= 0 && !q.dropY);
    if (id === 'flying') {
      O[id] = 0;
      return;
    }
    if (!list.length || S.tongues.length > (S.calm ? 8 : 24)) return;
    const q = pick(list);
    if ((S.lickBank || 0) < 1) return; // a steady patter of tongues, however rich the pond is
    if (NO_TONGUE[id]) {
      if (Math.random() < 0.25) {
        q.sqv += 3;
        O[id] = 0;
      }
      return;
    }
    let best = null,
      bd = 1e9,
      free = 0;
    const px = S.ptr.in || S.t - (S.tapT || -9) < 2 ? S.ptr : null;
    for (const f of S.flies) {
      if (f.dead || f.held || f.special || f.bent || f.still || f.grow < 0.7) continue;
      free++;
      if (px && Math.hypot(f.x - px.x, f.y - px.y) < S.U * 0.17) continue;
      const d = Math.hypot(f.x - q.x, f.y - q.y) * rnd(0.7, 1.3);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    if (!best || free <= Math.max(6, (S.want || 10) * 0.62)) return;
    S.lickBank--;
    S.earned = (S.earned || 0) + O[id];
    O[id] = 0;
    best.held = true;
    S.ghosts = (S.ghosts || []).filter(q => S.t - q.t < 0.5);
    S.ghosts.push({ f: best, t: S.t });
    shoot(q, best, {
      w: 0.85,
      onHit(tongue) {
        stick(tongue, best);
        // a few numbers that can be read, and not a great many that cannot
        if (S.earned && S.t - (S.toldAt || 0) > 0.34) {
          S.toldAt = S.t;
          pop(best.x, best.y - best.size * 0.4, '+' + TE.fmt(S.earned), { size: S.U * 0.031, col: '#dff2d8', life: 0.75 });
          S.earned = 0;
        }
        TE.audio.sfx('tiny', { pan: q.u * 1.4 - 0.7 });
      }
    });
  }
  function bigCroak() {
    S.big = 1.1;
    S.shake = S.calm ? 0 : 1;
    for (const q of [S.hero, ...S.toads]) {
      q.puffTo = 1;
      q.puffT = 0.75;
      q.sqv = 5;
    }
    const m = mouthOf(S.hero);
    for (let i = 0; i < 4; i++) S.waves.push({ x: m.x, y: m.y, t: -i * 0.13 });
    TE.audio.sfx('croak');
    const shooters = [S.hero, ...S.toads].filter(q => !NO_TONGUE[q.id] && !q.dropY);
    S.flies
      .filter(f => !f.dead && !f.held && !f.special && !f.bent)
      .forEach((f, i) => {
        f.held = true;
        setTimeout(
          () =>
            shooters.length
              ? shoot(pick(shooters), f, {
                  onHit(tongue) {
                    stick(tongue, f);
                    smack(f.x, f.y, f.size * 0.5);
                  }
                })
              : (f.dead = true),
          90 + i * 16
        );
      });
  }
  // A few things happen a moment later. Counted in the pond's own time.
  const after = (secs, fn) => S.later.push({ t: S.t + secs, fn });
  // From now on they all catch twice as much. So they do it twice, all together.
  function volley(id) {
    const list = S.toads.filter(q => q.id === id && !q.dropY && !q.up && !q.home).sort((a, b) => a.x - b.x);
    if (!list.length || S.big > 0 || S.leaving) return false;
    const wait = Math.max(0, (S.volleyAt || 0) - S.t);
    if (wait > 1.4) return true; // two are waiting already, and that is enough
    S.volleyAt = S.t + wait + 1.15;
    after(wait, () => {
      const x = list.reduce((a, q) => a + q.x, 0) / list.length,
        y = Math.min(...list.map(q => place(q).y - q.size));
      pop(x, Math.max(y, S.hudH + S.U * 0.07), '×2', { size: S.U * 0.085, col: '#ffe27a', life: 1.5 });
    });
    for (let r = 0; r < (S.calm ? 1 : 2); r++) {
      list.forEach((q, i) =>
        after(wait + r * 0.42 + i * 0.035, () => {
          q.sqv = -8;
          q.puffTo = 0.8;
          q.puffT = 0.15;
          TE.audio.sfx('voice', { id, up: r, i, pan: q.u * 1.4 - 0.7 });
        })
      );
      after(wait + 0.26 + r * 0.42, () => {
        for (const q of list) strike(q);
      });
    }
    return true;
  }
  // One toad, one fly, now. If there is no fly to be had, there is one after all.
  function strike(q) {
    if (NO_TONGUE[q.id]) return hop(q, 0.8);
    let best = null,
      bd = S.U * 0.7;
    for (const f of S.flies) {
      if (f.dead || f.held || f.special || f.bent || f.leaving || f.still || f.grow < 0.6) continue;
      const d = Math.hypot(f.x - q.x, f.y - q.y);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    if (!best) S.flies.push((best = newFly('fly', { x: q.x + rnd(-0.13, 0.13) * S.U, y: Math.max(q.y - rnd(0.27, 0.4) * S.U, S.H * 0.12), grow: 0.8 })));
    best.held = true;
    shoot(q, best, {
      w: 0.95,
      onHit(tongue) {
        stick(tongue, best);
        smack(best.x, best.y, best.size * 0.5);
      }
    });
  }
  function crackIce(n) {
    for (const q of S.toads)
      if (q.id === 'wood' || G().derived.x('all.ice') > 1) {
        burst(q.x, q.y - q.size * 0.5, 8, ['#eafaff', '#bfe6f2', '#ffffff'], 1.1, 1.5);
        q.sqv = -6;
      }
    const q = S.toads.find(q => q.id === 'wood') || S.hero;
    pop(q.x, q.y - q.size, '+' + TE.fmt(n), { size: S.U * 0.056, col: '#d8f4ff', life: 1.3 });
    TE.audio.sfx('thaw');
  }
  function birth() {
    const m = S.toads.find(q => q.id === 'surinam');
    if (m && S.babies.length < 4) S.babies.push({ x: m.x, y: m.y, t: 0, dx: (Math.random() < 0.5 ? -1 : 1) * rnd(0.12, 0.22) * S.U, s: S.U * 0.035 });
  }

  /* ---------- one frame of life ---------- */
  function step(dt) {
    const g = G(),
      D = g.derived;
    // at the biggest moments of contact, everything holds its breath for a few frames
    if (S.stop > 0) {
      S.stop -= dt;
      dt *= 0.06;
    }
    S.t += dt;
    for (const f of S.flies) stepFly(f, dt);
    S.flies = S.flies.filter(f => !f.dead);
    if (S.bent) {
      if (!S.bent.leaving && S.t > S.bent.until) {
        S.bent.leaving = true;
        S.bent.flee = 1.6;
        S.bent.wx = S.W * 1.1;
        S.bent.wy = -S.H * 0.2;
        g.emit('bentGone', false);
      }
      if (S.bent.leaving && (S.bent.x > S.W + 30 || S.bent.y < -30)) {
        S.bent.dead = true;
        S.bent = null;
      }
    }
    let plain = 0;
    for (const f of S.flies) if (!f.special && !f.bent) plain++;
    if (S.noFlies)
      for (const f of S.flies)
        if (!f.leaving && !f.held && !f.bent) {
          f.leaving = true;
          f.still = false;
          f.perch = null;
          f.wait = 0;
          f.flee = 2.2;
          f.wx = f.x < S.W / 2 ? -80 : S.W + 80;
          f.wy = f.y - 120;
        }
    const want = S.only || S.noFlies ? 0 : D.swarm <= 4 ? D.swarm : D.swarm * clamp((S.W * S.H) / 300000, 0.55, 1.6);
    S.spawnIn = (S.spawnIn || 0) - dt;
    S.want = want;
    S.lickBank = Math.min(3, (S.lickBank || 0) + dt * (S.calm ? 4 : S.W < 500 ? 6 : 8.5));
    if (plain < want && S.spawnIn < 0) {
      const first = D.swarm === 1;
      const tier = Math.max(0, D.flyTier - (Math.random() < 0.25 ? 1 : 0));
      S.flies.push(
        newFly(
          D.reach > 1e5 && Math.random() < 0.3 ? 'space' : S.moon.gone && Math.random() < 0.5 ? 'star' : 'fly',
          first ? { x: S.W * 0.5, y: S.H * 0.3, grow: 0.2, size: S.U * 0.075 } : { look: tier && Math.random() < 0.9 ? 'fly' + tier : '' }
        )
      );
      S.spawnIn = plain < want * 0.75 ? 0.045 : 0.13;
    }
    const ids = new Set();
    for (const s of g.state.specials) {
      ids.add(s.uid);
      if (!S.noFlies && !S.flies.some(f => f.uid === s.uid)) {
        S.flies.push(newFly(s.type, { uid: s.uid, stay: s.left, life: s.stay }));
        TE.audio.sfx('appear');
      }
    }
    for (const f of S.flies)
      if (f.uid) {
        const s = g.state.specials.find(s => s.uid === f.uid);
        if (s) {
          f.left = s.left / s.stay;
          f.hp = s.hp;
          f.ate = s.ate;
        } else if (!f.held) {
          if (!f.leaving) {
            f.leaving = true;
            f.wx = f.x < S.W / 2 ? -80 : S.W + 80;
            f.wy = f.y - 90;
            f.wait = 0;
            f.flee = 2.6;
          }
          if (f.x < -40 || f.x > S.W + 40 || f.y < -40) f.dead = true;
        }
      }
    if (S.noFlies) for (const f of S.flies) if (f.leaving && (f.x < -40 || f.x > S.W + 40 || f.y < -40)) f.dead = true;
    for (const q of S.toads) stepToad(q, dt);
    stepToad(S.hero, dt);
    for (const q of S.tongues) stepTongue(q, dt);
    S.tongues = S.tongues.filter(q => !q.over);
    if (S.tongues.some(q => q.q === S.hero)) S.hero.busy = 0.03;
    else if (!S.whip) S.hero.leanTo = 0;
    for (const p of S.pops) {
      p.t += dt;
      p.y += p.vy * dt * (1 - (p.t / p.life) * 0.7);
    }
    S.pops = S.pops.filter(p => p.t < p.life);
    for (const b of S.bits) {
      b.t += dt;
      b.vy += S.U * 1.1 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    S.bits = S.bits.filter(b => b.t < b.life);
    for (const r of S.rings) r.t += dt;
    S.rings = S.rings.filter(r => r.t < 1.1);
    for (const w of S.waves) w.t += dt;
    S.waves = S.waves.filter(w => w.t < 1);
    if (S.later.length) {
      const due = S.later.filter(q => S.t >= q.t);
      if (due.length) {
        S.later = S.later.filter(q => S.t < q.t);
        for (const q of due) q.fn();
      }
    }
    stepBurp(dt);
    for (const p of S.puffs) {
      p.t += dt;
      if (p.t > 0) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy *= 1 - dt * 1.4;
      }
    }
    S.puffs = S.puffs.filter(p => p.t < p.life);
    for (const fn of hooks.step) fn(dt);
    for (const s of S.smacks) s.t += dt;
    S.smacks = S.smacks.filter(s => s.t < (s.big ? 0.26 : 0.13));
    for (const s of S.says) s.t += dt;
    S.says = S.says.filter(s => s.t < s.dur);
    for (const b of S.babies) b.t += dt;
    S.babies = S.babies.filter(b => b.t < 1.6);
    if (S.big > 0) S.big -= dt;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 1.6);
    if (S.flash > 0) S.flash -= dt * 3;
    if (S.purpleUp > 0) S.purpleUp -= dt;
    S.rainK += ((D.raining ? 1 : 0) - S.rainK) * Math.min(1, dt * 1.6);
    S.mudK = (S.mudK || 0) + ((D.thunder ? 1 : 0) - (S.mudK || 0)) * Math.min(1, dt * 5);
    if (S.rainK > 0.3 && Math.random() < dt * 14 * S.rainK) ripple(rnd(0, 1) * S.W, waterY(rnd(0, 1)), S.U * rnd(0.01, 0.03));
    // sweeping: hold (or hover, if that is switched on) and pass over them
    S.sweepIn = (S.sweepIn || 0) - dt;
    if (S.carry) {
      const u = S.carry.up,
        k = Math.min(1, dt * 16),
        x0 = u.x;
      u.x += (clamp(S.ptr.x, 20, S.W - 20) - u.x) * k;
      u.y += (clamp(S.ptr.y + S.carry.size * 0.55, 40, S.H) - u.y) * k;
      u.vx = (u.x - x0) / Math.max(0.001, dt);
      S.carry.sq = -0.35 + Math.sin(S.t * 9) * 0.08;
    } else if (!D.sweep && S.sweepIn <= 0 && ((S.hover && S.ptr.in && S.ptr.mouse) || (S.keyHeld && !S.egg))) {
      if (S.keyHeld ? keyLick() : tap(S.ptr.x, S.ptr.y, true)) S.sweepIn = 0.45;
    }
    const able = D.sweep && S.sweepIn <= 0 && !S.egg && !S.only && !S.carry && !S.noHero && !S.leaving && g.canLick(),
      finger = S.ptr.down && !(S.grab && S.grab.q),
      hovering = S.hover && S.ptr.in && S.ptr.mouse && (S.whip ? S.whip.t < 0.7 || S.whip.on.length : near(S.ptr.x, S.ptr.y, reach()).length);
    if (S.whip || able) stepLong(dt, able && (finger || S.keyHeld || hovering));
    const A = TE.audio;
    if (!(A.ctx && A.ctx.state === 'running') && S.toads.length && !S.only && !S.noFlies && (S.croakIn = (S.croakIn || 0) - dt) < 0) {
      S.croakIn = rnd(0.5, 1.5) / new Set(S.toads.map(q => q.id)).size;
      puffUp(pick(S.toads).id);
    } // no chorus to follow, so they keep their own time
    if (S.t > (S.nextRipple || 0)) {
      S.nextRipple = S.t + rnd(0.5, 2.2);
      ripple(rnd(0.1, 0.9) * S.W, waterY(rnd(0.1, 0.95)), S.U * rnd(0.02, 0.05));
    }
    const fl = count('flying');
    if (fl && !S.only && !S.noFlies && S.gliders.length < Math.min(3, showCount(fl)) && Math.random() < dt * 0.5) {
      const d = Math.random() < 0.5 ? 1 : -1;
      S.gliders.push(Object.assign(blank(), { id: 'flying', d, t: 0, y0: rnd(0.04, 0.14), size: S.U * rnd(0.075, 0.1), life: rnd(5, 7) }));
    }
    for (const q of S.gliders) {
      q.t += dt / q.life;
      q.x = S.W * (q.d > 0 ? lerp(-0.12, 1.12, q.t) : lerp(1.12, -0.12, q.t));
      q.y = S.H * (q.y0 + q.t * q.t * S.hz * 0.72) + Math.sin(q.t * 14) * S.U * 0.012;
      q.aim.x = q.d * 0.7;
      q.aim.y = 0.2;
      q.look = q.aim;
      if (Math.random() < dt * 0.8) {
        const f = S.flies.find(f => !f.held && !f.special && !f.bent && !f.still && Math.hypot(f.x - q.x, f.y - q.y) < S.U * 0.25);
        if (f) {
          f.dead = true;
          burst(f.x, f.y, 3, ['#eefaff', '#5d6c7b']);
          q.open = 1;
        }
      }
      q.open *= 0.9;
    }
    S.gliders = S.gliders.filter(q => q.t < 1);
  }

  // Once a year. A fly wrapped in a lily leaf and tied with straw, by somebody with no thumbs.
  const parcelAt = () => {
    const h = S.hero;
    return [h.x + h.size * 0.68, h.y + h.size * 0.11, h.size * 0.36];
  };
  function parcel(c, x, y, z) {
    c.save();
    c.translate(x, y);
    c.scale(z / 40, z / 40);
    c.rotate(0.05 + Math.sin(S.t * 1.7) * 0.012);
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 2.6;
    c.strokeStyle = '#24401c';
    const shut = () => {
      c.fill();
      c.stroke();
    };
    oval(c, 0, 3, 21, 4.5);
    c.fillStyle = 'rgba(8,44,34,.32)';
    c.fill();
    c.beginPath();
    c.moveTo(-5, -25);
    c.quadraticCurveTo(-13, -29, -12, -37);
    c.quadraticCurveTo(-6, -36, -4, -33);
    c.quadraticCurveTo(-1, -40, 2, -40);
    c.quadraticCurveTo(4, -36, 5, -33);
    c.quadraticCurveTo(9, -37, 13, -35);
    c.quadraticCurveTo(12, -28, 5, -25);
    c.closePath();
    c.fillStyle = '#8cc466';
    shut();
    c.beginPath();
    c.moveTo(-5, -25);
    c.bezierCurveTo(-24, -20, -24, 2, -11, 3);
    c.quadraticCurveTo(0, 5, 11, 3);
    c.bezierCurveTo(24, 2, 24, -20, 5, -25);
    c.closePath();
    c.fillStyle = '#6fae4f';
    shut();
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(36,64,28,.5)';
    for (const k of [-1, 0, 1]) {
      c.beginPath();
      c.moveTo(k * 2, -23);
      c.quadraticCurveTo(k * 15, -13, k * 10, 2);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-15, -14);
    c.quadraticCurveTo(-12, -20, -7, -21);
    c.strokeStyle = 'rgba(255,255,230,.6)';
    c.lineWidth = 2.4;
    c.stroke();
    c.strokeStyle = '#6d5122';
    c.lineWidth = 5;
    const tie = () => {
      c.beginPath();
      c.moveTo(-6, -25);
      c.lineTo(6, -25);
      c.moveTo(0, -25);
      c.quadraticCurveTo(-13, -32, -13, -24);
      c.quadraticCurveTo(-10, -20, 0, -25);
      c.quadraticCurveTo(13, -32, 13, -24);
      c.quadraticCurveTo(10, -20, 0, -25);
      c.stroke();
    };
    tie();
    c.strokeStyle = '#e2c069';
    c.lineWidth = 2.2;
    tie();
    c.translate(15, -13);
    c.rotate(0.35);
    c.beginPath();
    c.rect(-1, -4.5, 14, 9);
    c.fillStyle = '#fff6d6';
    c.strokeStyle = '#6d5122';
    c.lineWidth = 1.6;
    shut();
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(3, -1);
    c.lineTo(10, -1);
    c.moveTo(3, 1.8);
    c.lineTo(8, 1.8);
    c.stroke();
    c.restore();
  }

  /* ---------- drawing ---------- */
  // Lily pads do not move, so each is painted once and stamped. Forgotten when the pond or its size changes.
  const pads = new Map();
  let padKey = '';
  function padStamp(c, x, y, r, notch, z = 'near', side = 1) {
    const pond = G().state.pond,
      k0 = pond + S.U + S.dpr;
    if (k0 !== padKey) {
      padKey = k0;
      pads.clear();
    }
    const R = Math.max(4, Math.round(r)),
      key = R + ':' + notch.toFixed(2);
    let s = pads.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = Math.ceil(R * 2.7 * S.dpr);
      s.height = Math.ceil(R * 1.9 * S.dpr);
      const k = s.getContext('2d');
      k.scale(S.dpr, S.dpr);
      TE.backdrop.padFor(pond)(k, R * 1.35, R * 0.95, R, { notch });
      pads.set(key, s);
    }
    c.drawImage(TE.light.lit('pad' + key, s, z, side, (S.dpr * R) / 160), x - R * 1.35, y - R * 0.95, R * 2.7, R * 1.9);
  }
  // Which side of somebody the light comes from.
  const sideOf = q => (S.moon.gone ? (q.hero || q.x < S.hero.x ? 1 : -1) : q.x < S.moon.x * S.W || q.hero ? 1 : -1);
  // The far bank, with its cows and souvenirs, is refreshed a few times a second and not sixty.
  const bank = { cv: null, at: -9, key: '' };
  function farBank(c, W, H, U) {
    const top = Math.max(0, S.hz * H - U * 0.42),
      tall = Math.min(H - top, U * 0.42 + (H - S.hz * H) * 0.5),
      key = [W, H, S.dpr, G().state.pond].join();
    if (!bank.cv) bank.cv = document.createElement('canvas');
    if (key !== bank.key || S.t - bank.at > (S.lively > S.t && !S.slow ? 0.04 : S.calm || S.slow ? 0.25 : 0.11) || S.t < bank.at) {
      bank.key = key;
      bank.at = S.t;
      const w = Math.ceil(W * S.dpr),
        h = Math.ceil(tall * S.dpr);
      if (bank.cv.width !== w || bank.cv.height !== h) {
        bank.cv.width = w;
        bank.cv.height = h;
      }
      const k = bank.cv.getContext('2d');
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, w, h);
      k.setTransform(S.dpr, 0, 0, S.dpr, 0, -top * S.dpr);
      scenery(k, W, H, U);
      // far away, so the evening is in between; and a little mist where the water starts
      const L = S.bg.light(),
        [tone, much] = TE.light.bank,
        y = (S.hz * H - top) * S.dpr,
        z = U * S.dpr,
        m = mix(L.sky[2], L.glow, 0.35);
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.globalCompositeOperation = 'source-atop';
      k.fillStyle = alpha(tone, much);
      k.fillRect(0, 0, w, h);
      k.globalCompositeOperation = 'source-over';
      const g = k.createLinearGradient(0, y - z * 0.15, 0, y + z * 0.05);
      g.addColorStop(0, alpha(m, 0));
      g.addColorStop(0.72, alpha(m, 0.3 - 0.1 * L.night));
      g.addColorStop(1, alpha(m, 0));
      k.fillStyle = g;
      k.fillRect(0, y - z * 0.15, w, z * 0.2);
    }
    c.drawImage(bank.cv, 0, top, W, tall);
  }
  // Everybody again, upside down in the water: painted a few times a second at half size, and stamped in strips that slide.
  const glass = { cv: null, at: -9 };
  function mirror(c, W, H, U) {
    if (S.only || TE.backdrop.STIFF[G().state.pond] === 1) return;
    const hz = S.hz * H,
      D = H - hz,
      k0 = S.dpr * 0.5,
      w = Math.ceil(W * k0),
      h = Math.ceil(D * k0),
      M = TE.light;
    if (!glass.cv) glass.cv = document.createElement('canvas');
    const cv = glass.cv,
      fresh = cv.width !== w || cv.height !== h;
    if (fresh || S.t - glass.at > (S.calm || S.slow ? 0.25 : 0.12) || S.t < glass.at) {
      glass.at = S.t;
      if (fresh) {
        cv.width = w;
        cv.height = h;
      }
      const k = cv.getContext('2d');
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.clearRect(0, 0, w, h);
      const top = Math.max(0, hz - U * 0.42),
        tall = Math.min(H - top, U * 0.42 + D * 0.5);
      k.setTransform(k0, 0, 0, -k0 * 0.8, 0, 0);
      k.save();
      k.beginPath();
      k.rect(0, -D, W, D);
      k.clip();
      if (bank.cv) k.drawImage(bank.cv, 0, top - hz, W, tall);
      k.restore();
      for (const q of [...S.toads, S.hero].sort((a, b) => a.v - b.v)) {
        if (q.gone || q.away || (NO_PAD[q.id] && !q.hero) || q.up || q.on || q.home || (q.hero && S.noHero)) continue;
        const z = M.zone(q),
          full = LOOKS[q.id].custom ? 0 : q.full,
          B = TE.toads.bodySprite(q.id, q.size * S.dpr, full),
          f = q.size / 100,
          L = LOOKS[q.id];
        k.setTransform(k0 * f, 0, 0, -k0 * f * 0.8, q.x * k0, (q.y - hz + q.hop - q.dropY) * k0);
        k.drawImage(M.lit(q.id + full, B, z, sideOf(q), B.width / 220, L.custom ? null : L.eye), -110, -125, 220, 170);
        if (L.custom) continue;
        for (const d of [-1, 1]) {
          k.beginPath();
          k.ellipse(d * L.eye.x, L.eye.y, L.eye.r * 0.8, L.eye.r * 0.8 * (1 - Math.max(L.eye.lid, q.blink)), 0, 0, TAU);
          k.fillStyle = mix(M.look(q.id, z).eye.iris, M.water[1], 0.35);
          k.fill();
        }
      }
    }
    const N = 20,
      A = S.calm ? 0.3 : 1;
    c.globalAlpha = 0.44 + 0.1 * M.night;
    for (let i = 0; i < N; i++) {
      const a = D * Math.pow(i / N, 1.3),
        z = D * Math.pow((i + 1) / N, 1.3) - a,
        m = (0.8 + (i / N) * 5) * A;
      c.drawImage(cv, 0, a * k0, w, Math.max(1, z * k0), Math.sin(S.t * 1.6 + i * 1.3) * m, hz + a, W, z + 0.6);
    }
    c.globalAlpha = 1;
  }
  function put(c, q, sink = 0) {
    if (q.gone) return;
    if (q.dive > 0 && !sink) {
      // through its own lily pad and under
      c.save();
      c.beginPath();
      c.rect(q.x - q.size * 1.5, q.y - q.size * 2.6, q.size * 3, q.size * 2.66);
      c.clip();
      put(c, q, q.dive * q.size * 1.3);
      return c.restore();
    }
    const id = q.id;
    let a = 1;
    if (id === 'glass' && !q.hero) a = lerp(1, 0.38, clamp(G().state.quiet / (180 / G().derived.x('glass.speed')), 0, 1));
    if (a < 1) c.globalAlpha = a;
    const at = place(q),
      pose = {
        dangle: q.up ? 1 : 0,
        look: q.look,
        blink: q.blink,
        open: q.open,
        puff: q.puff,
        squash: clamp(q.sq + q.breath, -1, 1),
        awake: q.hero && (q.busy > 0 || S.big > 0),
        hats: q.hats,
        warts: q.hero ? q.warts : 0,
        gulp: q.gulp ? Math.sin(q.gulp * Math.PI) : 0,
        side: q.side,
        lean: q.lean,
        wings: q.wings,
        full: q.full,
        t: S.t
      };
    for (const fn of hooks.pose) fn(q, pose);
    const z = TE.light.zone(at.v === undefined ? q : at);
    drawToad(c, id, at.x, at.y + q.dropY - q.hop + sink, at.size || q.size, pose, S.dpr, z, sideOf(at));
    if (hooks.worn.length) {
      const foot = { x: at.x, y: at.y + q.dropY - q.hop + sink, size: at.size || q.size };
      for (const fn of hooks.worn) fn(c, q, pose, foot, z);
    }
    c.globalAlpha = 1;
  }
  function mud(c, q, up, sleepy) {
    c.save();
    c.beginPath();
    c.rect(q.x - q.size * 1.4, q.y - q.size * 2, q.size * 2.8, q.size * 2);
    c.clip();
    put(c, q, (1 - up) * q.size * 0.56);
    c.restore();
    c.beginPath();
    c.ellipse(q.x, q.y, q.size * 0.82, q.size * 0.2, 0, 0, TAU);
    c.fillStyle = TE.light.col('#4b3a2a', 'front');
    c.fill();
    c.beginPath();
    c.ellipse(q.x + q.size * 0.1, q.y - q.size * 0.04, q.size * 0.6, q.size * 0.11, 0, 0, TAU);
    c.fillStyle = TE.light.col('#6a5340', 'front');
    c.fill();
    if (sleepy && up < 0.5) {
      c.fillStyle = '#fff6d6';
      c.font = `600 ${q.size * 0.18}px "Baloo 2",sans-serif`;
      c.textAlign = 'center';
      for (let i = 0; i < 2; i++) {
        const p = (S.t * 0.3 + q.seed + i * 0.5) % 1;
        c.globalAlpha = (1 - p) * 0.8;
        c.fillText('z', q.x + q.size * (0.45 + p * 0.2), q.y - q.size * (0.5 + p * 0.5));
      }
      c.globalAlpha = 1;
    }
  }
  function ice(c, q) {
    const g = G(),
      D = g.derived,
      fill = D.iceRate ? clamp(g.state.ice / (D.iceRate * D.iceMax), 0, 1) : 0,
      s = q.size,
      x = q.x,
      y = q.y;
    c.beginPath();
    smooth(c, [
      [x - s * 0.72, y + s * 0.05],
      [x - s * 0.78, y - s * 0.5],
      [x - s * 0.5, y - s * 1.02],
      [x + s * 0.1, y - s * 1.1],
      [x + s * 0.6, y - s * 0.96],
      [x + s * 0.8, y - s * 0.44],
      [x + s * 0.7, y + s * 0.05]
    ]);
    c.fillStyle = `rgba(196,236,248,${0.34 + fill * 0.3})`;
    c.fill();
    c.lineWidth = Math.max(1.5, s * 0.035);
    c.strokeStyle = 'rgba(240,252,255,.9)';
    c.stroke();
    line(
      c,
      [
        [x + s * 0.34, y - s * 0.86],
        [x + s * 0.56, y - s * 0.5]
      ],
      s * 0.06,
      'rgba(255,255,255,.8)'
    );
    if (fill > 0.5)
      line(
        c,
        [
          [x - s * 0.5, y - s * 0.3],
          [x - s * 0.2, y - s * 0.5],
          [x - s * 0.3, y - s * 0.8]
        ],
        s * 0.02,
        'rgba(255,255,255,.8)'
      );
  }
  // Something standing on the bank, and it may be hopping. All in its own size and about its own foot.
  function stand(c, id, x, y, z, draw) {
    const p = S.play[id];
    if (!p) return draw(c, 0);
    c.save();
    c.translate(x, y - (p.hop || 0) * z);
    c.rotate(p.turn || 0);
    c.scale(1 + (p.sq || 0), 1 - (p.sq || 0));
    c.translate(-x, -y);
    if (p.draw) p.draw(c, x, y, z);
    else draw(c, p);
    c.restore();
  }
  function scenery(c, W, H, U) {
    // cows, kings and souvenirs on the far bank
    const s = G().state,
      hz = S.hz * H,
      I = TE.icons || {},
      cows = s.up.cow3 ? 5 : s.up.cow2 ? 2 : s.up.cow ? 1 : 0;
    S.cowAt = [];
    if (I.drawCow)
      for (let i = 0; i < cows; i++) {
        const k = [
          [0.245, 0.15],
          [0.7, 0.13],
          [0.36, 0.11],
          [0.56, 0.1],
          [0.05, 0.11]
        ][i];
        I.drawCow(c, k[0] * W, hz + U * 0.012, U * k[1], S.t + i * 2.3, i % 2 === 1, S.play['cow' + i]);
        S.cowAt.push([k[0] * W, hz + U * 0.012, U * k[1]]);
      }
    if (!S.cowAt.length) S.cowSeat = null;
    else
      S.cowSeat = Object.assign(S.cowSeat || { id: 'cow', cow: 1, v: 0, hop: 0, dropY: 0, sq: 0, sqv: 0, hats: [] }, {
        x: S.cowAt[0][0] - S.cowAt[0][2] * 0.1,
        y: S.cowAt[0][1],
        size: S.cowAt[0][2] * 0.94
      });
    if (TE.props)
      TE.data.MARKS.forEach((m, i) => {
        if (s.marks[m.id] && m.id !== 'moon' && m.id !== S.hideMark) {
          const u = 0.035 + ((i * 7) % 18) * 0.0535,
            z = U * 0.052;
          const x = u * W,
            y = hz + z * (0.1 + (i % 3) * 0.16);
          stand(c, m.id, x, y + z * 0.47, z, c => TE.props.drawMark(c, m.id, x, y, z, 0));
        }
      });
    if (s.up.log && I.drawLog) stand(c, 'log', W * 0.47, waterY(0), U * 0.2, c => I.drawLog(c, W * 0.47, waterY(0), U * 0.2, S.t));
    if (s.up.stork && I.drawStork) stand(c, 'stork', W * 0.47, waterY(0.2), U * 0.3, (c, p) => I.drawStork(c, W * 0.47, waterY(0.2), U * 0.3, S.t, p || {}));
    if (s.mum && !S.only) {
      const x = W * 0.175,
        y = waterY(-0.02),
        z = U * 0.075;
      S.mumAt = { x, y, size: z, dropY: 0, hop: 0, u: 0.175 };
      TE.backdrop.pad(c, x, y, z * 0.9, null, { notch: 2 });
      c.save();
      c.globalAlpha = 0.96;
      drawToad(
        c,
        s.mum.body,
        x,
        y,
        z * heroScale(s.mum.body),
        { look: { x: 0.5, y: 0.1 }, blink: Math.max(0.45, Math.sin(S.t * 0.5) > 0.96 ? 1 : 0), hats: s.mum.hats, t: S.t },
        S.dpr
      );
      c.fillStyle = 'rgba(214,220,210,.3)';
      c.restore();
    } else S.mumAt = null;
    for (let i = Math.min(s.golden, 34) - 1; i >= 0; i--) {
      const x = W * (i ? 0.5 + ((i * 0.618) % 1) * 0.47 : 0.885),
        y = waterY(i ? -0.05 + (i % 4) * 0.035 : -0.02),
        z = U * (i ? 0.058 : 0.08),
        lamp = S.play['golden' + i] ? 1 + S.play['golden' + i].glow : 1;
      c.beginPath();
      c.arc(x, y - z * 0.4, z * 1.3 * lamp, 0, TAU);
      c.fillStyle = `rgba(255,190,90,${0.14 * lamp})`;
      c.fill();
      drawToad(c, 'golden', x, y, z, { look: { x: -0.4, y: 0.1 }, blink: Math.sin(S.t * 0.7 + i * 1.7) > 0.985 ? 1 : 0 }, S.dpr);
    }
  }
  function rain(c, W, H, U) {
    if (S.rainK < 0.03) return;
    c.lineWidth = Math.max(1, U * 0.0026);
    c.strokeStyle = `rgba(222,244,248,${0.42 * S.rainK})`;
    c.beginPath();
    const n = S.calm ? 26 : 80;
    for (let i = 0; i < n; i++) {
      const p = (i * 0.6180339 + S.t * (1.5 + (i % 5) * 0.12)) % 1,
        x = ((i * 0.381966) % 1) * W * 1.15 - p * U * 0.1,
        y = p * H * 1.05 - 10;
      c.moveTo(x, y);
      c.lineTo(x - U * 0.009, y + U * 0.05);
    }
    c.stroke();
  }

  function draw() {
    const c = S.c,
      W = S.W,
      H = S.H,
      U = S.U,
      g = G(),
      B = S.bg,
      st = g.state;
    if (!W) return;
    c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    const time = g.derived.night && !g.isNight() ? 0.76 : st.time,
      env = (S.env = { pond: st.pond, time, horizon: S.hz, moon: S.moon, rain: S.rainK, t: S.t, dpr: S.dpr });
    c.save();
    if (S.shake > 0) c.translate(Math.sin(S.t * 71) * S.shake * U * 0.008, Math.cos(S.t * 63) * S.shake * U * 0.008);
    const hidden = S.covered && S.covered(); // the ending paints over all of this, so do not paint it
    if (!hidden) {
      B.back(c, W, H, env);
      if (S.moon.act !== 'off') B.moon(c, W, H, env);
      moonFace(c, W, H, U);
      if (S.overSky) S.overSky(c, W, H, U);
      B.sky(c, W, H, env);
      B.glints(c, W, H, env);
      B.extra(c, W, H, env);
      if (S.rainK > 0.02) {
        c.fillStyle = `rgba(28,66,72,${0.26 * S.rainK})`;
        c.fillRect(0, 0, W, H);
      }
      TE.light.set(B.light(), !!S.moon.gone && !S.egg && !(TE.finale && TE.finale.on));
      paint('sky', c);
      if (!S.only) farBank(c, W, H, U);
      if (TE.sky && !S.only) TE.sky.draw(c, W, H, U);
      if (TE.guests) TE.guests.back(c, W, H, U);
      B.shade(c, W, H, env);
      mirror(c, W, H, U);
      c.lineWidth = Math.max(1, U * 0.003);
      for (const r of S.rings)
        if (r.t > 0) {
          const k = r.t / 1.1;
          c.beginPath();
          c.ellipse(r.x, r.y, r.r * (0.5 + k * 1.5), r.r * (0.5 + k * 1.5) * 0.32, 0, 0, TAU);
          c.strokeStyle = `rgba(236,255,240,${(1 - k) * 0.6})`;
          c.stroke();
        }
      const pad = (k, x, y, r, o) => padStamp(k, x, y, r, o.notch, o.z, o.s),
        allIce = g.derived.x('all.ice') > 1,
        deepAt = q => (q.away && q.away.v !== undefined ? q.away.v : q.v),
        all = S.only ? [S.hero] : [...S.toads.filter(q => !q.on && !q.up), S.hero].sort((a, b) => deepAt(a) - deepAt(b));
      paint('water', c);
      if (S.egg) {
        pad(c, S.hero.x, S.hero.y, S.hero.size * 1.06, { notch: -0.5 });
        drawEgg(c, U);
        S.egg.wob = Math.max(0, S.egg.wob - 0.03);
        all.length = 0;
      }
      if (S.noHero) all.splice(all.indexOf(S.hero), 1);
      if (!S.only)
        for (const q of S.toads) if ((q.on || q.up || q.away) && !NO_PAD[q.id]) pad(c, q.x, q.y - q.size * 0.03, q.size * 0.98, { notch: q.u * 9 + q.v * 5, z: TE.light.zone(q), s: sideOf(q) }); // they have left, but not for good
      for (const q of all) {
        if (!q.hero && q.id === 'spadefoot') {
          mud(c, q, S.mudK || 0, true);
          continue;
        }
        if (!q.hero && q.id === 'purple') {
          mud(c, q, clamp(S.purpleUp, 0, 1) || (g.derived.toad.purple.total > 0 ? 1 : 0), false);
          continue;
        }
        if (NO_PAD[q.id] && !q.hero) {
          c.beginPath();
          c.ellipse(q.x, q.y + q.size * 0.02, q.size * 0.8, q.size * 0.15, 0, 0, TAU);
          c.fillStyle = 'rgba(3,40,42,.35)';
          c.fill();
        } else if (!q.away) pad(c, q.x, q.y - q.size * 0.03, q.size * (q.hero ? 1.06 : 0.98), { notch: q.hero ? -0.5 : q.u * 9 + q.v * 5, z: TE.light.zone(q), s: sideOf(q) });
        if (q.hero && st.pond === 'garden') TE.backdrop.lotus(c, q.x + q.size * 1.04, q.y + q.size * 0.02, q.size * 0.3);
        put(c, q);
        if (!q.hero && (q.id === 'wood' || allIce)) ice(c, q);
        if (st.cheer.left > 0 && st.cheer.id === q.id && !q.hero && Math.sin(S.t * 14 + q.seed) > 0.5) hop(q, 0.5);
      }
      if (!S.only) {
        const stacked = S.toads.filter(q => q.on),
          deep = q => {
            let n = 0;
            while (q.on && n < 9) {
              q = q.on;
              n++;
            }
            return n;
          };
        for (const q of stacked.sort((a, b) => deep(a) - deep(b))) put(c, q);
        if (S.carry) put(c, S.carry);
      }
      if (S.parcel && !S.egg && !S.only) parcel(c, ...parcelAt());
      for (const b of S.babies) {
        const k = b.t / 1.6;
        drawToad(
          c,
          'common',
          b.x + b.dx * k,
          b.y - Math.abs(Math.sin(k * Math.PI * 2)) * S.U * 0.07 * (1 - k),
          b.s * (k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1),
          {},
          S.dpr
        );
      }
      if (S.moon.gone && !S.egg && !(TE.finale && TE.finale.on)) {
        const h = S.hero,
          x = h.x,
          y = h.y - h.size * 0.28,
          r = U * 0.5,
          q = c.createRadialGradient(x, y, r * 0.06, x, y, r);
        q.addColorStop(0, 'rgba(255,236,180,.5)');
        q.addColorStop(0.35, 'rgba(255,232,170,.16)');
        q.addColorStop(1, 'rgba(255,232,170,0)');
        c.fillStyle = q;
        c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      if (S.overWater) S.overWater(c, W, H, U);
      susan(c, W, H, U);
      paint('middle', c);
      for (const q of S.gliders) {
        const L = q.loop; // { x, y, turn }: showing off (answers.js)
        if (L) {
          c.save();
          c.translate(q.x + L.x, q.y - q.size * 0.4 + L.y);
          c.rotate(L.turn);
          c.translate(-q.x, q.size * 0.4 - q.y);
        }
        drawToad(c, 'flying', q.x, q.y, q.size, { look: q.look, open: q.open, flip: q.d < 0 }, S.dpr);
        if (L) c.restore();
      }
      for (const f of S.flies)
        if (!f.special) {
          if (f.still) {
            c.beginPath();
            c.arc(f.x, f.y, f.size * 0.72, 0, TAU);
            c.lineWidth = 1.4;
            c.setLineDash([3, 5]);
            c.lineDashOffset = -S.t * 8;
            c.strokeStyle = 'rgba(236,255,214,.7)';
            c.stroke();
            c.setLineDash([]);
          }
          if (f.bent) TE.scene.drawBent(c, f.x, f.y, f.size * f.grow, f.t, f.rot);
          else drawFly(c, f.look || f.type, f.x, f.y, f.size * f.grow, f.t, f.rot, f.still ? 0.06 : undefined);
        }
      paint('flies', c);
      for (const w of S.waves)
        if (w.t > 0) {
          const k = w.t;
          c.beginPath();
          c.ellipse(w.x, w.y, U * k * 1.1 * (w.s || 1), U * k * 0.85 * (w.s || 1), 0, 0, TAU);
          c.lineWidth = U * 0.02 * (1 - k);
          c.strokeStyle = `rgba(255,246,214,${(1 - k) * 0.5})`;
          c.stroke();
        }
      if (S.big > 0 && S.U > 200) {
        const k = clamp((1.1 - S.big) * 6, 0, 1) * clamp(S.big * 2.5, 0, 1);
        c.globalAlpha = k;
        c.font = `${U * 0.072}px "Bagel Fat One","Baloo 2",sans-serif`;
        c.textAlign = 'center';
        c.lineJoin = 'round';
        c.lineWidth = U * 0.018;
        c.strokeStyle = '#0d3a35';
        c.fillStyle = '#fff6d6';
        ['BREKEKEKEX', 'KOAX KOAX'].forEach((w, i) => {
          const y = Math.max(H * 0.27, 132) + i * U * 0.08;
          c.strokeText(w, W / 2, y);
          c.fillText(w, W / 2, y);
        });
        c.globalAlpha = 1;
      }
      for (const p of S.puffs)
        if (p.t > 0) {
          const k = p.t / p.life;
          oval(c, p.x, p.y, p.r * (0.7 + k * 1.5), p.r * (0.7 + k * 1.3));
          c.fillStyle = `rgba(${p.col || '222,246,206'},${0.5 * (1 - k)})`;
          c.fill();
        }
      for (const s of S.smacks) drawSmack(c, s);
      for (const q of S.tongues) drawTongue(c, q);
      drawLong(c);
      for (const f of S.flies)
        if (f.special) {
          const r = f.size * (0.95 + Math.sin(S.t * 4) * 0.06);
          c.beginPath();
          c.arc(f.x, f.y, r, 0, TAU);
          c.fillStyle = 'rgba(255,240,170,.2)';
          c.fill();
          if (!f.leaving) {
            c.beginPath();
            c.arc(f.x, f.y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(f.left === undefined ? 1 : f.left, 0, 1));
            c.lineWidth = Math.max(1.8, U * 0.005);
            c.strokeStyle = 'rgba(255,248,214,.9)';
            c.stroke();
          }
          const k = f.type === 'dragon' ? 1 + Math.min(0.5, (1 - (f.left || 1)) * 0.6) : 1;
          drawFly(c, f.type, f.x + (f.hurt ? rnd(-3, 3) : 0), f.y, f.size * 1.12 * k * f.grow, f.t, f.rot * 0.5);
          if (f.hp > 1) {
            const n = f.hp;
            for (let i = 0; i < Math.min(n, 10); i++) {
              oval(c, f.x + (i - (Math.min(n, 10) - 1) / 2) * U * 0.013, f.y + r + U * 0.014, U * 0.0045, U * 0.0045);
              c.fillStyle = '#ff6d8a';
              c.fill();
            }
          }
          if (f.ate >= 1) pop1(c, f.x, f.y + r + U * 0.036, TE.fmt(f.ate * 3), U * 0.03, '#ffe27a');
        }
      for (const b of S.bits) {
        c.globalAlpha = 1 - b.t / b.life;
        c.fillStyle = b.col;
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.t * b.spin);
        c.beginPath();
        c.ellipse(0, 0, b.s * 1.5, b.s * 0.8, 0, 0, TAU);
        c.fill();
        c.restore();
      }
      c.globalAlpha = 1;
      rain(c, W, H, U);
      if (S.flash > 0 && !S.calm) {
        c.fillStyle = `rgba(240,250,255,${Math.min(0.55, S.flash * 0.5)})`;
        c.fillRect(0, 0, W, H);
      }
      if (TE.guests) TE.guests.front(c, W, H, U);
      paint('front', c);
      B.front(c, W, H, env);
    }
    if (S.over) S.over(c, W, H, U);
    for (const p of S.pops) {
      const k = p.t / p.life,
        z = p.size * (k < 0.12 ? 0.6 + (k / 0.12) * 0.5 : 1.1 - Math.min(0.1, (k - 0.12) * 0.5));
      c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      pop1(c, p.x, p.y, p.text, z, p.col);
    }
    c.globalAlpha = 1;
    for (const s of S.says) bubble(c, s);
    const n = st.streak.n;
    if (n >= 3 && !S.only && !S.over) {
      const q = S.hero,
        small = S.H < 460,
        m = 1 + Math.min(n, g.derived.streakCap) * g.derived.streakStep,
        full = clamp(st.streak.full || 0, 0, 1),
        gone = clamp((st.streak.left / g.derived.streakTime) * 3, 0, 1), // it shrinks away in its last moments
        x = q.x - q.size * (small ? 1.02 : 0.74),
        y = q.y - q.size * (small ? 0.7 : 0.08);
      if (n !== S.badgeN) {
        S.badgeN = n;
        S.badgeAt = S.t;
      }
      const top = n >= g.derived.streakCap,
        R = Math.max(24, U * 0.046) * (0.7 + 0.3 * gone) * (1 + 0.16 * Math.max(0, 1 - (S.t - S.badgeAt) / 0.14));
      c.beginPath();
      c.arc(x, y, R, 0, TAU);
      c.fillStyle = 'rgba(13,58,53,.72)';
      c.fill();
      c.beginPath();
      c.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * full);
      c.lineWidth = U * 0.009;
      c.strokeStyle = full > 0.85 ? '#ffe27a' : '#d6f7c0';
      c.stroke();
      pop1(c, x, y + R * 0.16, n > 999 ? '999' : n, R * 0.8, '#fff6d6', 0);
      pop1(c, x, y + R * 0.66, '×' + m.toFixed(1), Math.max(11, R * 0.43), top ? '#ffe27a' : '#dff2d8', 0);
    }
    if (!S.over) paint('top', c);
    if (S.ptr.in && S.ptr.mouse && !hidden) {
      const r = S.whip ? stickAt() : reach(),
        first = st.life.caught < 1;
      c.beginPath();
      c.arc(S.ptr.x, S.ptr.y, r, 0, TAU);
      c.lineWidth = 1.6;
      c.strokeStyle = `rgba(255,246,214,${S.ptr.down ? 0.8 : 0.4})`;
      c.stroke();
      oval(c, S.ptr.x, S.ptr.y, 3.4, 3.4);
      c.fillStyle = '#ff6d8a';
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = '#fff6d6';
      c.stroke();
      if (first) S.ptr.first = 1;
    }
    c.restore();
  }
  function pop1(c, x, y, text, z, col, edge = 0.24, weight = 0) {
    c.font = weight ? `${weight} ${z}px "Baloo 2",sans-serif` : `${z}px "Bagel Fat One","Baloo 2",sans-serif`;
    c.textAlign = 'center';
    if (edge) {
      c.lineJoin = 'round';
      c.lineWidth = z * edge;
      c.strokeStyle = '#0d3a35';
      c.strokeText(text, x, y);
    }
    c.fillStyle = col;
    c.fillText(text, x, y);
  }
  function bubble(c, s) {
    const q0 = s.q,
      q = q0.on || q0.up || q0.home || q0.away ? { ...q0, ...place(q0), dropY: 0, hop: q0.hop, size: (q0.away && q0.away.size) || q0.size } : q0,
      z = Math.max(13, S.U * 0.03),
      k = clamp(s.t / 0.1, 0, 1) * (s.t > s.dur - 0.2 ? (s.dur - s.t) / 0.2 : 1);
    c.font = `700 ${z}px "Baloo 2",sans-serif`;
    let w = c.measureText(s.text).width;
    c.font = `600 ${Math.max(11, z * 0.74)}px "Baloo 2",sans-serif`;
    if (s.name) w = Math.max(w, c.measureText(s.name).width);
    w += z * 1.3;
    const h = z * (s.name ? 2.5 : 1.8),
      x = clamp(q.x, w / 2 + 6, S.W - w / 2 - 6),
      y = Math.max(h + 6, q.y + q.dropY - q.hop - q.size * 1.12);
    c.save();
    c.globalAlpha = Math.max(0, k);
    c.translate(x, y);
    c.scale(0.8 + k * 0.2, 0.8 + k * 0.2);
    c.beginPath();
    c.roundRect(-w / 2, -h, w, h, z * 0.8);
    c.fillStyle = '#fff8df';
    c.fill();
    c.beginPath();
    c.moveTo(-z * 0.4, -1);
    c.lineTo(0, z * 0.55);
    c.lineTo(z * 0.5, -1);
    c.fill();
    c.textAlign = 'center';
    if (s.name) {
      c.fillStyle = '#6d8577';
      c.fillText(s.name, 0, -h + z * 0.98);
    }
    c.font = `700 ${z}px "Baloo 2",sans-serif`;
    c.fillStyle = '#173f38';
    c.fillText(s.text, 0, -z * 0.55);
    c.restore();
  }
  // The one with the bent wing.
  function drawBent(c, x, y, size, t, rot = 0, still) {
    const f = still ? 0.05 : (Math.sin(t * 55) + 1) / 2,
      k = size / 40;
    drawFly(c, 'fly', x, y, size, t, rot, f);
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(k, k);
    c.translate(12, -7);
    c.rotate(0.9);
    c.beginPath();
    c.moveTo(-3, 0);
    c.quadraticCurveTo(5, -6, 11, 0);
    c.quadraticCurveTo(5, 5, -3, 0);
    c.fillStyle = 'rgba(214,234,244,.95)';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = '#1d2630';
    c.stroke();
    c.restore();
  }

  /* ---------- pointer and keys ---------- */
  function at(e) {
    const r = S.cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  function listen() {
    const cv = S.cv;
    cv.addEventListener('pointerdown', e => {
      if (e.button > 0 || (S.carry && S.ptr.down)) return;
      S.finger = e.pointerId;
      e.preventDefault();
      const was = document.activeElement;
      if (was && was !== document.body && was !== cv) was.blur();
      [S.ptr.x, S.ptr.y] = at(e);
      S.tapT = S.t;
      S.ptr.mouse = e.pointerType === 'mouse';
      S.ptr.down = S.ptr.in = true;
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
      TE.audio.start();
      if (S.onTap && S.onTap(S.ptr.x, S.ptr.y)) return;
      if (!S.egg && !S.only && heard('down', S.ptr.x, S.ptr.y, e)) return;
      S.grab = !S.egg && !near(S.ptr.x, S.ptr.y, reach()).length ? { q: toadAt(S.ptr.x, S.ptr.y), x: S.ptr.x, y: S.ptr.y } : null;
      tap(S.ptr.x, S.ptr.y);
      S.sweepIn = 0.16;
    });
    cv.addEventListener('pointermove', e => {
      if (S.ptr.down && e.pointerId !== S.finger) return;
      [S.ptr.x, S.ptr.y] = at(e);
      S.ptr.mouse = e.pointerType === 'mouse';
      S.ptr.in = S.ptr.x >= 0 && S.ptr.y >= 0 && S.ptr.x <= S.W && S.ptr.y <= S.H;
      if (heard('move', S.ptr.x, S.ptr.y, e)) return;
      const h = S.grab;
      if (h && h.q && S.ptr.down && !S.carry && Math.hypot(S.ptr.x - h.x, S.ptr.y - h.y) > 16) {
        lift(h.q);
        S.grab = null;
      }
    });
    const up = e => {
      if (e.pointerId !== S.finger) return;
      heard('up', S.ptr.x, S.ptr.y, e);
      letGo();
      if (!S.ptr.mouse) S.ptr.in = false;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => {
      if (!S.ptr.down) S.ptr.in = false;
    });
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  function keyLick() {
    if (S.egg) return tapEgg(S.hero.x, S.hero.y - S.U * 0.1);
    if (!G().canLick()) return false;
    let best = null,
      bd = 1e9;
    for (const f of S.flies) {
      if (f.dead || f.held || f.leaving) continue;
      const d = Math.hypot(f.x - S.hero.x, f.y - S.hero.y) * (f.special || f.bent ? 0.1 : f.still ? 0.5 : 1);
      if (d < bd) {
        bd = d;
        best = f;
      }
    }
    return best ? (best.bent ? dodge(best) : snap(best)) : false;
  }

  function init(canvas) {
    S.cv = canvas;
    S.c = canvas.getContext('2d');
    S.bg = TE.backdrop.create();
    makeHero(G().state.body);
    resize();
    listen();
    new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      if (Math.abs(r.width - S.W) > 0.5 || Math.abs(r.height - S.H) > 0.5) resize();
    }).observe(canvas);
    S.alive = true;
  }
  TE.scene = Object.assign(S, {
    join,
    reach,
    strike,
    reel,
    plain,
    enterEgg,
    leaveEgg,
    init,
    resize,
    step,
    draw,
    syncToads,
    makeHero,
    autoLick,
    bigCroak,
    volley,
    after,
    burp,
    crackIce,
    birth,
    puffUp,
    pop,
    text: pop1,
    smack,
    burst,
    say,
    hop,
    splash,
    ripple,
    keyLick,
    snap,
    dodge,
    bringBent,
    drawBent,
    near,
    shoot,
    mouthOf,
    tonguePath,
    newFly,
    waterY,
    toadAt,
    onSelf,
    place,
    lift,
    sideOf,
    openWeb,
    letGo,
    where,
    SEATS
  });
})(typeof window !== 'undefined' ? window : globalThis);
