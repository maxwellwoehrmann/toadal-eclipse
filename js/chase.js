/* Toadal Eclipse: the one that gets away.
   There is one fly that you will not catch. At the twentieth all the others leave, and it hangs in front of the Moon, and you find out
   how far away the Moon is and how long your tongue. That is the whole game, so it happens once, and nothing else goes on meanwhile.
   Three things come of it. The game says what it is called. The fly begins to write (main.js). And the ladder beside the pond does not
   stop at its top any more, but goes on to the Moon.
   The rules come first, and need no screen. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});

  /* ---------- the rules ---------- */
  // now: the scene, while it is on. As long as there is one the narrator speaks of nothing else (ui.js).
  const F = (TE.chase = { now: null });
  // The twentieth fly of the first life, and never again. Whoever has lived more than once has always known about it.
  F.due = S => !S.flags.bent && !S.life.metas && S.life.caught >= 20 && S.run.secs > 25;
  // How many metres it is to the Moon you are stretching for: m, unless there is none up there, because you have eaten it and have not put
  // it back, or you can touch it already, or you do not stretch yet. Then it is 0, and nothing is shown.
  F.far = (S, D, m) => (S.flags.moonless || S.flags.egg || !(S.flags.bent || S.life.metas) || D.reach >= m ? 0 : m);
  // What there is missing, for a tongue that is this long.
  F.short = (reach, m) => {
    const n = m - reach;
    return 'short by ' + (n < 1e9 ? n.toLocaleString('en-US', { maximumFractionDigits: reach < 100 ? 1 : 0 }) + ' m' : TE.dist(n));
  };
  // Where it is now, once it has got there. next: what you have licked in the meantime and has not been told yet. That comes with a sentence of
  // its own about the fly, all but your own face.
  F.where = (S, ladder, next) => (next.some(q => q.mark.fly) ? '' : S.run.marks < 2 ? TE.text.SAY.daisy : ladder[S.run.marks].fly);
  // The game says its own name twice: now, when you have just licked your own eyebrow, and at the very end. It is owed (S.flags.title is 1)
  // from the moment you can reach that until it has been shown (2), so it does not get lost if the page is closed just then. An older pond
  // never owes it.
  F.owe = S => {
    if (!S.life.metas && !S.flags.title) S.flags.title = 1;
  };
  // The card from the daisy belongs to the first evening. Ponds from before there was one may still be waiting for it (S.flags.card).
  F.late = (S, id) => id === 'daisy' && S.life.metas > 0;
  // Does the fly write from there? Not to somebody who has eaten a Moon.
  F.writes = (S, id) => !S.life.eclipses && !F.late(S, id);
  if (!TE.scene) return;

  const V = TE.scene,
    A = TE.audio,
    { SAY } = TE.text,
    { TAU } = TE.draw;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp = (a, b, t) => a + (b - a) * t,
    soft = t => t * t * (3 - 2 * t),
    ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const CREAM = '#fff6d6',
    INK = '#0d3a35',
    FAT = '"Bagel Fat One","Baloo 2",sans-serif';
  const moon = () => [V.moon.x * V.W, V.moon.y * V.H, V.moon.r * Math.min(V.W, V.H * 1.15)],
    over = () => V.leaving || V.egg || V.only || !!(TE.finale && TE.finale.on); // there is something larger going on

  /* ---------- the fly in front of the Moon ---------- */
  const IN = 1.3, // how long it takes to get there
    READ = 1.6, // however quick you are, the first sentence is there for this long before he tries
    PATIENT = 4, // and if you do nothing he tries by himself
    UP = 0.2, // half-way up the sky
    HELD = 3.2, // at full stretch, and until somebody who reads slowly has read how much is missing
    HOME = 0.34,
    OFF = 1.4, // it is in no hurry
    WIDE = 0.125, // almost twice as large as the others
    PUSH = [0.35, 0.75, 1.15, 2.05, 2.45]; // he tries harder, three times, and then twice more
  let C = null,
    L = null, // where the ladder is
    gerald = 10; // so long it waits for him, if he has moved in and has not caught anything yet
  // Is there anything on that should be over first?
  function look() {
    const S = TE.game.state;
    if (C || !F.due(S) || S.specials.length || V.taken('chase') || TE.ui.showing() || document.querySelector('.back,.post')) return;
    if (V.whip || V.carry || V.lent || (S.flags.gerald && (gerald -= 0.25) > 0)) return;
    const f = V.newFly('fly', { x: -V.U * 0.1, y: V.H * 0.42, size: V.U * WIDE, grow: 1, held: true, paint });
    C = F.now = { t: 0, seen: V.t, f, from: [f.x, f.y], push: -9, tap: false };
    V.flies.push(f);
    V.lookAt = f;
    // The others find that they are wanted elsewhere. Whoever is still in the picture can still be caught.
    for (const o of V.flies) {
      if (o === f || o.special || o.held) continue;
      Object.assign(o, { still: false, perch: null, wait: 0, flee: 2.6 });
      o.wx = o.x < V.W / 2 ? -120 : V.W + 120;
      o.wy = o.y - V.H * 0.06;
    }
    A.sfx('buzz'); // it is the only one that you can hear
  }
  // Nobody comes by in the meantime, and nobody comes back before it has gone.
  function keepClear() {
    const S = TE.game.state;
    S.nextSpecial = Math.max(S.nextSpecial, 2);
    S.guestIn = Math.max(S.guestIn, 3);
    if (S.rain.left <= 0) S.rain.next = Math.max(S.rain.next, 3);
    if (C.off !== undefined) return;
    V.spawnIn = 0.2;
    for (const o of V.flies) if (o !== C.f && !o.special && (o.x < -40 || o.x > V.W + 40 || o.y < -40)) o.dead = true;
  }
  const say = (text, o) => text && TE.main.voice(text, { p: 7, cue: 1, tag: 'chase', ...o });
  function step(dt) {
    stepTitle(dt);
    stepRope(dt);
    stepGoal(dt);
    if (!C) return;
    if (over()) return end();
    TE.game.holdStreak(); // the run of catches is not over, there is only nothing to catch
    keepClear();
    if (!V.stage.pond() && !V.stage.powers()) C.t += dt; // or else there is something in front of it
    const f = C.f,
      was = f.x;
    if (C.off === undefined) hang(f);
    else if (leave(f)) return end(true);
    if (dt > 0) f.rot += (clamp((f.x - was) / dt / V.U, -1, 1) * 0.5 - f.rot) * Math.min(1, dt * 9);
    // Everybody looks at it, with both eyes open.
    const a = V.hero.awe,
      away = a && a.says && V.t < a.until; // he is still looking at the shop (page.js)
    if (!away) V.hero.awe = { x: f.x, y: f.y, from: C.seen, until: V.t + 0.2 };
    for (const q of V.toads) q.awake = V.t + 0.2;
    if (C.on === undefined) {
      if (C.t < IN || elsewhere()) return;
      C.on = C.t;
      say(SAY.bent);
    }
    if (C.tried === undefined) return void (C.t - C.on > (C.tap ? READ : PATIENT) && free() && attempt());
    if (C.off === undefined) stretch(dt);
  }
  // In from the side, over the pond, and up, with something wrong with one wing. Then it hangs there, and moves a little.
  function hang(f) {
    const [mx, my, r] = moon(),
      k = soft(ramp(C.t, 0, IN)),
      limp = V.calm ? 0 : (1 - k) * V.U * 0.022 * Math.abs(Math.sin(C.t * 7)),
      x = mx + Math.sin(C.t * 1.9) * r * 0.05,
      y = my + Math.sin(C.t * 2.7) * r * 0.05,
      cx = lerp(C.from[0], mx, 0.55),
      cy = Math.min(my, V.hudH + V.U * 0.1);
    f.x = lerp(lerp(C.from[0], cx, k), lerp(cx, x, k), k);
    f.y = lerp(lerp(C.from[1], cy, k), lerp(cy, y, k), k) + limp;
    TE.paperFlies.hang(f, k, r);
  }

  /* ---------- how far you get ---------- */
  const elsewhere = () => V.lent || TE.ui.telling(SAY.reflex), // the first thing you eat off a price is a story of its own, and the fly waits for it
    free = () => !V.whip && !elsewhere() && !V.carry && !V.tongues.some(g => g.q === V.hero && !g.over);
  const wide = text => {
    V.c.save();
    V.c.font = `100px ${FAT}`;
    const w = V.c.measureText(text).width / 100;
    V.c.restore();
    return w;
  };
  // As large as there is room for, over the end of the tongue and under the Moon. That says how far up the tongue may go.
  const size = () => Math.min((V.W * 0.8) / C.em, V.U * 0.075);
  function attempt() {
    const S = TE.game.state,
      g = TE.game;
    C.tried = C.t;
    C.knew = S.life.moonTaps > 0; // that is one of your tries at the Moon, and it need not have been the first. It counts once it is over: open()
    C.text = F.short(g.derived.reach, g.moonM());
    C.em = wide(C.text);
    V.strained = true;
    const at = tip(0),
      m = V.mouthOf(V.hero);
    C.g = V.shoot(V.hero, { ...at, dead: true }, { w: 1.75, hold: 99, out: UP, onHit: atFullStretch });
    C.g.bend = clamp((at.x - m.x) / (at.y - m.y), -1, 1) * 0.1; // taut, and as far from his other eye as that allows
    C.wide = C.g.w;
  }
  // The end of the tongue. more: how hard he is trying, 0 to about 1.
  function tip(more) {
    const [mx, my, r] = moon(),
      m = V.mouthOf(V.hero),
      k = Math.min(0.55, (m.y - my - r - size() * 1.75) / (m.y - my)) + 0.022 * more;
    return { x: lerp(m.x, mx, k), y: lerp(m.y, my, k) };
  }
  function atFullStretch() {
    if (!C) return;
    C.full = C.t;
    A.sfx('creak', { k: 0.7 });
    A.sfx('miss');
    if (!C.knew) say(TE.main.moonSays(0), { secs: 5 });
  }
  const heave = t => (t < 0 || t > 0.5 ? 0 : t < 0.07 ? t / 0.07 : Math.exp((0.07 - t) * 9));
  function stretch(dt) {
    const g = C.g,
      q = V.hero;
    V.tied = true; // so nobody else sends it after a fly
    if (g.over && C.home === undefined) C.home = C.t; // somebody has had hold of it, or it is home
    if (C.home !== undefined) {
      V.strained = false;
      if (C.t - C.home > 0.12) off();
      return;
    }
    if (C.full === undefined || g.loose) return;
    const t = C.t - C.full,
      more = V.calm ? 0 : PUSH.reduce((a, p) => a + heave(t - p), heave(V.t - C.push)),
      p = tip(more);
    for (const at of PUSH) if (t >= at && t - dt < at) A.sfx('creak', { k: 0.7 + Math.min(at, 1.2) * 0.3 });
    g.target.x = g.tx = p.x;
    g.target.y = g.ty = p.y + (V.calm ? 0 : Math.sin(V.t * 190) * V.U * 0.0016 * (1 + more));
    g.w = C.wide * (1 - 0.12 * more);
    if (!V.calm) q.sq += (-0.34 - 0.3 * more - q.sq) * Math.min(1, dt * 14); // it takes all of you
    if (t < HELD) return;
    g.loose = true;
    g.hold = g.t - g.out;
    g.back = HOME;
    A.sfx('twang', { k: 0.25 });
  }
  // It has seen enough, and everybody else comes back.
  function off() {
    C.off = C.t;
    C.from = [C.f.x, C.f.y];
    V.spawnIn = 0;
    if (C.knew) say(SAY.missed, { secs: 2.4 });
  }
  // And now there is something to buy, and somewhere to begin.
  function open() {
    TE.game.state.flags.bent = 1;
    TE.game.state.life.moonTaps++;
    TE.ui.climb();
    TE.ui.refresh();
    TE.main.save();
  }
  // To the daisy, which is one of the things on the ladder. It is thirty centimetres away.
  function leave(f) {
    if (!TE.game.state.flags.bent && C.t > C.off + 0.35) open();
    const k = ramp(C.t, C.off, C.off + OFF),
      e = soft(k),
      n = $('#climb .stop[data-id="daisy"]'),
      l = ladder(),
      [x, y, z] = n && l ? [l.x, l.y + (l.h * parseFloat(n.style.top)) / 100 - 8, 22] : [V.W + V.U * 0.1, V.H * 0.3, V.U * 0.06],
      [x0, y0] = C.from,
      cx = lerp(x0, x, 0.4),
      cy = Math.max(y0, y) + V.U * 0.14;
    f.x = lerp(lerp(x0, cx, e), lerp(cx, x, e), e);
    f.y = lerp(lerp(y0, cy, e), lerp(cy, y, e), e) + (V.calm ? 0 : Math.sin(C.t * 13) * V.U * 0.007 * (1 - k));
    f.size = lerp(V.U * WIDE, z, e);
    return k >= 1;
  }
  function end(there) {
    if (C.g && !C.g.over) C.g.hold = 0;
    if (V.lookAt === C.f) V.lookAt = null;
    C.f.dead = true;
    V.strained = false;
    C = F.now = null;
    if (!there) return;
    TE.ui.climb();
    // The fly was only in front of it. What he wants from now on is written under the Moon, and where the fly is keeps until that has been read.
    goal = 0;
    sum = [`Reach ${TE.data.MEALS[0].the}`, TE.dist(TE.game.moonM()) + ' to go'].map(text => ({ text, em: wide(text), keep: {} }));
    say(SAY.goal, { secs: GOAL });
    $('#pond').classList.add('titled'); // the small names beside the ladder wait, as they do for the title
  }

  /* ---------- where all this is going ---------- */
  const GOAL = 5.6; // so long, and the flies come back in the meantime
  let goal = null, // how long it has been there
    sum = []; // the two lines of it
  function stepGoal(dt) {
    if (goal === null) return;
    const done = () => {
      goal = null;
      $('#pond').classList.remove('titled');
    };
    if (over()) return done();
    if (!V.stage.pond() && !V.stage.powers()) goal += dt;
    const [x, y] = moon();
    if (goal < GOAL * 0.6) V.hero.awe = { x, y, from: V.t - goal, until: V.t + 0.2 };
    if (goal < GOAL) return;
    done();
    TE.main.voice(F.where(TE.game.state, TE.game.ladder, TE.moments.next), { p: 5, secs: 7 });
  }
  // A ring of dots round her, cut like the ones that go up to her, and under her the words.
  function drawGoal(c) {
    if (goal === null) return;
    const [mx, my, r] = moon(),
      a = V.calm ? 1 : soft(ramp(goal, 0, 0.35)),
      off = 1 - soft(ramp(goal, GOAL - 0.5, GOAL)),
      ring = r * 1.16 + 5,
      n = Math.round((TAU * ring) / 11),
      shown = V.calm ? n : n * soft(ramp(goal, 0, 1.1)),
      dot = Math.max(1.7, V.U * 0.0034);
    c.globalAlpha = a * off;
    for (const [dx, dy, col] of [
      [-0.8, 1.4, 'rgba(6,18,24,.4)'],
      [0, 0, CREAM]
    ]) {
      c.beginPath();
      for (let i = 0; i < shown; i++) {
        const u = (i / n) * TAU - 0.6,
          x = mx + Math.cos(u) * ring + dx,
          y = my + Math.sin(u) * ring + dy;
        c.moveTo(x + dot, y);
        c.arc(x, y, dot, 0, TAU);
      }
      c.fillStyle = col;
      c.fill();
    }
    const l = V.lane && ladder(),
      side = (l ? l.x - 22 : V.W) - 14,
      z = Math.min(((side - 14) * 0.92) / sum[0].em, V.U * 0.092),
      s = V.calm ? 1 : lerp(0.86, 1, soft(ramp(goal, 0, 0.3)));
    const wide1 = (z * sum[0].em) / 2 + z * 0.3,
      x = clamp(mx, wide1 + 14, Math.max(wide1 + 14, side - wide1)); // the second line under the middle of the first
    let y = Math.max(my + ring + z * 1.25, V.hudH + z * 1.3);
    for (const [q, k] of [
      [sum[0], 1],
      [sum[1], 0.52]
    ]) {
      V.text(c, x, y, q.text, z * k * s, CREAM, undefined, 0, { keep: q.keep, strip: 1, whole: true });
      y += z * 0.98;
    }
    c.globalAlpha = 1;
  }

  /* ---------- your finger ---------- */
  // You would like him to try. He goes when it has got there, and when you have been told about the wing.
  F.hurry = () => {
    if (C) C.tap = true;
  };
  function touch(x, y, r, how, w) {
    if (!C) return false;
    const [mx, my, mr] = moon(),
      it = Math.hypot(x - C.f.x, y - C.f.y) < Math.max(r, V.U * 0.1) || Math.hypot(x - mx, y - my) < mr * 1.15;
    if (it) F.hurry();
    if (V.near(x, y, r).length) return false; // but somebody else under the same finger comes first
    if (C.tried !== undefined && C.off === undefined) {
      if (y > V.hz * V.H) return false;
      if (C.full !== undefined && V.t - C.push > 0.2) C.push = V.t; // he is trying
      return true;
    }
    if (it && C.tried === undefined) {
      if (w && !w.by) V.reel(w);
      return true;
    }
    if (how === 'hold' || y > V.hz * V.H || (C.off !== undefined && !it) || !TE.game.canLick()) return false;
    // There is nothing there, or not any more.
    const m = V.mouthOf(V.hero),
      k = it ? 0.4 : 1;
    V.shoot(V.hero, { x: lerp(m.x, x, k), y: lerp(m.y, y, k), dead: true });
    A.sfx('miss');
    return true;
  }

  /* ---------- what it looks like ---------- */
  // The fly itself is drawn by the scene. In front of the Moon there is only the shape of it. Painted once for each way it holds its wings.
  const BEATS = 4;
  let shapes = { key: '', list: [] };
  function shape(k) {
    const z = V.U * WIDE,
      key = z + '/' + V.dpr;
    if (shapes.key !== key) shapes = { key, list: [] };
    if (!shapes.list[k]) {
      const cv = (shapes.list[k] = document.createElement('canvas')),
        c = cv.getContext('2d');
      cv.width = cv.height = Math.ceil(z * 1.9 * V.dpr);
      c.translate(cv.width / 2, cv.height / 2);
      c.scale(V.dpr, V.dpr);
      V.drawBent(c, 0, 0, z, Math.asin((2 * k) / (BEATS - 1) - 1) / 55, 0);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = 'rgba(5,20,24,.9)';
      c.fillRect(0, 0, cv.width, cv.height);
    }
    return shapes.list[k];
  }
  function paint(c, f) {
    const [mx, my, r] = moon(),
      d = Math.hypot(f.x - mx, f.y - my),
      half = f.size * 0.75;
    if (TE.paperFlies.crossing(c, f, [mx, my, r])) return;
    if (d < r + half && !V.moon.gone) {
      const cv = shape(Math.round(((Math.sin(f.t * 55) + 1) / 2) * (BEATS - 1))),
        w = ((cv.width / V.dpr) * f.size) / (V.U * WIDE);
      c.save();
      c.beginPath();
      c.arc(mx, my, r, 0, TAU);
      c.clip();
      c.translate(f.x, f.y);
      c.rotate(f.rot);
      c.drawImage(cv, -w / 2, -w / 2, w, w);
      c.restore();
      if (d + half < r) return;
    }
    c.save();
    c.beginPath();
    c.rect(-99, -99, V.W + 198, V.H + 198);
    c.arc(mx, my, r, 0, TAU);
    c.clip('evenodd');
    V.drawBent(c, f.x, f.y, f.size, f.t, f.rot);
    c.restore();
  }
  function drawShort(c) {
    if (!C || C.full === undefined) return;
    const t = C.t - C.full - 0.06,
      gone = C.off === undefined ? 0 : ramp(C.t, C.off, C.off + 0.35),
      k = V.calm ? 1 : t < 0.08 ? lerp(1.2, 0.95, t / 0.08) : lerp(0.95, 1, ramp(t, 0.08, 0.16));
    if (t <= 0 || gone >= 1) return;
    const z = size(),
      half = (z * k * C.em) / 2,
      p = tip(0);
    c.globalAlpha = Math.min(1, t / (V.calm ? 0.25 : 0.04)) * (1 - gone);
    // the edge of a wide pond is a little ragged
    V.text(c, clamp(p.x, half + 14, V.W - half - (V.W > 640 ? 26 : 14)), p.y - z * 0.62, C.text, z * k, CREAM, undefined, 0, { keep: C });
    c.globalAlpha = 1;
  }

  /* ---------- what it is called ---------- */
  const FADE = 0.5,
    STAYS = 3,
    PAUSE = 1; // after the eyebrow, and after anything else that is on
  let title = null, // how long it has been there
    pause = PAUSE;
  const brow = () => !!TE.moments.face || TE.moments.next.some(q => q.mark.id === 'eyebrow'); // he has still to lick it
  F.titled = () => title !== null;
  function stepTitle(dt) {
    const S = TE.game.state;
    if (title !== null || S.flags.title === 1) TE.game.waitStreak(); // you are watching. The great burp is still to come, and it is about this run
    if (title !== null) {
      title += dt;
      if (title < FADE * 2 + STAYS && !over()) return void TE.ui.hold(0.2, 'alone');
      title = null;
      $('#pond').classList.remove('titled');
      return;
    }
    if (S.flags.title !== 1) return;
    if (S.life.metas) return void (S.flags.title = 2);
    // It has the sky to itself, so whoever else is new goes first, and is told about, all but the eyebrow.
    if (C || goal !== null || brow() || !S.flags.bent || V.taken('chase') || V.lent || TE.ui.pointing(TE.data.MARK.eyebrow.say)) return void (pause = PAUSE);
    if ((pause -= dt) > 0) return;
    S.flags.title = 2;
    title = 0;
    $('#pond').classList.add('titled');
    V.after(FADE, () => {
      A.sfx('ribbit', { id: S.body, deg: 0, v: 0.5 });
      V.hero.puffTo = 0.8;
      V.hero.puffT = 0.3;
    });
  }
  // The letters of the Big Croak (powers.js): all the outlines first and then all the faces, so that they can sit close together, on a
  // slight curve. (0, 0) is the middle of the line, z how tall it is.
  function letters(c, text, z) {
    c.font = `${z}px ${FAT}`;
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = z * 0.27;
    c.strokeStyle = INK;
    c.fillStyle = CREAM;
    const all = c.measureText(text).width;
    for (const edge of [true, false])
      [...text].forEach((l, i) => {
        const x = c.measureText(text.slice(0, i + 1)).width - c.measureText(l).width / 2 - all / 2,
          u = x / (all / 2);
        c.save();
        c.translate(x, z * (0.36 + u * u * 0.16));
        c.rotate(u * 0.05);
        c[edge ? 'strokeText' : 'fillText'](l, 0, 0);
        c.restore();
      });
  }
  let sign = { key: '', cv: null };
  function drawTitle(c, W, H, U) {
    if (title === null) return;
    // Right across the sky, between the Moon and whoever is sitting at the back, and as far as the ladder.
    const text = 'Toadal Eclipse',
      [, my, r] = moon(),
      l = V.lane && ladder(),
      side = l ? l.x - 24 : W,
      top = my + r,
      room = V.hz * H - U * 0.05 - top,
      em = wide(text),
      z = clamp(room / 1.35, (side * 0.7) / em, Math.min((side * 0.93) / em, 150)),
      key = z + '/' + V.dpr,
      w = z * (em + 0.7),
      h = z * 1.7;
    if (sign.key !== key) {
      const cv = document.createElement('canvas'),
        k = cv.getContext('2d');
      cv.width = Math.ceil(w * V.dpr);
      cv.height = Math.ceil(h * V.dpr);
      k.scale(V.dpr, V.dpr);
      k.translate(w / 2, h / 2);
      if (!TE.paperPage.title(k, 0, z * 0.36, z * em, { at: [side / 2, top + Math.max(room, z * 1.2) / 2, z] })) letters(k, text, z);
      sign = { key, cv };
    }
    const k = soft(ramp(title, 0, FADE)) * (1 - soft(ramp(title, FADE + STAYS, FADE * 2 + STAYS))),
      s = V.calm ? 1 : 0.95 + 0.06 * Math.min(1, title / (FADE + STAYS)); // it comes a little nearer all the time, as they do
    c.globalAlpha = k;
    c.drawImage(sign.cv, side / 2 - (w * s) / 2, top + Math.max(room, z * 1.2) / 2 - (h * s) / 2, w * s, h * s);
    c.globalAlpha = 1;
  }

  /* ---------- the rest of the way ---------- */
  // Where the ladder is, in the pond's own pixels, and how far down it the next stop is. Looked up now and then, because the page does not
  // like being asked.
  function ladder() {
    if (!L || V.t - L.at > 0.5 || V.t < L.at || L.W !== V.W || L.H !== V.H || !L.h) {
      const a = $('#climb').getBoundingClientRect(),
        b = V.cv.getBoundingClientRect(),
        n = $('#climb .stop.next');
      L = { at: V.t, W: V.W, H: V.H, x: a.left - b.left + a.width / 2, y: a.top - b.top, w: a.width, h: a.height };
      L.next = n ? L.y + (L.h * parseFloat(n.style.top)) / 100 : -99;
    }
    return L.h ? L : null;
  }
  let rope = { k: 0, key: '' }; // k: how much of it there is to see
  TE.lost.on(() => (shapes.key = sign.key = rope.key = ''));
  function stepRope(dt) {
    const g = TE.game,
      m = F.far(g.state, g.derived, g.moonM()),
      on = m > 0 && V.lane && !V.moon.gone && !V.moon.up && !over(),
      l = on && ladder();
    rope.k = clamp(rope.k + (on ? dt / 0.9 : -dt / 0.4), 0, 1);
    if (!l) return void (rope.note && (rope.note.remove(), (rope.note = null), (rope.key = '')));
    const [mx, my, r] = moon(),
      whose = g.upNext(),
      text = (whose && V.words !== 2 ? whose.name + ', ' : '') + TE.dist(m), // whose place it is, so that nobody takes it for one more thing on the ladder
      key = [V.W, V.H, V.dpr, l.x, l.y, l.h, l.next, mx, my, r, text, V.hudH > my].join();
    if (rope.key === key && rope.note.isConnected) return;
    rope.key = key;
    tie(l, mx, my, r);
    // Who that is and how far, in small letters: under the line, between the Moon and the ladder. Or, if the name of the next stop is there already,
    // on the other side of the Moon.
    const n = (rope.note = rope.note || TE.ui.el('b', 'far'));
    n.textContent = text;
    $('#climb').append(n);
    const w = n.offsetWidth,
      h = n.offsetHeight,
      dx = Math.max(0, l.x - 26 - w - mx),
      y = Math.max(my + Math.sqrt(Math.max(0, (r + 8) ** 2 - dx * dx)), l.y + h);
    const [x, top] = Math.abs(y + h / 2 - l.next) > h * 1.2 ? [l.x - 26 - w, y] : [mx - r - 9 - w, Math.max(my - h / 2, V.hudH + 4)];
    n.classList.toggle('aside', x < mx); // over there it is in the place of the effects, and they come first (style.css)
    Object.assign(n.style, { left: x - l.x + l.w / 2 + 'px', top: top - l.y + 'px' });
  }
  // The dots, from where the ones beside the pond leave off (style.css, .rope) to the rim of the Moon. Painted once, and again if anything moves.
  function tie(l, mx, my, r) {
    const y = l.y + l.h * 0.04,
      a = Math.atan2(y - my, l.x - mx),
      cv = document.createElement('canvas'),
      c = cv.getContext('2d');
    cv.width = Math.ceil((l.x + 6 - mx) * V.dpr);
    cv.height = Math.ceil((Math.max(y, my + r) + 6) * V.dpr);
    c.scale(V.dpr, V.dpr);
    c.translate(-mx, 0);
    dots(c, l.x, y, mx + Math.cos(a) * (r + 5), my + Math.sin(a) * (r + 5));
    rope.cv = cv;
    rope.x = mx;
  }
  // From one place to another, on a slight curve.
  function dots(c, x0, y0, x1, y1) {
    if (TE.paperPage.rope(c, x0, y0, x1, y1)) return;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(lerp(x0, x1, 0.3), Math.min(y0, y1) - Math.abs(x1 - x0) * 0.2, x1, y1);
    c.lineCap = 'round';
    c.lineWidth = 3;
    c.setLineDash([0.01, 6]);
    c.strokeStyle = 'rgba(255,246,214,.6)';
    c.stroke();
  }
  function drawRope(c) {
    if (!rope.cv || !rope.cv.width || !rope.cv.height || rope.k <= 0) return;
    c.globalAlpha = soft(rope.k);
    c.drawImage(rope.cv, rope.x, 0, rope.cv.width / V.dpr, rope.cv.height / V.dpr);
    c.globalAlpha = 1;
  }

  /* ---------- hooks ---------- */
  V.join('step', step);
  V.join('touch', touch, true);
  V.join('lure', () => C && C.tried === undefined && { x: C.f.x, y: C.f.y }); // for whoever has no pointer
  V.join('sky', drawRope);
  V.join('top', drawShort);
  V.join('top', drawGoal);
  V.join('top', drawTitle);
  V.stage.chase = () => !!(C || goal !== null || title !== null || (TE.game.state.flags.title === 1 && TE.game.state.flags.bent && !brow()));
  F.look = look;
})(typeof window !== 'undefined' ? window : globalThis);
