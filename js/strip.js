/* Toadal Eclipse: the row of abilities.
   One round button for each, and the Big Croak is the oldest of the family. On a phone the pond is full, so there they have a strip of dark
   ground of their own, between the pond and the shop. Where there is more room they lie on the water, next to the Croak.
   Whoever is having a rest is asleep. Whoever is ready looks at you, and has a golden rim for as long as it is twice as good.
     draw()     from ui.js, eight times a second
     use(key)   press one, wherever the press comes from. True if it has gone off, or is on already. If it cannot, it says so, kindly
     keys(k)    '1' to '9', from left to right
     all()      who is in it: like g.rares.abilities(), in the order of the row
     croak()    the Big Croak, as if its button had been pressed
     dial()     how each of them is painted
     about(n, fn)   any other button that would like a card of its own when it is held, pointed at or focused. fn says what is on it
     settings(d)    its part of the settings
   What is said once ever is kept in S.told, as 'ab.' and the name of the ability. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    A = TE.audio,
    X = TE.data,
    { mix, TAU } = TE.draw,
    { tone, hit, grit, rattle, hz, degree } = A.kit;
  const $ = q => document.querySelector(q),
    clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    pick = a => a[Math.floor(Math.random() * a.length)],
    ms = () => performance.now(),
    still = () => V.calm || !document.body.animate;
  const POND = '#2b6b60', // the same green water as behind the Croak
    DARK = 'rgba(13,58,53,.8)',
    CREAM = '#fff6d6',
    GOLD = '#ffd35a',
    LEAF = '#a9dc7c';
  let g = null,
    S = null,
    box = null, // the strip
    rail = null, // what it scrolls in
    self = null, // whether they go off by themselves
    mode = '', // where it is: band, side or water
    fit = '', // what it was last laid out for
    z = 46, // how large a button is
    few = false, // so few of them that there is room for their names
    keysNow = []; // who is in it, from left to right
  const B = new Map(); // by key: { q, n: the button, dial, cv, ... }

  /* ---------- sounds ---------- */
  Object.assign(A.SFX, {
    // Somebody has woken up. Two small notes, and the more of them there are the quieter they do it.
    awake(d, t, o) {
      const v = o.v || 1;
      hit(d, t, { type: 'triangle', f: hz(degree(o.gold ? 7 : 4) + 24), a: 4, d: 190, l: 0.07 * v });
      hit(d, t + 0.09, { type: 'triangle', f: hz(degree(o.gold ? 9 : 7) + 24), a: 4, d: 320, l: 0.075 * v });
    },
    // Off it goes.
    press(d, t) {
      hit(d, t, { f: [[0, 200], [40, 76]], a: 1, d: 120, l: 0.44 });
      grit(d, t, { f: 2400, f1: 900, q: 0.8, a: 0.5, d: 26, l: 0.16 });
      hit(d, t + 0.02, { type: 'triangle', f: hz(degree(5) + 24), a: 2, d: 190, l: 0.16 });
    },
    // It is asleep. It says so.
    snore(d, t) {
      rattle(d, t, 68, { dur: 0.42, rate: 26, from: 0.9, to: 1.25, level: 0.44, floor: 0.3, mouth: [[330, 3, 1], [760, 5, 0.3]] });
      tone(d, t + 0.46, 'sine', [[0, 520], [0.16, 330]], [[0.03, 0.05], [0.17, 0]]);
    },
    // Somebody new can do something.
    learned(d, t) {
      [0, 2, 4, 7].forEach((n, i) => hit(d, t + i * 0.075, { type: 'triangle', f: hz(degree(n + 5) + 12), a: 3, d: 420, l: 0.11 }));
    }
  });

  /* ---------- faces ---------- */
  // Close up, because at this size a whole toad is only a colour. Where its face is, and how wide, is measured once from its own picture, so
  // that it is still in the middle whoever has painted it.
  const frames = new Map(),
    sprites = TE.lost.keep(new Map()),
    paper = (w, h = w) => {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.ceil(w));
      cv.height = Math.max(1, Math.ceil(h));
      return cv;
    };
  function frame(name) {
    let f = frames.get(name) || TE.paperKin.face(name);
    if (f) return f;
    const L = TE.toads.LOOKS[name],
      E = L.eye || { x: 26, y: -80, r: 14 },
      M = L.mouth;
    if (TE.paperRares.on) return TE.paperRares.guess(E, M); // nobody may look at a picture made of paper
    const W = 300,
      H = 250,
      cv = paper(W, H),
      c = cv.getContext('2d', { willReadFrequently: true }),
      top = E.y - E.r,
      chin = M ? M.y + (M.dip || 0) : E.y + E.r * 2.4;
    TE.toads.drawToad(c, name, W / 2, 210, 100, {}, 1);
    const d = c.getImageData(0, 0, W, H).data,
      on = (x, y) => d[(Math.round(y + 210) * W + Math.round(x + W / 2)) * 4 + 3] > 120;
    let wide = E.x + E.r;
    for (let y = Math.ceil(top); y <= chin; y += 2) {
      if (!on(0, y)) continue; // between the eyes there may be nothing
      let r = 0,
        l = 0;
      while (r < 140 && on(r, y)) r += 2;
      while (l < 140 && on(-l, y)) l += 2;
      wide = Math.max(wide, Math.min((l + r) / 2, (E.x + E.r) * 1.75));
    }
    f = { top, chin, wide: Math.max(wide, (chin - top) * 0.62) };
    if (frames.size > 99) frames.clear();
    frames.set(name, f);
    return f;
  }
  const nameOf = q => (q.rare ? TE.variants.look(q.rare) : TE.variants.dress(q.kind));
  // What each of them looks like, whatever it is doing just now. look: straight ahead, and a little up, because that is where the flies are.
  const MOOD = {
    up: { awake: true, look: { x: 0, y: -0.25 } },
    wide: { wide: 0.9, awake: true, look: { x: 0, y: -0.1 } },
    shut: { blink: 1 },
    peek: { wink: [1, 0.42], look: { x: 0.1, y: 0.1 } },
    sing: { open: 0.75, puff: 1, awake: true, look: { x: 0, y: -0.5 } }
  };
  // The disc and who is on it, painted once for each size and mood.
  function sprite(q, r, mood) {
    const d = Math.min(3, root.devicePixelRatio || 1),
      name = nameOf(q),
      key = [name, q.verb || '', q.mod || '', Math.round(r * 4), mood, d].join('|');
    let cv = sprites.get(key);
    if (cv) return cv;
    if (sprites.size > 160) sprites.clear();
    cv = paper(r * 2 * d);
    const c = cv.getContext('2d'),
      f = frame(name),
      k = Math.max((r * 0.9) / f.wide, (r * 1.5) / -f.top), // whoever is wide and low comes a little nearer, or there would be nothing under him
      own = q.verb && X.ELEMENT[q.verb],
      base = own ? mix(POND, own.col, 0.45) : POND;
    c.scale(d, d);
    c.translate(r, r);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.clip();
    c.fillStyle = base;
    c.fillRect(-r, -r, r * 2, r * 2);
    c.beginPath();
    c.ellipse(-r * 0.38, r * 0.58, r * 1.1, r * 0.98, 0, 0, TAU);
    c.fillStyle = 'rgba(4,32,37,.28)';
    c.fill();
    TE.toads.drawToad(c, name, 0, -r * 0.8 - f.top * k, k * 100, { ...MOOD[mood] }, d);
    if (mood === 'shut' || mood === 'peek') {
      c.fillStyle = 'rgba(8,40,42,.46)';
      c.fillRect(-r, -r, r * 2, r * 2);
    }
    sprites.set(key, cv);
    return cv;
  }
  // What it does, as small as it goes: a badge at the shoulder of whoever does it, if there is a picture of it (acts-*.js). If there is none,
  // whoever has come out of an egg has a drop of its blood there, the same one as on the Rares page (rarepage.js).
  const iconOf = q => {
      const o = TE.acts.list[q.verb ? 'verb.' + q.verb : 'giga.' + q.kind];
      return o && o.icon;
    },
    blood = q => !!q.verb && !iconOf(q) && !!TE.rarepage && !!TE.rarepage.ink,
    marked = q => !!iconOf(q) || blood(q);
  function badge(q, r, asleep) {
    const d = Math.min(3, root.devicePixelRatio || 1),
      key = ['badge', q.verb || q.kind, Math.round(r * 4), asleep, d].join('|');
    let cv = sprites.get(key);
    if (cv) return cv;
    cv = paper(r * 2 * d);
    const c = cv.getContext('2d');
    c.scale(d, d);
    c.translate(r, r);
    sprites.set(key, cv);
    if (blood(q)) {
      const n = document.createElement('div');
      n.innerHTML = `<canvas data-drop="${q.verb}" data-z="${r * 2}"></canvas>`;
      TE.rarepage.ink(n);
      c.drawImage(n.firstChild, -r, -r, r * 2, r * 2);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = 'rgba(8,40,42,.5)';
      if (asleep) c.fillRect(-r, -r, r * 2, r * 2);
      return cv;
    }
    const disc = (rad, col) => {
      c.beginPath();
      c.arc(0, 0, rad, 0, TAU);
      c.fillStyle = col;
      c.fill();
    };
    disc(r, asleep ? '#5d9a86' : CREAM);
    disc(r - 1.6, q.verb ? mix(POND, X.ELEMENT[q.verb].col, 0.3) : '#1f544c');
    c.save();
    c.beginPath();
    c.arc(0, 0, r - 1.6, 0, TAU);
    c.clip();
    try {
      iconOf(q)(c, r - 1.6);
    } catch (e) {
      V.oops(e);
    }
    c.restore();
    if (asleep) disc(r - 1.6, 'rgba(8,40,42,.5)');
    return cv;
  }
  // The rim, the picture, and the ring that fills up. (0, 0) is the middle, R the outside. o: { art(c, r), k: how far it has got (1 is ready),
  // now: twice as good, run: what is left of it while it goes on, secs: a number to go in front, badge: a small picture for its shoulder }
  function dial(c, R, o) {
    const w = Math.max(3, R * 0.09),
      r = R - w,
      ready = !(o.k < 1) && o.run === undefined,
      ring = (rad, wide, col, a = 1) => {
        c.beginPath();
        c.arc(0, 0, rad, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(a, 0, 1));
        c.lineWidth = wide;
        c.strokeStyle = col;
        c.stroke();
      };
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.fillStyle = ready ? (o.now ? GOLD : CREAM) : DARK;
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.clip();
    o.art(c, r);
    c.restore();
    ring(r, Math.max(1, R * 0.035), ready ? (o.now ? '#a86a00' : '#8fd3b4') : '#5d9a86');
    if (o.run !== undefined) ring(R - w / 2, w + 0.6, GOLD, o.run);
    else if (o.k < 1) ring(R - w / 2, w + 0.6, LEAF, o.k);
    if (o.secs) return V.text(c, 0, R * 0.62, String(o.secs), R * 0.72, CREAM, 0.3);
    if (o.badge) {
      const b = R * SMALL;
      c.drawImage(o.badge, R + 1 - b * 2, R + 1 - b * 2, b * 2, b * 2);
    }
    if (ready && o.now) {
      // and what the gold is for, in the same words as in the shop
      const h = Math.max(13, R * 0.56),
        w = h * 1.5;
      c.beginPath();
      c.roundRect(-R - 1, R + 1 - h, w, h, h / 2);
      c.fillStyle = '#3c2c00';
      c.fill();
      c.beginPath();
      c.roundRect(1.3 - R - 1, R + 1 - h + 1.3, w - 2.6, h - 2.6, h / 2);
      c.fillStyle = GOLD;
      c.fill();
      V.text(c, w / 2 - R - 1, R + 1 - h * 0.22, '×2', h * 0.82, '#3c2c00', 0);
    }
  }
  const SMALL = 0.42; // how large the badge is

  /* ---------- where it is ---------- */
  // Is there room for their names as well? Some of them have long ones. Each gets as much room as the longest thing it will ever say,
  // or they would all move whenever a second goes by.
  function named(room, size) {
    const c = V.c,
      one = B.size < 2;
    let sum = -22;
    c.save();
    for (const b of B.values()) {
      c.font = '18px "Bagel Fat One","Baloo 2",sans-serif';
      const name = c.measureText(b.q.name).width;
      c.font = '600 13.5px "Baloo 2",sans-serif';
      const base = Math.max(name, c.measureText('ready in 4 min 44 s').width),
        when = one && b.q.best ? c.measureText(X.WHEN[b.q.best]).width : 0, // if that is a long story it goes over two lines
        w = Math.ceil(Math.max(base, when < base + 30 ? when : when / 2 + 26)) + 2;
      b.n.style.setProperty('--say', w + 'px');
      sum += size + 32 + w;
    }
    c.restore();
    return sum <= room;
  }
  // Where they are, how large, and how many go in a line. A finger needs 40 pixels, whatever happens.
  function lay(n) {
    const pond = V.cv.getBoundingClientRect().width,
      croak = $('#btnCroak').classList.contains('on'),
      own = g.derived.add('auto.power') > 0,
      key = [n, Math.round(pond), innerWidth, innerHeight, croak, V.lane, own, V.words].join();
    if (key === fit) return;
    fit = key;
    hide(); // it would be pointing at where somebody was
    back();
    const low = innerHeight <= 430 && innerWidth >= 600, // a phone held sideways
      beside = low || innerWidth >= 980, // the shop is next to the pond, and not under it (style.css)
      left = croak ? 94 : 14,
      water = pond - left - (V.lane ? 60 : 16) - (own ? 66 : 0),
      line = (room, gap, q = n) => (room + gap) / q - gap, // how large they can be if so many of them are to go in one line
      half = Math.ceil(n / 2),
      two = line(Math.min(water, pond * 0.6 - left), 5, half); // or in two, that end where the axolotls begin
    let gap = 7,
      per = n;
    few = false;
    // on the water, unless they would be sitting on your feet there (in a small window), or on somebody's face
    mode = !beside ? 'band' : low || (line(water, gap) < 46 && (innerHeight < 760 || two < 40)) ? 'side' : 'water';
    const reeds = mode !== 'side' ? 0 : low ? 36 : 54; // which grow over the end of it
    if (mode === 'water') {
      z = Math.min(56, line(water, gap));
      if (z < 46) {
        per = half;
        gap = 5;
        z = Math.min(48, two);
      }
    } else {
      const most = mode === 'side' ? (low ? 42 : 44) : innerWidth < 640 ? 46 : 50,
        least = mode === 'side' ? 40 : 44,
        room = pond - 20 - reeds - (own ? 60 : 0);
      few = n < 5 && V.words !== 2 && named(room, most);
      z = few ? most : Math.min(most, line(room, (gap = 6)));
      if (z < least) z = Math.min(most, line(room, (gap = 3)));
      if (z < least) {
        // More than there is room for: they go sideways, and the last one you see is only half of one, so that you know
        gap = 6;
        z = Math.min(most + 6, (room + 10) / (Math.floor((room + 10) / (most + gap) - 0.5) + 0.5) - gap);
        if (mode === 'side') z = Math.min(z, 44);
      }
    }
    z = Math.round(z * 2) / 2;
    self.hidden = !own;
    $('#game').dataset.strip = mode;
    for (const c of ['band', 'side', 'water']) box.classList.toggle(c, c === mode);
    box.classList.toggle('few', few);
    const size = { z: z + 'px', gap: gap + 'px', per, left: left + 'px', reeds: reeds + 'px' };
    for (const k in size) box.style.setProperty('--' + k, size[k]);
    const rows = Math.ceil(n / per);
    $('#game').style.setProperty('--strip', rows * z + (rows - 1) * gap + 'px');
    for (const b of B.values()) b.sig = '';
  }

  /* ---------- who is in it ---------- */
  // Is there a row? Not in an egg. In the ending there is, but nobody sees it (strip.css), so that the shop can go down slowly.
  const there = () => !!S && $('#game').dataset.stage === '2' && !(S.flags.egg || V.egg),
    here = () => there() && !(S.flags.ending || (TE.finale && TE.finale.on) || V.only); // and may it be used?
  // Your rares first, because you have them from the first day of every life, and so you have the giga golden frog. Then the others, in the order they came in.
  function all() {
    const list = g.rares.abilities(),
      came = Object.keys(S.giga);
    return [...list.filter(q => q.rare), ...list.filter(q => !q.rare).sort((a, b) => came.indexOf(a.kind) - came.indexOf(b.kind))];
  }
  const idOf = q => 'ab.' + (q.verb ? q.verb + '.' + q.mod : q.kind);
  // The one whose button has been pressed, while it goes on. The clawed frog does what somebody else did last, but it is still him.
  const whose = t => (t.copy ? 'giga.clawed' : t.key);

  function build() {
    box = document.createElement('div');
    box.id = 'strip';
    box.setAttribute('role', 'toolbar');
    box.setAttribute('aria-label', 'Abilities');
    rail = document.createElement('div');
    rail.className = 'rail';
    box.append(rail);
    for (const d of ['l', 'r']) box.append(Object.assign(document.createElement('i'), { className: 'edge-' + d }));
    // Once they go off by themselves, the switch for that is where they are. Green is on, as in the shop.
    self = document.createElement('button');
    self.className = 'self';
    self.hidden = true;
    self.setAttribute('role', 'switch');
    self.innerHTML = '<i></i><b>By itself</b>';
    self.onclick = () => {
      S.auto.power = S.auto.power === 0 ? 1 : 0;
      A.sfx('tick');
      draw();
    };
    about(self, () => ({
      name: 'By themselves',
      does: 'Abilities go off when they are ready, and wait a little for a good moment. They pay more if you press them yourself.',
      rest: S.auto.power === 0 ? 'Just now this is switched off.' : 'Just now this is switched on.'
    }));
    box.append(self);
    $('#game').insertBefore(box, $('#bank'));
    rail.addEventListener(
      'wheel',
      e => {
        if (rail.scrollWidth > rail.clientWidth + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          rail.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    );
    rail.addEventListener(
      'scroll',
      () => {
        if (Math.abs(rail.scrollLeft - mine) > 1.5) hide(), back(); // it would be pointing at somebody else
        edges();
      },
      { passive: true }
    );
    box.addEventListener('keydown', e => {
      const to = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key],
        list = [...rail.children],
        i = list.indexOf(document.activeElement);
      if (i < 0 || (!to && e.key !== 'Home' && e.key !== 'End')) return;
      e.preventDefault();
      const n = to ? list[(i + to + list.length) % list.length] : list[e.key === 'Home' ? 0 : list.length - 1];
      for (const o of list) o.tabIndex = o === n ? 0 : -1; // and Tab comes back to where you were
      if (TE.paperRares.on) bring({ n }, 'auto'); // or the row would only move once its card is up, and put that away again
      n.focus({ preventScroll: TE.paperRares.on });
    });
  }
  function button(q) {
    const n = document.createElement('button');
    n.className = 'abil';
    n.dataset.key = q.key;
    n.innerHTML = '<span class="dial"><canvas></canvas></span><span class="say"><b></b><small></small></span>';
    const b = { q, n, dial: n.firstChild, cv: n.querySelector('canvas'), sig: '', was: q.left > 0, wasNow: q.now, peek: 0, blink: 0 };
    n.onclick = () => use(q.key);
    about(n, () => card(b.q), b);
    n.addEventListener('focus', () => b.away && back()); // the keyboard has come to somebody who cannot be seen just now
    return b;
  }
  function draw() {
    if (!TE.game) return;
    if (g !== TE.game) wire();
    const list = there() ? all() : [],
      seen = list.filter(q => S.told[idOf(q)] || (now && now.key === q.key)), // whoever has not been introduced yet is still backstage
      key = seen.map(q => q.key).join();
    if (key !== keysNow.join()) shuffle(seen);
    if (box && box.inert !== (!here() || !!V.leaving)) box.inert = !box.inert; // what has been put away cannot be reached with the keyboard
    if (seen.length) {
      lay(seen.length);
      const act = TE.acts.now,
        shade = TE.acts.full();
      seen.forEach((q, i) => paint(q, i, act, shade));
      blinks();
      edges();
      if (box._calm !== V.calm) box.classList.toggle('calm', !!(box._calm = V.calm)); // Calm: gold that does not breathe
      const on = S.auto.power !== 0;
      if (self._on !== on) self.setAttribute('aria-checked', (self._on = on));
    }
    first = false; // whoever was here already when you came is not making an entrance
    if (list.length > seen.length && here()) introduce(list.find(q => !S.told[idOf(q)]));
    if (open && open.b && !B.has(open.b.q.key)) hide();
    if (open) refresh();
    if (news && ms() > news.till && !(open && open.b === news.b)) back();
  }
  // Somebody has come, or gone, or changed places.
  let first = true;
  function shuffle(list) {
    if (!box) build();
    const had = keysNow.length;
    keysNow = list.map(q => q.key);
    for (const [k, b] of B)
      if (!keysNow.includes(k)) {
        b.n.remove();
        B.delete(k);
      }
    const fresh = [];
    for (const q of list)
      if (!B.has(q.key)) {
        B.set(q.key, button(q));
        fresh.push(q.key);
      }
    const at = document.activeElement;
    rail.replaceChildren(...keysNow.map(k => B.get(k).n));
    if (at && rail.contains(at)) at.focus({ preventScroll: true });
    fit = '';
    if (!list.length) {
      delete $('#game').dataset.strip;
      hide();
      back();
    } else lay(list.length);
    keysNow.forEach((k, i) => (B.get(k).n.tabIndex = i ? -1 : 0));
    told(list.length > 0);
    if (first || still() || $('#game').matches('.between, .waking, .dark, .hushed')) return;
    // the shop makes room for them, and does not jump
    if (!had !== !list.length && mode === 'band') {
      const boxShadow = '0 70px 0 ' + getComputedStyle($('#panels')).backgroundColor; // it goes on for a little below the edge
      $('#bank').animate(
        [
          { transform: `translateY(${list.length ? -60 : 60}px)`, boxShadow },
          { transform: 'none', boxShadow }
        ],
        { duration: 340, easing: 'cubic-bezier(.3,1.2,.5,1)' }
      );
    }
    fresh.forEach((k, i) =>
      B.get(k).dial.animate(
        [{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: 0.55 }, { transform: 'scale(.95)', offset: 0.78 }, { transform: 'none' }],
        { duration: 460, delay: 120 + Math.min(i * 60, 480), fill: 'backwards', easing: 'ease-out' }
      )
    );
  }

  /* ---------- how they look just now ---------- */
  // act: what is going on, if anything. shade: there is no room for another one until that is over.
  function paint(q, i, act, shade) {
    const b = B.get(q.key),
      run = !!act && whose(act) === q.key,
      ready = !(q.left > 0),
      gold = ready && q.now && !run,
      dim = !run && shade;
    b.q = q;
    b.i = i;
    if (ready && b.was) breathe(b, gold);
    else if (gold && !b.wasNow) breathe(b, true, true);
    b.was = !ready;
    b.wasNow = gold;
    b.act = run ? act : null; // what it is busy with
    for (const [c, on] of [['ready', ready && !run], ['now', gold], ['run', run], ['dim', dim]])
      if (b[c] !== on) {
        b[c] = on;
        b.n.classList.toggle(c, on);
      }
    face(b);
    const off = !ready || dim;
    if (b.off !== off) {
      b.off = off;
      b.n.setAttribute('aria-disabled', off);
    }
    const label = `${q.name}. ${q.does}${q.best ? ' ' + X.WHEN[q.best] : ''}${ready ? '' : ' It is having a rest.'}${i < 9 ? ` Key ${i + 1}.` : ''}`;
    if (b.label !== label) b.n.setAttribute('aria-label', (b.label = label));
    if (few) {
      const line = run
        ? 'now'
        : !ready
          ? 'ready in ' + mins(q.left)
          : gold
            ? 'twice as good now'
            : B.size < 2 && q.best
              ? X.WHEN[q.best].replace(/\.$/, '')
              : 'ready';
      TE.ui.set(b.n.querySelector('.say b'), q.name);
      TE.ui.set(b.n.querySelector('.say small'), line);
    }
  }
  function face(b, t = ms()) {
    const q = b.q,
      R = z / 2 - 1,
      run = b.act ? clamp(1 - (V.t - b.act.began) / b.act.time, 0, 1) : undefined,
      k = q.left > 0 ? 1 - q.left / q.secs : 1,
      mood = b.act ? 'sing' : k < 1 ? (b.peek > t ? 'peek' : 'shut') : b.blink > t ? 'shut' : b.now ? 'wide' : 'up',
      secs = !b.act && q.left > 0 && q.left < 20 ? Math.ceil(q.left) : 0,
      sig = [nameOf(q), z, mood, b.now, secs, run === undefined ? Math.round(k * 180) : run.toFixed(3)].join();
    if (sig === b.sig) return;
    b.sig = sig;
    TE.ui.paint(b.cv, z, z, c => {
      c.translate(z / 2, z / 2);
      const m = mood === 'shut' && k >= 1 ? 'blink' : mood;
      if (TE.paperRares.button(c, R, { q, name: nameOf(q), pose: MOOD[m], mood: m, k, run, secs, now: b.now })) return;
      dial(c, R, {
        k,
        run,
        secs,
        now: b.now,
        badge: marked(q) && badge(q, R * SMALL, k < 1 && !b.act),
        art: (c, r) => {
          const s = sprite(q, r, mood === 'shut' && k >= 1 ? 'blink' : mood);
          c.drawImage(s, -r, -r, r * 2, r * 2);
        }
      });
    });
  }
  MOOD.blink = { blink: 1 };
  // Now and then one of those who are awake blinks. You are being looked at.
  let blinkIn = 0;
  function blinks() {
    const t = ms();
    if (t < blinkIn || still()) return;
    blinkIn = t + 700 + Math.random() * 2600;
    const list = [...B.values()].filter(b => b.ready && !b.now);
    if (list.length) pick(list).blink = t + 150;
  }
  const ring = (r, col, a) => `0 0 0 ${r}px rgba(${col},${a})`;
  // It has had its rest: one soft breath. gold: and this is a good moment for it.
  let breaths = 0;
  function breathe(b, gold, quietly) {
    const col = gold ? '255,211,90' : '255,246,214',
      t = ms(),
      wait = Math.max(0, breaths - t);
    breaths = Math.max(t, breaths) + 90; // when several of them wake up at once it goes along the row
    const alone = !self.hidden && S.auto.power !== 0; // nobody has to press anything
    if (!quietly && !alone && wait < 100) A.sfx('awake', { gold, v: clamp(1.1 - B.size * 0.06, 0.3, 1) });
    if (still()) return;
    b.dial.animate(
      [
        { transform: 'scale(1)', boxShadow: ring(0, col, 0.7) },
        { transform: 'scale(1.13)', boxShadow: ring(3, col, 0.5), offset: 0.36 },
        { transform: 'none', boxShadow: ring(13, col, 0) }
      ],
      { duration: 900, delay: wait, easing: 'ease-in-out' }
    );
  }
  // While one of them goes on, its ring is painted as often as the pond is.
  V.join('step', () => {
    const t = TE.acts && TE.acts.now,
      b = t && B.get(whose(t));
    if (b && b.act) face(b);
  });
  // There are more of them than you can see. If one of those is golden just now, the edge says so.
  function edges() {
    const wide = mode !== 'water' && keysNow.length * (z + 3) > rail.clientWidth,
      x = wide ? rail.scrollLeft : 0,
      to = wide ? rail.scrollWidth - rail.clientWidth - 6 : 0;
    for (const [side, on] of [['l', x > 6], ['r', x < to]]) {
      const out = b => (side === 'l' ? b.n.offsetLeft < x - z * 0.4 : b.n.offsetLeft > x + rail.clientWidth - z * 0.6),
        gold = on && [...B.values()].some(b => b.now && !b.dim && out(b));
      if (box['_' + side] !== on) box.classList.toggle('more-' + side, (box['_' + side] = on));
      if (box['_g' + side] !== gold) box.classList.toggle('gold-' + side, (box['_g' + side] = gold));
    }
  }

  /* ---------- pressing one ---------- */
  function use(key) {
    if (!g || !here()) return false;
    const q = all().find(q => q.key === key),
      b = B.get(key),
      on = TE.acts.now;
    if (!q) return false;
    if (on && whose(on) === key) return again(b);
    if (q.left > 0) return rest(q, b);
    if (TE.acts.full()) return busy(b);
    hide();
    if (news && news.b !== b) back(); // whoever is being introduced may go on with that while it does what it does
    return !!g.rares.cast(key);
  }
  // It is on already. Some of them are played by pressing it again, and the others do not mind.
  function again(b) {
    TE.acts.press();
    if (b && !still()) b.dial.animate([{ scale: 0.9 }, { scale: 1.05 }, { scale: 1 }], { duration: 160, easing: 'ease-out' });
    return true;
  }
  // It cannot, just now. It opens one eye and says when.
  const NOT = [
    [90, ['It has only just sat down.', 'It has only just shut its eyes.', 'Let it sleep.']],
    [25, ['It is still getting its breath back.', 'It is having a lie down.']],
    [6, ['Nearly.', 'It is waking up.']],
    [0, ['Any moment now.']]
  ];
  function rest(q, b) {
    if (!b) return false;
    b.peek = ms() + 1100;
    A.sfx('snore', {});
    const [, list] = NOT.find(r => q.left >= r[0]);
    word(b, pick(list) + (q.left < 6 ? '' : ' ' + mins(q.left) + '.'));
    if (!still()) b.dial.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 340 });
    return false;
  }
  function busy(b) {
    A.sfx('tick');
    if (!b) return false; // a giant that has been asked in person, before it has been introduced (acts.js)
    word(b, 'One thing at a time.');
    return false;
  }
  // To where it can be seen, if it is not there already.
  let mine = -1; // where the row has been sent from here, and not by a finger
  function bring(b, behavior, middle) {
    if (news && news.b === b) return; // it stands in front of the others
    const w = rail.clientWidth,
      x = b.n.offsetLeft,
      most = rail.scrollWidth - w,
      to = clamp(middle ? x - (w - z) / 2 : clamp(rail.scrollLeft, x + z + 30 - w, x - 30), 0, most);
    if (most > 2 && Math.abs(to - rail.scrollLeft) > 1) rail.scrollTo({ left: (mine = to), behavior });
  }
  // Off it goes, whoever pressed it.
  function pressed(t) {
    const b = B.get(whose(t));
    if (!b || t.away || t.auto) return;
    bring(b, still() ? 'auto' : 'smooth'); // it may have been a key
    A.sfx('press');
    if (still()) return;
    b.dial.animate(
      [
        { scale: 0.82, boxShadow: ring(0, '255,211,90', 0.8) },
        { scale: 1.16, boxShadow: ring(5, '255,211,90', 0.5) },
        { scale: 1, boxShadow: ring(15, '255,211,90', 0) }
      ],
      { duration: 380, easing: 'ease-out' }
    );
  }
  function keys(k) {
    const key = keysNow[+k - 1];
    return !!key && use(key);
  }
  const keysLine = () => {
    const n = Math.min(9, keysNow.length);
    return n > 1 ? ` 1 to ${n} use abilities, from left to right.` : n ? ' 1 uses your ability.' : '';
  };
  // In the settings: the switch, next to the other instincts, and which keys they are on.
  function settings(d) {
    const keys = d.querySelector('p.keys');
    if (keys) keys.append(keysLine());
    g = TE.game; // on the title there has been no frame yet
    if (!(g.derived.add('auto.power') > 0)) return;
    const say = '<b>Uses abilities by itself</b><small>whenever one is ready. They pay more if you press them yourself</small>',
      n = TE.ui.el('label', 'tick', `<input type="checkbox" id="a-power"><span>${say}</span>`),
      i = n.firstChild,
      others = [...d.querySelectorAll('.tick')].filter(q => q.querySelector('[data-a]')),
      next = d.querySelector('h3');
    i.checked = S.auto.power !== 0;
    i.onchange = () => {
      S.auto.power = i.checked ? 1 : 0;
      draw();
    };
    if (others.length) others.pop().after(n);
    else if (next) next.before(TE.ui.el('h3', '', 'Instincts'), n);
  }
  // Whoever cannot see the pond is told about the keys as soon as they do something.
  let label = '';
  function told(on) {
    label = label || V.cv.getAttribute('aria-label') || '';
    V.cv.setAttribute('aria-label', label + (on ? keysLine() : ''));
  }
  // The oldest of the family answers like the others, and has a card like the others.
  const old = {};
  function croak() {
    if (!g) return false; // nobody has begun yet: the title is still in front
    if (g.croak()) return true;
    if (S.croak > 0 && old.n) rest({ left: S.croak }, old);
    return false;
  }
  function elder() {
    const u = X.UP.croak1;
    old.n = old.dial = $('#btnCroak');
    about(
      old.n,
      () => ({
        name: u.name,
        key: 'C',
        does: u.does.split('. ')[0] + '.',
        rest: S.croak > 0 ? `Ready again in ${mins(S.croak)}.` : `Afterwards it rests for ${mins(g.derived.croakCool)}.`
      }),
      old
    );
  }

  /* ---------- the card ---------- */
  // What it is, what it does, when it is twice as good and how long it rests. Hold it, point at it, or go to it with the keyboard.
  let open = null, // { n, b, fn, how: 'held' | 'over' | 'focus' | 'new' | 'word', till }
    slip = null;
  function mins(s) {
    s = Math.max(1, Math.ceil(s));
    if (s < 60) return s + ' s';
    const m = Math.floor(s / 60),
      r = s % 60;
    return m + ' min' + (r ? ' ' + r + ' s' : '');
  }
  const esc = t => TE.ui.esc(t),
    telling = () => !!news || (!!open && open.how === 'new'); // somebody is being introduced
  function card(q) {
    const i = keysNow.indexOf(q.key),
      rests = mins(Math.round(q.secs / 5) * 5);
    return {
      name: q.name,
      pic: marked(q),
      who: q.rare ? q.rare.m : q.lv > 1 ? `Level ${q.lv}, ${q.row.lasts ? q.row.lasts(q.lv) - q.row.lasts(1) + ' seconds longer' : 25 * Math.min(4, q.lv - 1) + '% stronger'}` : '',
      key: i >= 0 && i < 9 ? i + 1 : '',
      does: q.does,
      when: q.best ? (q.now && !(q.left > 0) ? 'Twice as good just now.' : X.WHEN[q.best]) : '',
      gold: q.now && !(q.left > 0),
      rest: q.left > 0 ? `Ready again in ${mins(q.left)}.` : `Afterwards it rests for ${rests}.`
    };
  }
  function put(n, how, inner, till) {
    if (!slip) {
      slip = document.createElement('div');
      slip.id = 'slip';
      $('#game').append(slip);
    }
    open = { ...open, n, how, till };
    slip.dataset.how = how;
    slip._h = '';
    write(inner);
  }
  function write(inner) {
    if (!open || !slip || slip._h === inner) return;
    slip._h = inner;
    slip.innerHTML = inner;
    const pic = slip.querySelector('canvas');
    if (pic && open.b) {
      const { q } = open.b;
      TE.ui.paint(pic, 34, 34, c => {
        if (!TE.paperRares.on) return c.drawImage(badge(q, 17, false), 0, 0, 34, 34);
        c.translate(17.5, 16.5);
        TE.paperRares.badge(c, q, 15);
      });
    }
    // While something is going on the pond is not for reading, and under a small one there is not much of it. Then a word is said next to them, and not above.
    const beside = TE.paperRares.on && !!open.b && open.how === 'word' && (mode !== 'water' || TE.acts.speaking()),
      edge = V.cv.getBoundingClientRect().width;
    slip.classList.toggle('beside', beside);
    const a = open.n.getBoundingClientRect(),
      dial = (open.n.querySelector('.dial') || open.n).getBoundingClientRect(),
      right = dial.left + dial.right < edge; // where there is more room
    slip.style.maxWidth = beside ? Math.min(218, (right ? edge - dial.right : dial.left) - 9) + 'px' : '';
    const w = slip.offsetWidth,
      h = slip.offsetHeight,
      mid = dial.left + dial.width / 2,
      x = clamp(mid - w / 2, 8, innerWidth - w - 8);
    slip.style.left = (!beside ? x : right ? dial.right + 5 : dial.left - w - 5) + 'px';
    slip.style.top = (beside ? dial.top + (dial.height - h) / 2 : Math.max(8, a.top - h - 13)) + 'px';
    slip.style.setProperty('--tail', clamp(mid - x, 18, w - 18) + 'px');
  }
  const line = (kind, text) => (text ? `<p class="${kind}">${esc(text)}</p>` : '');
  function full(o) {
    const top = `<p class="top">${o.pic ? '<canvas></canvas>' : ''}<b>${esc(o.name)}</b>${o.key ? `<kbd>${esc(o.key)}</kbd>` : ''}</p>`;
    return top + line('whose', o.who) + line('does', o.does) + line(o.gold ? 'when gold' : 'when', o.when) + line('soft', o.rest);
  }
  function word(b, text) {
    if (news) news.b !== b && back();
    else if (telling()) return;
    const x = b.q ? b.n.offsetLeft + z / 2 - rail.scrollLeft : 0;
    if (b.q && (x < 0 || x > rail.clientWidth)) bring(b, 'auto'); // it was a key, and whoever it was cannot be seen
    open = { b: b.q ? b : null };
    put(b.n, 'word', `<p>${esc(text)}</p>`, ms() + 1900);
  }
  function hide() {
    if (!open) return;
    open = null;
    if (slip) slip.dataset.how = 'off';
  }
  function refresh() {
    if (open.till && ms() > open.till) return hide();
    if (open.fn) write(full(open.fn()));
  }
  // Give a button a card of its own.
  function about(n, fn, b = {}) {
    let t = 0,
      x = 0,
      y = 0,
      near = 10; // how far it may move before that is no longer holding it
    const show = (how, till) => {
        if ((open && open.how === 'new' && open.n !== n) || !n.isConnected) return; // or it has gone while somebody was holding it
        const inner = full(fn());
        open = { b: b.q ? b : null, fn };
        put(n, how, inner, till);
      },
      stop = () => {
        clearTimeout(t);
        t = 0;
      };
    n.addEventListener('pointerdown', e => {
      b.held = false;
      if (e.button > 0) return;
      x = e.clientX;
      y = e.clientY;
      near = 10;
      stop();
      t = setTimeout(() => {
        b.held = true;
        show('held', ms() + 6000);
      }, 480);
    });
    // whoever has only read the card has not pressed the button
    n.addEventListener(
      'click',
      e => {
        if (!b.held || !e.detail) return;
        b.held = false;
        e.stopImmediatePropagation();
      },
      true
    );
    n.addEventListener('pointermove', e => t && Math.hypot(e.clientX - x, e.clientY - y) > near && stop());
    for (const k of ['pointerup', 'pointercancel']) n.addEventListener(k, stop);
    n.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      stop();
      if (TE.paperRares.on) near = Infinity; // a mouse that has just come is still moving, and that is no reason not to read (the old look gives up here)
      t = setTimeout(() => show('over'), open && open.how === 'over' ? 0 : 260);
    });
    n.addEventListener('pointerleave', e => {
      stop();
      if (e.pointerType === 'mouse' && open && open.n === n && (open.how === 'over' || open.how === 'held')) hide();
    });
    n.addEventListener('contextmenu', e => {
      e.preventDefault();
      stop();
      b.held = true;
      show('held', ms() + 6000);
    });
    n.addEventListener('focus', () => n.matches(':focus-visible') && show('focus'));
    n.addEventListener('blur', () => open && open.n === n && open.how === 'focus' && hide());
  }

  /* ---------- somebody new ---------- */
  // The first time ever that there is one like this it is introduced, once, when there is nothing else to look at.
  let now = null, // { key, till }
    since = 0, // how long it has been waiting for a good moment
    next = 0;
  function introduce(q) {
    const t = ms();
    if (now) {
      if (t < now.till) return;
      now = null;
    }
    since = since || t;
    if (t < next || news || document.querySelector('dialog') || TE.acts.full()) return; // one at a time, and whoever stands there may finish
    if ((V.taken() && t - since < 12000) || (t < TE.ui.spoke() && t - since < 4500)) return; // he may say his line first, but only the one
    if (q.kind === 'golden' && TE.tales.owes('gilded') && t - since < 25e3) return; // what has become of the hundred of them comes first, both halves of it
    since = 0;
    S.told[idOf(q)] = 1;
    now = { key: q.key, till: t + 5200 };
    next = now.till;
    A.sfx('learned');
    draw();
    const b = B.get(q.key);
    if (!b) return;
    bring(b, 'auto', true);
    if (V.words === 2) return; // it is there, and whoever wants to know more points at it (Settings)
    const tell = () => {
      if (!B.has(q.key)) return;
      const first = !S.told.ab;
      if (TE.paperRares.on) {
        S.told.ab = 1;
        return forward(b, first);
      }
      open = { b };
      const again = S.told.ab ? '' : matchMedia('(pointer: coarse)').matches ? 'Hold it to read this again.' : 'Point at it to read this again.';
      S.told.ab = 1;
      put(b.n, 'new', full({ name: q.name, pic: marked(q), does: q.does, rest: again }), ms() + (again ? 8500 : 7000));
    };
    setTimeout(tell, still() ? 0 : 420);
  }
  // In paper it steps forward to the end of the row, and what it does lies there, over those who are next to it. So the pond is free, and so is
  // the shop, and it can go on while you try it. Whoever wants to read all of it holds it, and has the card.
  let news = null, // { b, till }
    note = null;
  function forward(b, first) {
    back();
    if (!note) {
      note = document.createElement('p');
      note.id = 'news';
      note.setAttribute('role', 'status');
      note.onclick = back;
      box.prepend(note);
    }
    let left = 0;
    const thumb = matchMedia('(pointer: coarse)').matches ? 'Hold it' : 'Point at it',
      { q, n } = b,
      water = mode === 'water',
      tall = rail.clientHeight,
      wide = Math.min(water ? 400 : 560, water ? V.cv.getBoundingClientRect().width - box.offsetLeft - (V.lane ? 52 : 10) : rail.clientWidth - 8),
      bits = q.does.match(/.+?[.](?=\s|$)\s*|.+$/g) || [q.does], // whole sentences: the point in 1.5 is not the end of one
      say = (k, end) => (note.innerHTML = `<b>${esc(q.name)}</b> ${esc(bits.slice(0, k).join('').trim())}${end ? ` <i>${thumb} ${end}</i>` : ''}`);
    note.className = '';
    note.style.width = wide + 'px';
    note.style.left = (left = water ? -5 : (rail.clientWidth - wide) / 2) + 'px';
    // all of it if there is room, then in smaller letters, and then only how it begins
    const most = Math.max(72, water ? tall + 12 : 0),
      ways = [first && [9, 'to read this again.'], [9, '']].filter(Boolean);
    for (let k = bits.length - 1; k; k--) ways.push([k, 'for the rest.']);
    const fits = high =>
      ways.some(w =>
        ['', 'small'].some(size => {
          say(...w);
          note.className = size;
          return note.offsetHeight <= high;
        })
      );
    if (!fits(most) && !fits(most + 12)) say(0, 'to read what it does.'); // one line more than there should be, and if that is not enough either, only how to read it
    const h = note.offsetHeight,
      mid = water ? tall / 2 : Math.min(n.offsetTop + n.offsetHeight / 2, tall - h / 2 + (mode === 'side' ? 3 : 1)); // not over the edge of the screen, nor down into the grass
    note.style.top = mid - h / 2 + 'px';
    n.style.translate = `${left + (water ? 7 : 9) - n.offsetLeft + rail.scrollLeft}px ${mid - n.offsetTop - n.offsetHeight / 2}px`;
    // and the others are behind it
    const over = m => m.offsetLeft - (m === self ? 0 : rail.scrollLeft) < left + wide - 4 && m.offsetLeft + m.offsetWidth - (m === self ? 0 : rail.scrollLeft) > left && (!water || m.offsetTop + m.offsetHeight > mid - h / 2 + 4);
    for (const o of B.values()) o.n.classList.toggle('away', (o.away = o !== b && over(o.n)));
    self.classList.toggle('away', water && over(self));
    box.classList.add('telling');
    n.classList.add('forward');
    news = { b, till: ms() + 3000 + Math.max(4000, note.textContent.length * 50) };
  }
  function back() {
    if (!news) return;
    const { n } = news.b;
    news = null;
    n.style.translate = '';
    n.classList.remove('forward');
    box.classList.remove('telling');
    note.className = 'off';
    for (const o of B.values()) o.n.classList.toggle('away', (o.away = false));
    self.classList.remove('away');
  }

  function wire() {
    g = TE.game;
    S = g.state;
    g.on('cast', pressed);
    elder();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => (fit = '')); // the names are as wide as their letters
    document.addEventListener('pointerdown', e => open && open.how !== 'over' && open.how !== 'new' && !open.n.contains(e.target) && hide(), true);
  }
  TE.strip = { draw, use, keys, all, croak, dial, about, settings, telling };
})(typeof window !== 'undefined' ? window : globalThis);
