/* Toadal Eclipse: abilities, and who shows them.
   The rules (rares.js) say what an ability is worth; the files acts-*.js show it, and play along with whoever used it. Each adds itself:
     TE.acts.add('giga.peeper', { cast(t, done) { ... }, small(p) { ... }, icon(c, r) { ... } })
   or 'verb.storm' and so on, for what comes out of an egg.
     cast(t, done)   show it. t is what g.rares.cast() made (see begin() there): t.time, t.power, t.best, t.mod ... Call done(score) once, 0 to 1.
     small(p)        a kind that is grown up does its trick by itself, for a second or two, and nobody has to do anything. p: { kind, n }.
                     p.told = true: you have shown the sum as well
     icon(c, r)      for its button: paints in a circle of radius r around (0, 0)
   and if you like:
     hint            what there is to do, in a few words: 'Tap on the beat'. It is on the water with the time that is left, for as long as the
                     ability goes on. Or a function of t. t.hint = '...' changes it on the way, and '' leaves only the time.
     press(t)        its button, or its number on the keyboard, has been pressed again while it goes on. For whoever cannot tap on the pond.
     stop(t)         called once when it is over, however it ended. Put away what you have brought.
   What you may say on t: t.at = { x, y } is where the sum comes from, instead of over your head. t.word: what is said over it, if it is not to be
   one of ours. t.told = true: you have shown the sum yourself. t.auto: nobody pressed anything, so make less of it. t.began: when, by V.t.
   Look at t.done: it is true as soon as it is over, whoever ended it. One goes on at a time. If a file breaks, or never says that it is done, or
   the pond is left in the middle of it, it ends here, and it has been paid. Whatever has nobody to show it gets a ring on the water.
   For everybody else: TE.acts.now is what is going on (t, or null), full() whether there is no room for another one just now. To have one go off
   as if its button had been pressed, whatever was pressed: TE.strip.use('giga.peeper'). */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { oval } = TE.draw,
    list = {};
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    rnd = (a, b) => a + Math.random() * (b - a),
    pick = a => a[Math.floor(Math.random() * a.length)],
    GOLD = '#ffe27a',
    CREAM = '#fff6d6';
  const add = (id, o) => (list[id] = Object.assign(list[id] || {}, o)),
    of = t => list[t.verb ? 'verb.' + t.verb : 'giga.' + (t.q.row.id || t.kind)];

  /* ---------- one at a time ---------- */
  const LATE = 4, // how many seconds longer than it said it may take
    REST = 0.5; // and then a breath, before the next one
  let now = null, // what is going on: { t, o: whoever shows it, shown }
    lull = 0; // until when it is only just over
  const line = []; // a second helping (t.again) that came while there was something else on. It waits until that is done
  // Nobody can see the pond, or it is not a pond just now.
  const shut = () => !!(V.only || V.egg || V.leaving || V.noHero || (TE.finale && TE.finale.on));
  V.stage.acts = () => !!now || V.t < lull;
  // Is there no room for another one? Whatever has the whole pond to itself for a moment: your own Croak, something you are licking for the
  // first time, five hundred of them becoming one. Midges, a small bet, a caller or a croak that came out by itself do not mind company.
  // Nor does one that goes off by itself: whoever presses a button comes first.
  const full = () =>
    shut() ||
    (now ? !now.t.auto : V.t < lull) ||
    V.hushed > V.t ||
    $('#pond').matches('.croaking') ||
    ['glass', 'pairs', 'giants'].some(k => V.stage[k] && V.stage[k]());
  const settle = (t, score) => t.done || TE.game.rares.settle(t, score);

  function cast(t) {
    t.mine = true; // the rules wait until we say how it went
    if (t.away || shut() || (t.auto && V.taken('acts')) || (t.auto && now)) {
      t.told = !!t.away || shut();
      return settle(t, 0.5);
    }
    if (now && now.t.auto) settle(now.t, 0.5); // you did not press that one, and you have pressed this one
    if (now) return void line.push(t);
    begin(t);
  }
  function begin(t) {
    const n = (now = { t, o: of(t) });
    t.began = V.t;
    let said = false;
    const done = score => {
      if (said) return;
      said = true;
      settle(t, score);
    };
    try {
      if (n.o && n.o.cast) n.o.cast(t, done);
      else plain(t, done);
    } catch (e) {
      V.oops(e);
      if (!said) plain(t, done);
    }
    if (now === n && !t.auto) show(n);
  }
  // Nobody has thought of anything for this one: a few rings, and everybody of that kind jumps.
  function plain(t, done) {
    const h = V.hero;
    for (let i = 0; i < 4; i++) V.after(i * 0.15, () => V.ripple(h.x, h.y, V.U * (0.2 + i * 0.12)));
    for (const q of V.toads) if (q.id === t.kind) jump(q, 0.7);
    A.sfx('ribbit', { id: t.kind });
    V.after(t.q.row.buff ? t.time : Math.min(1.2, t.time), () => done(0.5)); // as long as there is something going on
  }
  // It is over, whoever says so: the act, the rules, or time.
  function end(n) {
    if (now === n) now = null;
    lull = V.t + (n.t.auto ? 0 : REST);
    hide();
    $('#pond').classList.remove('acting');
    if (n.o && n.o.stop)
      try {
        n.o.stop(n.t);
      } catch (e) {
        V.oops(e);
      }
  }
  // Its own button again, while it goes on.
  function press() {
    const n = now;
    if (n && n.o && n.o.press)
      try {
        n.o.press(n.t);
      } catch (e) {
        V.oops(e);
      }
  }
  // The pond is being left, or it is the end. Whatever was going on has been paid, and nobody mentions it.
  function cut() {
    for (const t of [...line.splice(0), ...(now ? [now.t] : [])]) {
      t.told = true;
      if (TE.game.rares.open.includes(t)) settle(t, 0.5); // or else the rules have forgotten about it, and this is another life
      t.done = true;
    }
    if (now) end(now);
  }
  function step() {
    if (now && shut()) return cut();
    if (now) {
      const { t } = now;
      if (!t.done && V.t - t.began > t.time + LATE) settle(t, 0.5); // it has never said that it was done
      if (now && t.done) end(now); // and if it was settled where nobody could hear it
      if (now) clock();
    } else if (line.length && V.t > lull && !full()) {
      const t = line.shift();
      if (!t.done) begin(t);
    }
  }

  /* ---------- how long, and what to do ---------- */
  // In the place where the narrator speaks: what there is to do, and under it what is left of the time. He waits until it is over.
  const hand = buff => () => `Your catches are worth ${X.BUFF[buff].fx[0][2]}×`;
  const HINT = {
    'giga.peeper': 'Tap on the beat',
    'giga.redeye': hand('stare'),
    'giga.bullfrog': 'Push the flies its way',
    'giga.dart': 'Every catch takes its neighbours',
    'giga.wood': 'Crack the ice',
    'giga.cane': 'Tap to take it in time',
    'giga.glass': 'Touch nothing',
    'giga.flying': 'Steer',
    'giga.spadefoot': t => (t.raining ? 'Tap where it should strike' : ''),
    'giga.purple': 'You may have one',
    'giga.goliath': 'Tap as it lands',
    'verb.frost': hand('chill'),
    'verb.ember': 'Every catch sets fire to the next',
    'verb.gold': 'Every catch pays double'
  };
  let sign = null,
    bar = null;
  const words = n => {
    const id = n.t.verb ? 'verb.' + n.t.verb : 'giga.' + (n.t.q.row.id || n.t.kind),
      h = n.t.hint !== undefined ? n.t.hint : n.o && n.o.hint !== undefined ? n.o.hint : HINT[id];
    return (typeof h === 'function' ? h(n.t) : h) || '';
  };
  function show(n) {
    if (!sign) {
      sign = TE.ui.el('div', 'off', '<b></b><i><u></u></i>');
      sign.id = 'acting';
      sign.setAttribute('role', 'status');
      $('#pond').append(sign);
      bar = sign.querySelector('u');
      sign.offsetWidth; // so that it fades in the first time as well
    }
    n.shown = true;
    $('#pond').classList.add('acting');
    sign.classList.toggle('best', !!n.t.best);
    sign.classList.remove('off');
    clock();
  }
  function clock() {
    const n = now;
    if (!n || !n.shown) return;
    const left = clamp(1 - (V.t - n.t.began) / n.t.time, 0, 1);
    TE.ui.set(sign.firstChild, words(n));
    bar.style.transform = `scaleX(${left.toFixed(3)})`;
    if (left <= 0) hide(); // what comes now is only the end of it
  }
  function hide() {
    if (sign) sign.classList.add('off');
  }
  const speaking = () => !!(now && now.shown && sign && !sign.classList.contains('off'));

  /* ---------- what it was worth ---------- */
  const WHY = {
      night: 'at night',
      day: 'by day',
      rain: 'in the rain',
      dry: 'in the dry',
      quiet: 'for keeping still',
      streak: 'for the streak',
      odd: 'with an odd fly about',
      ice: 'with all that ice',
      after: 'one after another'
    },
    // for whoever did it well, and for whoever did it as well as it can be done
    GOOD = ['very good', 'not bad at all', 'better than Gerald', 'they are impressed'],
    BEST = ['nobody could do it better', 'you have done this before', 'every single one', 'that was perfect'];
  // Above your head, hats and all.
  function crown() {
    let tall = 0;
    for (const h of V.hero.hats || []) tall += TE.toads.HAT_TALL[h] || 24;
    return { x: V.hero.x, y: Math.max(V.hero.y - V.hero.size * (1.05 + tall / 100), V.clear + V.U * 0.14) };
  }
  function over(p) {
    const t = p.cast;
    if (now && now.t === t) end(now);
    const i = line.indexOf(t);
    if (i >= 0) line.splice(i, 1);
    if (!p.n || t.told || t.away || p.away || shut()) return;
    const at = t.at || crown(),
      U = V.U;
    if (t.auto) return V.pop(at.x, at.y, '+' + TE.fmt(p.n), { size: U * 0.045, col: GOLD, life: 1.4, rank: 0, need: true }); // it makes way for whatever you do yourself
    const rise = V.calm ? 0.12 : 0.02, // in Calm the sum goes up instead of away, and the words go with it
      large = U * 0.078,
      size = V.words ? V.small(large) : large,
      k = size / large,
      paper = TE.paperPage.on, // there the words are on strips, which take more room, and all three go where nothing else is
      room = (w, low, must) => TE.paperPage.clear(at.x, at.y, Math.max(size * (V.words ? 2.3 : 1.8), (w.length * U * 0.0145 + U * 0.03) * k), w ? size * 1.5 + U * 0.075 * k : size, low, must);
    let word = (t.word !== undefined ? t.word : p.score >= 0.97 ? pick(BEST) : p.score >= 0.8 ? pick(GOOD) : '') || '',
      why = t.best && t.q.best && WHY[t.q.best] ? '×2 ' + WHY[t.q.best] : '',
      col = GOLD;
    if (V.words > 1) word = why = ''; // the sum, and that is all
    if (paper) TE.paperPage.aloud(V.calm ? 1.6 : word || why ? 1.9 : 0.8);
    let y = paper ? room(word, size * (V.words ? (why ? 1.3 : 0.4) : why ? 1.1 : 0.2), !!word) : at.y;
    if (y === null) {
      // no room for all of that above your eyes: the reason is worth more than the praise
      [word, why, col] = [why, '', CREAM];
      y = room(word, size * 0.2);
    }
    TE.ui.owe(p.n)(at.x, y, { size: large, wait: 0.62, up: 0.03 });
    const said = word && V.pop(at.x, y - size * (paper ? 1.5 : 1.05), word, { size: U * 0.05, col, life: V.calm ? 1.6 : 1.9, rise });
    TE.paperPage.bound(said, why && V.pop(at.x, y + size * (V.words ? 1.08 : paper ? 0.86 : 0.72), why, { size: Math.max(14, U * 0.036), col: CREAM, life: 1.5, rise }));
  }

  /* ---------- small tricks ---------- */
  // A kind that is grown up does a little of what it is going to be able to do, about once a minute, and nobody has asked it to. Whoever has
  // written an ability may have a small version of it as well. These are for the rest: a second, a few of them, and then they sit there as if
  // it had been somebody else.
  const jump = (q, k) => (V.calm ? (q.happy = 0.4) : V.hop(q, k)),
    free = q => !q.dropY && !q.up && !q.on && !q.home && !q.away && !q.mood && !q.show && !(q.busy > 0),
    row = q => q.sort((a, b) => a.x - b.x);
  const TRICKS = {
    // all of them, at the same moment
    common: a => a.forEach(q => V.after(rnd(0, 0.09), () => V.strike(q))),
    // from left to right, and then together
    peeper(a) {
      const sing = (q, i, k) => {
        q.puffTo = 1;
        q.puffT = 0.22;
        q.sqv = -4;
        A.sfx('sing', { id: 'peeper', deg: i, level: k, pan: q.u * 1.4 - 0.7 });
        for (const t of [0, -0.12]) TE.powers.ring({ x: q.x, y: q.y, from: 0.03, to: 0.19, life: 0.6, w: 0.013, a: 0.5, t });
      };
      a.forEach((q, i) => V.after(i * 0.13, () => sing(q, i, 0.5)));
      V.after(a.length * 0.13 + 0.16, () => a.forEach((q, i) => sing(q, i * 2, 0.35)));
    },
    // they shut their eyes, and open them, and a fly has thought better of it
    redeye(a) {
      const q = a[0],
        f = V.flies.filter(f => V.plain(f) && !f.still).sort((m, n) => Math.hypot(m.x - q.x, m.y - q.y) - Math.hypot(n.x - q.x, n.y - q.y))[0];
      for (const o of a) o.happy = 0.35;
      if (!f) return;
      V.after(0.35, () => {
        if (!V.plain(f)) return;
        f.wait = 1.4;
        f.vx = f.vy = 0;
        for (const o of a) {
          o.wide = V.t + 1.1;
          o.aimAt = { x: f.x, y: f.y, t: V.t + 1.1 };
          o.thinkIn = 0;
        }
      });
      V.after(1.35, () => V.strike(q));
    },
    // a very deep breath, and whatever is near comes a little nearer
    bullfrog(a) {
      const q = pick(a),
        m = V.mouthOf(q);
      q.puffTo = 1;
      q.puffT = 0.8;
      A.sfx('ribbit', { id: 'bullfrog', pan: q.u * 1.4 - 0.7 });
      for (const f of V.flies)
        if (V.plain(f) && !f.still && Math.hypot(f.x - m.x, f.y - m.y) < V.U * 0.5) {
          f.vx += (m.x - f.x) * 1.4;
          f.vy += (m.y - f.y) * 1.4;
        }
      V.after(0.55, () => V.strike(q));
      V.after(0.95, () => V.strike(q));
    },
    // one of them jumps, and then the next one has it
    dart: a => a.forEach((q, i) => V.after(i * 0.11, () => (jump(q, 0.95), V.ripple(q.x, q.y, q.size * 0.6)))),
    surinam(a) {
      for (const q of a) q.sqv = -6;
      V.birth();
      V.after(0.25, () => V.birth());
    },
    // out of the ice for as long as it takes to have one, and back in
    wood(a) {
      const q = pick(a);
      q.cracked = V.t;
      A.sfx('tick');
      V.burst(q.x, q.y - q.size * 0.6, 7, ['#f0fcff', '#c4ecf8'], 0.7, 0.9);
      V.after(0.35, () => V.strike(q));
    },
    // it goes along the row like a rumour
    cane: a =>
      a.forEach((q, i) =>
        V.after(i * 0.1, () => {
          q.gulp = 1;
          q.sqv = 7;
          if (i === a.length - 1) V.strike(q);
        })
      ),
    // is it raining? It is not
    spadefoot(a) {
      const q = pick(a),
        t0 = V.t;
      if (q.rise !== undefined || V.mudK > 0.2) return a.forEach(q => (q.sqv = 7));
      const go = () => {
        const t = V.t - t0;
        if (t > 1.5 || !V.toads.includes(q)) return void delete q.rise;
        q.rise = 0.85 * Math.min(1, t / 0.18) * Math.min(1, (1.5 - t) / 0.3);
        V.after(0, go);
      };
      go();
      V.ripple(q.x, q.y, q.size * 0.8);
    },
    // now you see them
    glass: a => a.forEach((q, i) => V.after(i * 0.12, () => (q.faint = V.t))),
    // comes up, looks about, goes down
    purple: () => (V.purpleUp = Math.max(V.purpleUp, 1.5)),
    // once round, for nobody in particular
    flying: () => V.gliders.forEach((q, i) => (q.round = -i * 0.18)),
    // a stone, and not a large one. It goes across, and everybody pretends not to have counted
    goliath(a) {
      const q = pick(a),
        d = q.x < V.W / 2 ? 1 : -1;
      q.sqv = -6;
      A.sfx('flick', { out: 0.12, v: 0.7 });
      stone = { x: q.x, y: q.y - q.size * 0.3, from: q.x, d, t: 0, n: 0 };
    }
  };
  let stone = null;
  const SKIP = 0.19; // from one touch to the next
  function throws(dt) {
    const s = stone,
      n = Math.floor((s.t += dt) / SKIP),
      k = s.t / SKIP - n,
      at = i => s.from + s.d * V.U * (0.17 * i - 0.011 * i * i),
      low = i => V.waterY(0.14 + 0.03 * i);
    s.x = at(n) + (at(n + 1) - at(n)) * k;
    s.y = (n ? low(n) + (low(n + 1) - low(n)) * k : s.y + (low(1) - s.y) * k) - Math.sin(k * Math.PI) * V.U * 0.05 * Math.pow(0.7, n);
    if (n === s.n) return;
    s.n = n;
    V.ripple(at(n), low(n), V.U * (0.055 - n * 0.007));
    V.burst(at(n), low(n), 4, ['#e8fbf2', '#bfe9dc'], 0.45, 0.8);
    A.sfx('plop', { size: 0.62 - n * 0.09, pan: (s.x / V.W) * 1.4 - 0.7 });
    if (n > 4 || s.x < 0 || s.x > V.W) stone = null;
  }
  V.join('step', dt => {
    if (stone) throws(dt);
    for (const q of V.gliders) {
      if (q.round === undefined) continue;
      const k = (q.round += dt) / 0.85,
        a = Math.PI * 2 * clamp(k * k * (3 - 2 * k), 0, 1);
      if (k >= 1) {
        delete q.round;
        q.loop = null;
      } else if (k > 0)
        q.loop = V.calm
          ? { x: 0, y: 0, turn: 0.22 * Math.sin(a) }
          : { x: Math.sin(a) * V.U * 0.05, y: (Math.cos(a) - 1) * V.U * 0.05, turn: -a * (q.d || 1) };
    }
  });
  V.join('water', c => {
    if (!stone) return;
    const r = V.U * 0.0085;
    if (TE.paperActs1.stone(c, stone, r)) return;
    oval(c, stone.x, stone.y, r * 1.5, r, stone.t * 9);
    c.fillStyle = TE.light.col('#a3a79c', 'far');
    c.fill();
    c.lineWidth = Math.max(1.2, r * 0.36);
    c.strokeStyle = '#1d2a26';
    c.stroke();
  });
  V.join('pose', (q, pose) => {
    if (q.wide > V.t) pose.wide = 1;
    if (q.faint !== undefined) {
      const k = (V.t - q.faint) / 1.1;
      if (k >= 1) delete q.faint;
      else pose.fade = 1 - 0.85 * Math.sin(Math.PI * clamp(k, 0, 1));
    }
  });
  function small(p) {
    if (shut() || V.taken('acts') || now) return; // it has been paid, and that is all there is to it
    const o = list['giga.' + p.kind],
      a = row(V.toads.filter(q => q.id === p.kind && free(q)));
    try {
      if (o && o.small) o.small(p);
      else if (p.kind === 'flying' ? V.gliders.length : a.length) (TRICKS[p.kind] || (a => a.forEach(q => jump(q, 0.7))))(a);
    } catch (e) {
      V.oops(e);
    }
    if (p.told || !p.n) return;
    // the sum, where they are. It is a small one
    const at = a.length ? a : V.gliders.length && p.kind === 'flying' ? V.gliders : [V.hero],
      x = at.reduce((n, q) => n + q.x, 0) / at.length,
      y = Math.min(...at.map(q => q.y - q.size * 1.05));
    V.after(0.7, () => shut() || V.pop(x, y, '+' + TE.fmt(p.n), { size: V.U * 0.04, col: GOLD, life: 1.2, need: false }));
  }

  /* ---------- one good spring ---------- */
  // The giga golden frog has no act: everybody is awake again and all flies count three times, and by the time anybody hears of it that has been done (rares.js).
  // So it is over at once, and nobody has to wait for it. It croaks three times, and whoever is in the pond is up. How much all flies
  // are worth, and for how long, is on a slip under the count (ui.js).
  add('giga.golden', {
    cast(t, done) {
      const h = V.hero;
      for (let i = 0; i < 3; i++) V.after(i * 0.42, () => shut() || A.sfx('ribbit', { id: 'golden', deg: [0, 2, 4][i], v: t.auto ? 0.5 : 1 }));
      done(0.5);
      if (t.auto) return;
      for (let i = 0; i < 4; i++) V.after(i * 0.15, () => V.ripple(h.x, h.y, V.U * (0.2 + i * 0.12)));
      for (const q of V.toads) if (free(q)) V.after(rnd(0.05, 0.7), () => jump(q, rnd(0.35, 0.7)));
    },
    // a flower: there is no better sign of a spring
    icon(c, r) {
      const leaf = (a, z, col) => {
        c.save();
        c.rotate(a);
        oval(c, 0, -z * 0.56, z * 0.34, z * 0.46);
        c.fillStyle = col;
        c.fill();
        c.restore();
      };
      for (const [dx, dy, col] of [[-r * 0.05, r * 0.07, 'rgba(6,18,24,.45)'], [0, 0, '#f3e6c0']]) {
        c.save();
        c.translate(dx, dy);
        for (let i = 0; i < 5; i++) leaf((i / 5) * Math.PI * 2, r * 0.92, col);
        c.restore();
      }
      oval(c, 0, 0, r * 0.27, r * 0.27);
      c.fillStyle = '#efb137';
      c.fill();
    }
  });

  V.join('step', step);
  // called by main.js when there is a game
  function wire(g) {
    // Not every press is a press on a button: a giant frog can be asked in person (giants.js). There is no room for two of them there either.
    const { cast: go } = g.rares;
    // The row of buttons says so, whoever was asked.
    g.rares.cast = (key, o = {}) => (!o.auto && full() ? (TE.strip.use(key), null) : go(key, o));
    g.on('cast', cast)
      .on('castEnd', over)
      .on('trick', small)
      .on('meta', cut);
  }
  TE.acts = {
    add,
    list,
    of,
    wire,
    full,
    press,
    speaking,
    get now() {
      return now && now.t;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
