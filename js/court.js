/* Toadal Eclipse: the court.
   Near the end of every life the frogs want a king, and in later lives a queen as well. Three of them offer. They come swimming, sit down in
   front of you and wait, for as long as it takes. You choose one on the page; that one sits down beside you until this life is over, and
   the other two swim home. When they come and what each of them brings is in core.js and data.js. This is what it looks like. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    V = TE.scene,
    A = TE.audio,
    X = TE.data,
    P = TE.ui,
    H = TE.hands,
    T = TE.text.COURT,
    { stare, spread, shut, face: faceOf } = TE.arrivals,
    { tall, at: whereOn } = TE.toads,
    { el, esc } = P;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1),
    soft = t => t * t * (3 - 2 * t),
    past = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); // goes a little too far, and comes back
  const S = () => TE.game.state,
    pan = x => (x / V.W) * 1.4 - 0.7,
    many = () => [V.hero, ...V.toads];
  const titleOf = (who, id) => (who === 'queen' ? 'Queen ' : 'King ') + X.ROYAL[id].title,
    both = `all flies +${Math.round((X.COUPLE - 1) * 100)}%`,
    kin = (who, id) => who === 'queen' && id === S().run.king,
    icy = () => S().pond === 'frozen',
    // On the frozen lake it snows. And there is a gene that makes any kind of rain worth more than half as much again.
    air = t => {
      if (/drizzl/.test(t)) t = t.replace('50%', Math.round(50 * TE.game.derived.x('rain.power')) + '%');
      return icy() ? t.replace(/\b(rain|drizzl)/g, 'snow') : t;
    },
    gives = (who, id) => air((kin(who, id) && X.ROYAL[id].again) || X.ROYAL[id].does),
    THING = { log: 1, stork: 1 }; // two are not frogs. They live on the far bank, and have their own way of getting there (deliveries.js)

  /* ---------- where they sit ---------- */
  // Side by side they are all about as large as each other, or nobody would ever see the peeper.
  const BUILD = { peeper: 0.82, dart: 0.86, glass: 0.88, redeye: 0.98, bullfrog: 1.06, cane: 1.06, goliath: 1.12, purple: 1.04, surinam: 1.06 },
    LANE = 1.01, // how near they wait: on the open water in front of your lily pad, and clear of your feet
    FRONT = 0.05, // and they are in front of whoever is asleep in the mud there
    THRONE = 0.45; // and how near they sit afterwards: a little behind you, one on each side
  // 90: the button that croaks. Further left there are reeds, or a bicycle.
  const slot = i => Math.max(90 + V.U * 0.06, V.hero.x - V.U * 0.21) + i * V.U * 0.125;
  const waits = i => q => {
    Object.assign(q, { x: slot(i), v: LANE + FRONT, y: V.waterY(LANE), size: V.U * 0.096 * (BUILD[q.id] || 1) });
    q.u = q.x / V.W;
  };
  const reigns = who => q => {
    const own = TE.paperToads.sat && TE.paperToads.THRONES[who], // out of paper they have a place that nobody else has (paper-toads.js)
      v = own ? own[1] : THRONE,
      one = { id: q.id, u: 0.5, v },
      d = who === 'king' ? -1 : 1;
    V.seat(one); // as large as the family would be there, and then a little larger
    const far = V.leafOf(V.hero).rx - V.hero.size * 0.06;
    Object.assign(q, { x: own ? own[0] * (V.W - (V.lane ? 40 : 0)) : V.hero.x + d * far, v, y: V.waterY(v), size: clamp(one.size * 1.2, V.U * 0.1, V.U * 0.15) });
    q.u = q.x / (V.W - (V.lane ? 40 : 0));
  };
  function newcomer(who, id, i) {
    // bed: if you go to sleep, so do they
    const q = V.somebody({ id, i: 80 + i, who, hats: ['crown'], name: titleOf(who, id), at: waits(i), bed: 1.2 + i * 0.07, wake: 0.1 });
    if (THING[id]) q.draw = c => prop(c, q);
    q.at(q);
    return q;
  }
  const royal = who => V.toads.find(q => q.reigns === who);
  // Whoever has always sat there moves over.
  const ASIDE = { king: { surinam1: [0.2, 0.66] }, queen: { bullfrog0: [0.93, 0.604] } };
  function moveOver(quietly) {
    const moved = TE.paperToads.sat ? {} : { ...(royal('king') && ASIDE.king), ...(royal('queen') && ASIDE.queen) };
    for (const q of V.toads) {
      if (q.at || q.away || q.up || q.on || q.home || q.dropY || q.show) continue;
      const [u, v] = moved[q.id + q.i] || V.SEATS[q.id][q.i];
      if (q.u === u && q.v === v) continue;
      const { x, y, size } = q;
      q.u = u;
      q.v = v;
      V.seat(q);
      if (!quietly && !V.calm) q.home = { x: x - q.x, y: y - q.y, t: 0, d: 0.45, size };
      V.toads.sort((a, b) => a.v - b.v);
      return; // one at a time, and the list has just been put in order
    }
  }
  function enthrone(q, who) {
    Object.assign(q, { i: who === 'king' ? 90 : 91, reigns: who, at: reigns(who) });
    if (!V.toads.includes(q)) V.toads.push(q);
    q.at(q);
    V.toads.sort((a, b) => a.v - b.v);
  }

  /* ---------- getting there ---------- */
  // Off the pad, into the water, along the way, and then whatever is next. On the ice they slide, and the log and the stork have their own ideas.
  const LEAP = 0.26;
  function send(q, way, o = {}) {
    q.trip = { way: way.slice(), t: -(o.wait || 0), pace: o.pace || 0.46, leap: !!o.leap, to: o.size || q.size, then: o.then };
  }
  function travel(q, dt) {
    const k = q.trip;
    if ((k.t += dt) < 0) return;
    let a = q.away;
    if (!a || a.kind !== 'court') {
      const p = V.place(q);
      q.hop = q.hopv = 0;
      a = q.away = { kind: 'court', x: p.x, y: p.y, v: q.v, size: p.size || q.size, sunk: 0, trail: [], x0: p.x, y0: p.y };
      a.dry = k.leap && !THING[q.id];
      k.t = 0;
    }
    for (const p of a.trail) p.t += dt;
    if (a.dry) {
      const j = ramp(k.t, 0, LEAP),
        [x, y] = k.way[0],
        d = Math.hypot(x - a.x0, y - a.y0) || 1,
        far = Math.min(1, (V.leafOf(q).rx - q.size * 0.03) / d);
      a.x = lerp(a.x0, a.x0 + (x - a.x0) * far, j);
      a.y = lerp(a.y0, a.y0 + (y - a.y0) * far, j) - Math.sin(j * Math.PI) * V.U * 0.05;
      if (j < 1) return;
      a.dry = false;
      a.y = lerp(a.y0, a.y0 + (y - a.y0) * far, 1);
      wet(q, a);
    } else if (!a.in) wet(q, a, true);
    const [x, y] = k.way[0],
      dx = x - a.x,
      dy = y - a.y,
      d = Math.hypot(dx, dy) || 1,
      stroke = q.id === 'log' ? 0.8 : q.id === 'stork' ? 0.35 + 1.3 * Math.max(0, Math.sin(k.t * 7)) : icy() ? 1.15 : 0.78 + 0.38 * Math.sin(k.t * 9),
      step = V.U * k.pace * stroke * dt;
    a.dx = dx / d;
    a.dy = dy / d;
    if (step >= d) {
      a.x = x;
      a.y = y;
      k.way.shift();
      if (!k.way.length) {
        q.trip = null;
        k.then(q, a);
      }
      return;
    }
    a.x += a.dx * step;
    a.y += a.dy * step;
    a.v = V.depthOf(a.y);
    if (a.v > 0.96) a.v += FRONT;
    a.size += (k.to - a.size) * Math.min(1, dt * 2.5);
    if (!THING[q.id]) a.sunk += (H.sunkTo(q) - a.sunk) * (1 - Math.exp(-dt * 13));
    if ((a.tick = (a.tick || 0) - dt) < 0) {
      a.tick = 0.055;
      a.trail.push({ x: a.x, y: a.y, t: 0, dx: a.dx, dy: a.dy });
      if (a.trail.length > 16) a.trail.shift();
      if (q.id === 'stork' && Math.random() < 0.25) V.ripple(a.x, a.y, V.U * 0.03);
    }
  }
  function wet(q, a, quietly) {
    a.in = true;
    if (THING[q.id]) return;
    a.sunk = quietly ? H.sunkTo(q) : 1;
    q.paint = icy() ? null : H.swimmer(q);
    if (quietly) return;
    V.splash(a.x, a.y, a.size * 0.8);
    A.sfx('plop', { size: 0.8, v: 0.8, pan: pan(a.x) });
  }
  // Up on to the pad, and out of the water a bit at a time. The scene sees to the landing.
  function climb(q, a) {
    q.away = null;
    q.home = { x: a.x - q.x, y: a.y - q.y, t: 0, d: 0.34, size: a.size };
    if (q.pad && !q.pad.k) q.reigns ? spread(q, 0.001) : (q.pad.up = 0);
    const { y, sunk } = a;
    q.paint = (c, draw) => {
      const k = q.home ? ramp(q.home.t, 0, 0.13) : 1;
      if (k >= 1 || icy()) return void ((q.paint = null), draw());
      c.save();
      c.beginPath();
      c.rect(0, 0, V.W, y);
      c.clip();
      c.translate(0, q.size * sunk * (1 - k));
      draw();
      c.restore();
    };
  }
  V.join('water', c => {
    for (const q of [...V.others, ...V.toads]) {
      const a = q.away;
      if (a && a.kind === 'court' && a.trail.length > 1 && q.id !== 'stork') H.wake(c, { ...a, kind: icy() ? 'ice' : '' }, V.U);
    }
  });
  V.join('pose', (q, pose) => {
    const a = q.away;
    if (!a || a.kind !== 'court') return;
    pose.open = pose.puff = 0;
    pose.look = { x: (a.dx || 0) * 0.8, y: (a.dy || 0) * 0.6 };
    if (icy() && a.in) pose.squash = 0.6;
  });

  /* ---------- a log and a stork, among the frogs ---------- */
  // They are painted by icons-ups.js, twelve times a second, on a small canvas that gets the air of the hour.
  const canvas = TE.lost.keep({});
  function prop(c, q) {
    const p = V.place(q),
      log = q.id === 'log',
      z = V.U * (log ? 0.068 : 0.118),
      w = log ? 2.7 : 1.3,
      h = TE.paperCourt.room(1.2),
      k = canvas[q.id] || (canvas[q.id] = { cv: document.createElement('canvas'), at: -9 });
    if (V.t - k.at > 0.08 || V.t < k.at || k.z !== z || k.dpr !== V.dpr) {
      Object.assign(k, { at: V.t, z, dpr: V.dpr });
      k.cv.width = Math.ceil(z * w * V.dpr);
      k.cv.height = Math.ceil(z * h * V.dpr);
      const g = k.cv.getContext('2d');
      g.setTransform(V.dpr, 0, 0, V.dpr, z * w * (log ? 0.5 : 0.42) * V.dpr, z * (h - 0.16) * V.dpr);
      TE.icons[log ? 'drawLog' : 'drawStork'](g, 0, 0, z, V.t, { dry: icy() });
      TE.light.wash(g, k.cv.width, k.cv.height, 'front');
    }
    const y = p.y - q.hop - (q.away && !log ? Math.abs(Math.sin(V.t * 7)) * z * 0.03 : 0);
    c.drawImage(k.cv, p.x - z * w * (log ? 0.5 : 0.42), y - z * (h - 0.16), z * w, z * h);
  }

  /* ---------- three of them ---------- */
  let here = '', // who is waiting, as far as the pond knows
    show = null; // somebody is being crowned: { t, q, ... }
  const calm = () => V.calm;
  const side = i => [slot(i) - V.U * 0.09, V.waterY(LANE)];
  function enter(q, i) {
    const swims = THING[q.id] || TE.paperToads.wet(q.id); // no leaf
    if (!swims) q.pad = { a: 0, k: 0 };
    if (calm()) {
      q.fade = 0;
      return void (q.pad && (q.pad.up = 0));
    }
    q.away = { kind: 'court', x: -V.U * 0.12, y: V.waterY(LANE), v: LANE + FRONT, size: q.size, trail: [] };
    const there = swims ? [q.x, q.y] : side(i);
    send(q, [there], {
      wait: 0.2 + (2 - i) * 0.6, // whoever sits furthest goes first
      pace: 0.34,
      then: (q, a) => (swims ? ((q.away = q.paint = null), V.ripple(q.x, q.y, q.size * 0.5)) : climb(q, a))
    });
  }
  // With dignity, and out of the picture.
  function leave(q, wait) {
    const off = () => (V.others = V.others.filter(o => o !== q));
    q.going = true;
    if (calm()) return void (q.out = 1);
    q.bow = V.t + 0.35 + rnd(0, 0.1);
    const wet = TE.paperToads.wet(q.id);
    if (!wet) V.after(wait + LEAP, () => (q.pad = { a: 0, k: 1, gone: true }));
    send(q, [[q.x - V.U * 0.11, V.waterY(LANE)], [-V.U * 0.14, V.waterY(LANE)]], { wait, leap: !wet, pace: 0.4, then: off });
  }
  // The pond agrees with the rules, whatever has happened to them: a save, a new life, a night away. quietly: they have been sitting there all along.
  function agree(quietly) {
    const R = S().run,
      ending = TE.finale && TE.finale.on,
      off = V.only || V.egg || ending,
      o = off ? null : R.court,
      key = o ? o.who + ' ' + o.ids : '';
    if (key !== here) {
      here = key;
      if (o) V.others = o.ids.map((id, i) => newcomer(o.who, id, i));
      else if (ending && !V.only) V.others.forEach((q, i) => q.going || leave(q, 0.3 + i * 0.3)); // they know when they are in the way
      else if (!show) V.others = [];
      if (o && !quietly) V.others.forEach(enter);
    }
    if (off) return;
    for (const who of ['king', 'queen']) {
      const q = royal(who),
        id = R[who];
      if (q && q.id !== id) V.toads = V.toads.filter(o => o !== q);
      if (!id || THING[id] || !X.ROYAL[id] || (q && q.id === id) || (show && show.who === who)) continue; // show: is on the way
      enthrone(newcomer(who, id, 0), who);
    }
  }

  /* ---------- one of them ---------- */
  // On a phone there is room for one voice at a time, and the narrator was first.
  const quietNow = () => !V.phone || $('#voice').classList.contains('off');
  const spot = q => {
    const { x, y } = whereOn(q, 'top', { ...V.where(q), size: V.place(q).size }, -5);
    return [x, y];
  };
  function glitter(q, n = 24) {
    const [x, y] = spot(q);
    if (calm()) return;
    V.burst(x, y, n, ['#ffe27a', '#fff6d6', '#ffd35a'], 1.1, 1.3);
    V.smack(x, y, q.size * 0.24, true);
  }
  // All of them, once.
  function hail() {
    A.sfx('hail');
    for (const q of many()) {
      q.puffTo = 1;
      q.puffT = 0.32;
      if (!calm()) V.hop(q, 0.45);
    }
  }
  function crowned({ who, id, couple }) {
    const q = V.others.find(q => q.id === id && !q.going),
      rest = V.others.filter(o => o !== q).sort((a, b) => b.x - a.x);
    here = '';
    if (!q || shut()) return void (V.others = []);
    show = { t: 0, who, id, couple, q };
    rest.forEach((o, i) => leave(o, i ? 0.9 : 2.1)); // the one on the right has something to say first
    A.sfx('fanfare');
    glitter(q);
    stare(q.x, whereOn(q, 'face').y, 1.4);
    const last = rest[0];
    if (last && last.id !== 'log')
      V.after(0.7, () => {
        if (V.others.includes(last) && quietNow()) V.say(last, pick(T.LOST), last.id === 'stork' ? 'A stork' : X.TOAD[last.id].name, 1.6);
      });
    if (THING[id]) {
      // he goes out in front, and comes in again at the back, where he has always been
      TE.deliveries.bought(X.UP[id], calm() ? 0 : 1.5);
      show.long = calm() ? 1 : 1.5 + (id === 'log' ? 4.4 : 2.9);
      V.after(show.long, () => {
        if (shut() || S().run[who] !== id) return;
        const [x, y] = headOf(id);
        over(id, x, y - V.U * 0.02, 2.8);
        if (S().flags['b_' + id]) TE.main.voice(`Long live ${titleOf(who, id)}.`, { p: 2 }); // or else he is still to be introduced (text.js, BEATS)
      });
      if (calm()) return void (V.others = rest);
      return void send(q, [[-V.U * 0.16, V.waterY(LANE)]], { wait: 0.5, pace: 0.6, then: () => (V.others = V.others.filter(o => o !== q)) });
    }
    if (!calm()) {
      q.hopv = V.U * 0.72;
      q.sqv = -5;
    }
    q.happy = 0.7;
    const from = { x: q.x, y: q.y, size: q.size };
    V.after(calm() ? 0.5 : 0.62, () => {
      V.others = V.others.filter(o => o !== q);
      if (shut()) return;
      TE.paperToads.wet(id) || leftover(from, q);
      enthrone(q, who);
      if (calm()) {
        q.fade = 0;
        q.pad = null;
        spread(q, 0.001);
        return V.after(0.5, () => seated(q));
      }
      q.pad = { a: 0, va: 0, y: 0, vy: 0, k: 0, grow: 0, t: 0 };
      q.away = { kind: 'court', x: from.x, y: from.y, v: LANE + FRONT, size: from.size, sunk: 0, trail: [], x0: from.x, y0: from.y, dry: true };
      const h = V.hero,
        d = who === 'king' ? -1 : 1;
      send(q, [[h.x + d * (V.leafOf(h).rx + h.size * 0.26), V.waterY(0.92)], [q.x + d * q.size * 0.25, q.y + q.size * 0.32]], {
        size: q.size,
        pace: 0.62,
        leap: true,
        then(q, a) {
          climb(q, a);
          V.after(0.36, () => seated(q));
        }
      });
    });
  }
  // There, and now everybody has something to say.
  function seated(q) {
    if (!show || shut() || !V.toads.includes(q)) return void (show = null);
    show.sat = show.t;
    glitter(q, 34);
    V.after(calm() ? 0 : 0.12, () => {
      if (shut()) return;
      hail();
      gift(q, 2.8);
      TE.main.voice(line(show ? show.who : q.reigns, q.id), { p: 4 });
      if (X.ROYAL[q.id].now) flood(X.ROYAL[q.id].now);
    });
    if (show.couple) V.after(1.7, pair);
  }
  const line = (who, id) => (TE.main.once('crown_' + id) && T.CROWNED[id] && air(T.CROWNED[id])) || `Long live ${titleOf(who, id)}.`;
  // The two of them, past you. You are sitting in the middle of it.
  function pair() {
    const [k, q] = ['king', 'queen'].map(royal),
      h = V.hero,
      at = (o, secs, x, y) => {
        o.aimAt = { x, y, t: V.t + secs };
        o.thinkIn = 0;
      },
      note = (o, deg) => {
        A.sfx('sing', { id: o.id, deg, pan: pan(o.x) });
        TE.answers.puffNote(o, deg, true);
        o.puffTo = 1;
        o.puffT = 0.25;
        if (!calm()) V.hop(o, 0.5);
      };
    if (!k || !q || shut()) return;
    at(k, 3, ...faceOf(q));
    at(q, 3, ...faceOf(k));
    V.after(0.3, () => (note(k, 0), at(h, 0.6, k.x, whereOn(k, 'face').y)));
    V.after(0.95, () => (note(q, 2), at(h, 0.6, q.x, whereOn(q, 'face').y)));
    V.after(1.6, () => {
      if (shut()) return;
      note(k, 4);
      note(q, 2);
      at(h, 1.6, h.x, whereOn(h, 'head', h, 2).y); // straight ahead
      const { y } = whereOn(h, 'top', V.where(h), 20 + tall(h.hats) / 1.1); // it goes over all of your hats
      V.pop(h.x, y, both, { size: V.U * 0.05, col: '#ffe27a', life: 2.2, rise: 0.05 });
      if (TE.main.once('couple')) TE.main.voice(T.COUPLE, { p: 3 });
    });
  }
  // What it is that they do for you, over their heads.
  const over = (id, x, y, life = 2.4, who = 'king') => {
    const R = X.ROYAL[id];
    V.pop(x, y, kin(who, id) && R.again ? both : air(R.tag), { size: Math.max(13, V.U * 0.03), col: '#ffe27a', weight: 700, life, rise: 0.03 });
  };
  function gift(q, life, up = 0) {
    const [x, y] = spot(q);
    over(q.id, x, y - V.U * 0.035 - up, life, q.reigns);
  }
  // The head of a log, and of a stork, on the far bank. The log's is the crown.
  const headOf = id => (id === 'log' ? [V.W * 0.47, V.waterY(0) - V.U * 0.165] : [V.kingAt().x + V.U * 0.05, V.kingAt().y - V.U * 0.275]);
  // The pad that somebody has left. It goes under after a moment.
  const pads = [];
  const leftover = (p, q) => pads.push({ ...whereOn(q, 'pad', p), t: 0, notch: q.u * 9 + LANE * 5 });
  V.join('among', () =>
    pads.map(p => ({
      v: LANE + FRONT,
      draw: c => V.pad(c, p.x, p.y, p.rx, p.notch, 'front', 1, { a: 0, k: 1 - soft(ramp(p.t, 0.2, 0.6)) })
    }))
  );

  /* ---------- being touched ---------- */
  V.join(
    'toad',
    (q, x, y) => {
      if (V.others.includes(q)) {
        if (q.going || q.away) return true;
        S().quiet = 0;
        if (!THING[q.id]) A.sfx('ribbit', { id: q.id, pan: pan(q.x) });
        else A.sfx(q.id === 'log' ? 'log' : 'clatter', { level: 0.6 });
        if (q.id === 'log') V.ripple(q.x, q.y, V.U * 0.08);
        else if (!calm()) V.hop(q, 0.6);
        if (quietNow() && (Math.random() < 0.5 || !q.asked)) {
          V.say(q, pick(T.ASKED[q.id] || T.ASKED.all), q.name, 1.7);
          q.asked = true;
        }
        point(q.id);
        return true;
      }
      if (!q.reigns) return false;
      if (!TE.game.canLick()) TE.game.cheer(q.id);
      const said = air(pick((Math.random() < 0.4 && T.REIGN[q.id]) || T.REIGN.all));
      q.sqv = -5;
      q.happy = 0.5;
      q.puffTo = 1;
      q.puffT = 0.25;
      if (!calm()) V.hop(q, 0.6);
      A.sfx('ribbit', { id: q.id, pan: pan(q.x) });
      V.say(q, q.id === 'peeper' ? said.toUpperCase() : said, q.name, 2);
      gift(q, 2.4, bubble() + q.size * 0.28);
      glance(q.reigns);
      TE.game.emit('pet', q);
      return true;
    },
    true
  );
  // The same for the two who are not frogs. Whoever answers for them asks here (answers-far.js).
  function tell(id) {
    const [x, y] = headOf(id);
    V.say({ x, y: y + V.U * 0.02, size: V.U * 0.02, dropY: 0, hop: 0 }, pick(T.REIGN[id]), titleOf('king', id), 2);
    over(id, x, y - bubble());
    glance('king');
  }
  const bubble = () => Math.max(13, V.U * 0.03) * 2.5 + V.U * 0.025; // how much room it takes to say something

  /* ---------- somebody new, every few seconds ---------- */
  // They climb out of her back, whoever they are, and go and sit with the others. One at a time.
  const kids = [];
  const TOGO = 1.5;
  function joined(id) {
    const q = ['king', 'queen'].map(royal).find(q => q && q.id === 'surinam' && !q.away && !q.home),
      had = V.toads.length;
    if (kids.length) return;
    V.syncToads();
    if (V.toads.length > had || !q || shut() || calm()) return; // there was a seat for them, so they have come by themselves
    const list = V.toads.filter(o => o.id === id && !o.at && !o.on && !o.up && !o.away),
      o = list.length ? pick(list) : null,
      [x, y] = o ? [o.x, o.y - o.size * 0.1] : [q.x + (q.x < V.hero.x ? -1 : 1) * V.U * 0.3, q.y];
    kids.push({ id, t: 0, q, o, x, y, x0: q.x, y0: q.y - q.size * 0.3, size: V.U * 0.05 * (BUILD[id] || 1) });
    q.sqv += 3;
  }
  V.join('among', () =>
    kids.map(k => {
      const t = ramp(k.t, 0.12, TOGO),
        n = Math.max(2, Math.round(Math.hypot(k.x - k.x0, k.y - k.y0) / (V.U * 0.13))),
        x = lerp(k.x0, k.x, t),
        y = lerp(k.y0, k.y, t),
        up = Math.abs(Math.sin(t * n * Math.PI)) * V.U * 0.05,
        size = k.size * ramp(k.t, 0, 0.16) * (1 - 0.6 * ramp(k.t, TOGO - 0.12, TOGO)),
        pose = { look: { x: Math.sign(k.x - k.x0) * 0.7, y: 0 }, squash: -up / (V.U * 0.07) };
      return {
        v: V.depthOf(y) + (t < 0.2 ? 0.2 : 0),
        draw: c => TE.toads.drawToad(c, k.id, x, y - up, size, pose, V.dpr, 'near', V.sideOf({ x }))
      };
    })
  );
  // Many more of everybody, all at once.
  function flood(n) {
    X.TOADS.filter(q => TE.game.bought(q.id)).forEach((q, i) =>
      V.after(0.5 + i * 0.16, () => shut() || TE.arrivals.bought({ id: q.id, n, before: 0, gift: true }))
    );
  }

  /* ---------- every frame ---------- */
  let game = null,
    wired = false,
    asks = null, // they have come, and nobody has said anything yet
    told = null;
  function step(dt) {
    if (game !== TE.game) {
      game = TE.game;
      show = null;
      V.stage.court = () => !!show;
      asks = S().run.court;
      game.on('court', o => (asks = o)).on('crowned', crowned).on('joined', joined);
      game.on('toad', p => p.auto || p.gift || paid()).on('upgrade', (u, auto) => auto || paid());
      game.on('stretch', p => !p.auto && performance.now() - pressed < 500 && paid()); // on the page, that is, and not in the pond
      if (!wired) {
        wired = true;
        $('#panels').addEventListener('pointerdown', () => (pressed = Infinity), true);
        for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => pressed === Infinity && (pressed = performance.now()), true);
      }
      agree(true);
    }
    agree();
    // The first time ever it is explained, in few words, unless the card about last night is just saying so. After that they only turn up.
    if (asks && !told && TE.main.once('court_' + asks.who)) TE.main.voice(T.WANTED[asks.who], { p: 4, keep: 1, need: 1 });
    asks = told = null;
    if (!shut()) moveOver(!show);
    for (const q of [...V.others, ...V.toads]) {
      if (q.trip) travel(q, dt);
      if (q.fade !== undefined && (q.fade += dt / 0.5) >= 1) q.fade = undefined;
    }
    for (const q of V.others) {
      const p = q.pad;
      if (THING[q.id]) q.busy = 0.1; // or it would hop now and then, as they all do
      if (q.out) {
        q.pad = { a: 0, k: Math.max(0, (q.out -= dt / 0.5)) };
        if (q.out <= 0) V.others = V.others.filter(o => o !== q);
      } else if (p && p.gone) p.k = Math.max(0, p.k - dt * 3);
      else if (p && p.up < 0.3) p.k = (calm() ? soft : past)(ramp((p.up += dt), 0, 0.3));
    }
    $('#pond').classList.toggle('court', V.others.length > 0);
    if (show && (show.t += dt) > (show.long || (show.sat ? show.sat + (show.couple ? 4 : 1.6) : 9))) show = null;
    for (const list of [pads, kids])
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.t += dt;
        if (list === pads ? p.t < 0.6 : p.t < TOGO && !shut()) continue;
        list.splice(i, 1);
        if (list === pads || shut()) continue;
        if (p.o && V.toads.includes(p.o)) {
          p.o.sqv += 5;
          p.o.happy = Math.max(p.o.happy || 0, 0.3);
        } else V.ripple(p.x, p.y, V.U * 0.03);
      }
  }
  V.join('step', step);
  V.join('pose', (q, pose) => {
    if (!q.reigns && !q.who) return;
    const k = q.out ? q.out : q.fade;
    if (k !== undefined) pose.fade = clamp(k, 0, 1);
    if (q.id !== 'purple' || !q.reigns) return;
    // This one only looks up when nobody has touched anything for ten seconds. From then on it counts.
    q.shy = clamp((q.shy === undefined ? 1 : q.shy) + (S().quiet >= 10 ? -0.02 : 0.06), 0, 1);
    pose.blink = Math.max(pose.blink, q.shy);
    pose.squash += 1.1 * soft(q.shy);
  });
  A.SFX.fanfare = (d, t) => {
    const { tone, hiss, triad, degree, hz } = A.kit,
      c = triad(),
      up = k => degree(c[k % 3] + 5 * Math.floor(k / 3)) + 24,
      horn = (at, k, long, l) =>
        [0, -12].forEach((o, i) => {
          const f = hz(up(k) + o),
            path = [[0, 800], [0.07, i ? 1200 : 2300], [long, 1100]];
          tone(d, t + at, 'sawtooth', [[0, f * 0.97], [0.03, f]], [[0.018, l * (i ? 0.7 : 1)], [long * 0.8, l * 0.7], [long, 0]], { type: 'lowpass', q: 1, path });
        }),
      tune = [[0, 0, 0.13], [0.17, 0, 0.07], [0.26, 0, 0.07], [0.35, 1, 0.13], [0.52, 2, 0.13], [0.69, 3, 0.62]];
    tune.forEach(([at, k, long]) => horn(at, k, long, 0.1));
    [1, 2].forEach(k => horn(0.69, k, 0.6, 0.055));
    hiss(d, t + 0.69, 0.5, 0.05, 5200, 2600, 0.8);
    A.duck(0.35, 1.3);
  };
  // Everybody you have, on one chord, the low ones first.
  A.SFX.hail = (d, t) => {
    const { VOICES, out, degree, triad } = A.kit,
      c = triad(),
      chord = [0, c[1], c[2], 5, 5 + c[1], 5 + c[2], 10],
      low = { bullfrog: 1, goliath: 1, cane: 1, spadefoot: 1 },
      kinds = Object.keys(A.state.counts).filter(id => A.state.counts[id] > 0 && VOICES[id] && id !== 'golden');
    kinds
      .sort((a, b) => (low[b] || 0) - (low[a] || 0))
      .slice(0, A.light ? 5 : 7)
      .forEach((id, i) => VOICES[id](out(d, [0, -0.6, 0.6, -0.35, 0.35, -0.8, 0.8][i], t), t + i * 0.035, degree(chord[i]), 0.95 * A.even(id)));
    VOICES.you(d, t + 0.05, degree(5), 0.8);
  };

  /* ---------- on the page ---------- */
  // One card at the top of the shop while they wait, and after that a line for each of them who reigns. Whoever does not want to choose
  // is left in peace: after a minute, or as soon as something further down has been bought, only the heading is left. A tap opens it again.
  const box = el('div', 'court');
  box.id = 'court';
  box.setAttribute('aria-live', 'polite'); // somebody who cannot see the pond hears that they have come
  const MINUTE = 60000;
  let drawn = null, // what is on it: 'king log,dart,cane' while they wait
    came = -1e9, // when, if you were looking
    since = 0, // when it was last opened, by itself or by you
    folded = false,
    spent = false, // something further down has been bought since then
    looked = -1e9, // when this page was last open
    pressed = -1e9; // when anybody last pressed anything in the shop. Until they let go, that is now
  const quick = () => calm() || !box.animate,
    paid = () => (spent = !!box.querySelector('.who')); // before they were there it does not count
  function face(cv, id, w, h) {
    if (THING[id]) return P.icon(cv, h, TE.icons.UPS[id]);
    P.paint(cv, w, h, c => {
      if (TE.paperIcons.face(c, id, w, h, { hats: ['crown'] })) return;
      const k = Math.min(h * (TE.toads.LOOKS[id].scale > 1.2 ? 0.55 : 0.62), TE.paperToads.widest(id, w)), // with room for a crown
        y = id === 'surinam' ? TE.paperToads.lying(0.72, 0.84) : id === 'flying' ? 0.8 : 0.88;
      TE.backdrop.pad(c, w / 2, h * 0.88, w * 0.44, null, { notch: -0.5 });
      TE.toads.drawToad(c, id, w / 2, h * y, k, { look: { x: 0.2, y: -0.1 }, hats: ['crown'] }, 2);
    });
  }
  function card(o) {
    const n = el('section', 'wanted', `<h2><button aria-expanded="true">${esc(T.TITLE[o.who])}</button></h2><p>${esc(T.LASTS)}</p><div></div>`),
      list = n.lastChild;
    n.setAttribute('aria-label', T.TITLE[o.who]);
    n.querySelector('button').onclick = e => {
      if (e.detail) e.currentTarget.blur(); // so that the space bar goes back to catching flies
      if (!e.detail || performance.now() - since > 400) fold(!folded);
    };
    for (const id of o.ids) {
      const t = esc(titleOf(o.who, id)),
        more = kin(o.who, id) ? ` <em>The king's own kind: ${both} as well.</em>` : '',
        r = el('div', 'who', `<canvas></canvas><b>${t}</b><p>${esc(gives(o.who, id))}${more}</p><button class="choose" aria-label="Choose ${t}">Choose</button>`);
      r.dataset.id = id;
      face(r.firstChild, id, 56, 52);
      r.lastChild.onclick = e => {
        if (e.detail && performance.now() - came < 700) return; // it has only just come, so that was meant for something else
        choose(id, r, !e.detail);
      };
      list.append(r);
    }
    return n;
  }
  function choose(id, r, keyboard) {
    if (box.classList.contains('decided') || !TE.game.crown(id)) return;
    box.classList.add('decided');
    for (const q of box.querySelectorAll('.who')) {
      q.classList.toggle('not', q !== r);
      q.lastChild.disabled = true;
    }
    // It stays where it is for a moment, so that a second tap does not buy whatever comes up from underneath.
    setTimeout(() => {
      box.classList.remove('decided');
      drawn = null;
      P.refresh();
      if (keyboard && box.firstChild) box.firstChild.focus({ preventScroll: true });
    }, 1100);
  }
  const low = t => t[0].toLowerCase() + t.slice(1);
  // Who reigns, and what it does. One line each.
  function lines() {
    const R = S().run,
      list = ['king', 'queen'].filter(who => X.ROYAL[R[who]]).map(who => [who, titleOf(who, R[who]), low(gives(who, R[who]))]);
    if (R.king && R.king === R.queen) list.push(['couple', 'A couple', both + '.']);
    return list.map(([k, t, does]) => {
      const n = el('p', 'reign', `<canvas></canvas><span><b>${esc(t)}:</b> ${esc(does)}</span>`);
      n.dataset.who = k;
      n.tabIndex = -1;
      n.onclick = () => n.classList.toggle('open'); // on a phone it is one line, and the rest of it when you touch it (style.css)
      if (k !== 'couple') face(n.firstChild, R[k], 30, 28);
      else n.firstChild.remove();
      return n;
    });
  }
  // It gets longer or shorter. keep: and whatever you are reading underneath stays where it is.
  function change(how, keep) {
    const Q = $('#p-pond'),
      top = Q.getBoundingClientRect().top,
      seen = n => !box.contains(n) && n.offsetParent && n.getBoundingClientRect().bottom > top + 60,
      stay = keep && Q.scrollTop > 4 && [...Q.querySelectorAll('h2, .offer')].find(seen),
      y = stay && stay.getBoundingClientRect().top,
      was = box.offsetHeight;
    how();
    if (stay) Q.scrollTop += stay.getBoundingClientRect().top - y;
    else if (!quick())
      box.animate([{ height: was + 'px' }, { height: box.offsetHeight + 'px' }], { duration: 320, easing: 'cubic-bezier(.3,.9,.35,1)' });
  }
  function fold(on, keep) {
    const n = box.querySelector('.wanted');
    since = performance.now();
    spent = false;
    if (on === folded || !n) return;
    folded = on;
    change(() => {
      n.classList.toggle('folded', on);
      n.querySelector('h2 button').setAttribute('aria-expanded', !on);
    }, keep);
  }
  // Asked eight times a second. Nothing moves while somebody is pressing things underneath, nor while the last one is still being put away.
  function page() {
    const R = S().run,
      o = R.court,
      key = [o ? o.who + ' ' + o.ids : '', R.king, R.queen].join('|'),
      now = performance.now(),
      open = now - looked < 500,
      back = now - looked > 3000; // you have only just come to this page, and have a minute from now
    looked = now;
    if (box.classList.contains('decided') || (drawn !== null && now - pressed < 1500)) return;
    if (key === drawn) {
      const here = box.matches(':hover') || box.contains(document.activeElement); // somebody is just making up their mind
      if (back) since = now;
      const past = o && box.firstChild.getBoundingClientRect().bottom < $('#p-pond').getBoundingClientRect().top + 140; // you are further down, and hardly see it
      if (o && !folded && ((spent && past) || now - since > MINUTE) && !here) fold(true, true);
      return;
    }
    const draw = () => box.replaceChildren(...(o ? [card(o)] : []), ...lines());
    drawn = key;
    since = now;
    folded = spent = false;
    if (open) {
      came = now;
      return change(draw, true);
    }
    if (o) $('#p-pond').scrollTop = 0; // you have come to see who it is
    draw();
  }
  // This one, says the page.
  function point(id) {
    if (S().flags.egg) return;
    if (P.tab !== 'pond') P.show('pond');
    fold(false);
    const Q = $('#p-pond'),
      r = box.querySelector(`.who[data-id="${id}"]`);
    if (!r) return;
    const a = r.getBoundingClientRect(),
      b = Q.getBoundingClientRect(),
      end = Q.scrollTop + a.bottom - b.top; // as near to the top as it can be with all of this one in sight
    if (a.top < b.top + 50 || a.bottom > b.bottom) Q.scrollTo({ top: Math.max(0, end - Q.clientHeight + 8), behavior: quick() ? 'auto' : 'smooth' });
    light(r);
  }
  function light(n) {
    if (!n) return;
    n.classList.remove('here');
    n.offsetWidth;
    n.classList.add('here');
    n.classList.toggle('still', quick());
    clearTimeout(n._here);
    n._here = setTimeout(() => n.classList.remove('here'), 2600);
  }
  const glance = who => light(box.querySelector(`.reign[data-who="${who}"]`));
  // For the card that says how long you were gone.
  function news() {
    told = true;
    fold(false);
    const { who, ids } = S().run.court,
      frogs = ids.filter(id => !THING[id]).length,
      list = [frogs && ['', 'a frog', 'two frogs', 'three frogs'][frogs], ...ids.filter(id => THING[id]).map(id => 'a ' + id)].filter(Boolean),
      t = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0];
    return `${t[0].toUpperCase() + t.slice(1)} are here about being ${who}.`;
  }

  TE.court = {
    box,
    page,
    tell,
    flood,
    waiting: () => !!(TE.game && S().run.court),
    open: () => !!(TE.game && S().run.court) && !folded,
    // The page is open, and still nobody could know that they are here: it is all further up.
    unseen() {
      const n = box.querySelector('.wanted');
      return !n || n.getBoundingClientRect().bottom < $('#p-pond').getBoundingClientRect().top + $('#autoBar').offsetHeight + 8;
    },
    // you have been away, and they have not only just come
    settle() {
      if (!show) here = '?';
      agree(true);
    },
    news
  };
})(typeof window !== 'undefined' ? window : globalThis);
