/* Toadal Eclipse: two pages of the Guide.
   The rares, as something to collect: every kind, how rare, whose blood and which genes there have been so far, and who has that gene in real
   life (X.FACTS). And the giga frogs: what each of them can do, and what comes of two things in the same blood, all thirty-six of it.
   What has been seen is kept in S.life.seen, by name (see note() in rares.js), and it is still there when they have gone.
     rares(L) giants(L)   fill the page L. any() huge(): is there anything on them yet?
     key()                changes whenever something on either of them does
     sofar()              [how many there have been, of how many]. full(): all of them. blends(): how many of the thirty-six
     worth()              what whoever is in charge adds to the pond between them, just now: 0.5 is 50% more */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const X = TE.data,
    V = TE.scene,
    { oval, mix, TAU } = TE.draw,
    { LOOKS, drawToad } = TE.toads;
  const S = () => TE.game.state,
    seen = () => S().life.seen || {},
    cap = t => t[0].toUpperCase() + t.slice(1),
    low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
    INK = '#10302b',
    N = TE.paperRares; // whatever has been cut out of paper

  /* ---------- what it says ---------- */
  // Each begins with a name, in bold, or with NOT if there has not been one yet. All of it is ours, so it may be HTML.
  const NOT = 'Not yet.',
    say = (name, ...more) => `<b>${TE.ui.esc(name)}</b> ${more.map(t => TE.ui.esc(t)).join(' ')}`,
    real = t => ` <span class="real">${TE.ui.esc(t)}</span>`, // what is true, and what is said about it
    many = id => low(X.TOAD[id].many),
    blood = id => low(X.ELEMENT[id].name);
  const TELL = {
    start: 'There is somebody in every box. Whatever they have that others do not is written down here, and stays here when they go.',
    some: (n, of) => `You have seen ${n < of ? `<b>${n}</b> of the` : 'all'} ${of} things there are to see.`,
    // a kind, and how rare the best of them was
    kind: (id, t) => say(X.TOAD[id].name + '.', `The best there has been was ${low(X.TIERS[t].name)}.`),
    noKind: id =>
      S().met[id]
        ? say(X.TOAD[id].name + '.', 'There has not been a rare one yet.')
        : say('Somebody you have not met.', 'Boxes only have kinds in them that you know.'),
    // how rare, and how many of those
    tier: (q, n) => say(q.name + '.', `You have had ${n}. In charge, it makes its kind catch ${Math.round((q.lead * TE.game.derived.x('lead.power') - 1) * 100)}% more.`),
    noTier: q =>
      say(NOT, q.weight ? 'The more flies you pour into a box, the better the odds.' : 'These are never in a box. They only ever come out of an egg.'),
    blood: q => say(q.name + '.', q.does) + real(X.FACTS[q.id]),
    noBlood: () => say(NOT, 'Everybody has one of these. Whoever comes out of an egg has two.'),
    // a gene: { key, row }
    gene: q => say(cap(q.row[2]) + '.', X.FACTS[q.key]),
    bit: q => say(cap(q.row[3]) + '.', 'There has been a little of it. Two that have a little can have young with all of it.'),
    noGene: q =>
      say(
        NOT,
        q.row[1] ? `It takes one that is at least ${low(X.TIERS[q.row[1]].name)}, or somebody in the family who had it.` : 'Any of them might have it.'
      ),
    // n: how many of them it takes, in words
    giants: n => `${cap(n)} of a kind can become one, and each of those can do something. A hundred of them do a little of it now and then, unasked.`,
    giant: q => say(q.name + '.', q.does, X.WHEN[q.best]) + real(q.aside),
    spring: () => say(X.SPRING.name + '.', X.SPRING.does(Math.max(1, S().gild.lv)), 'The clawed frog cannot do this one.') + real(X.SPRING.aside),
    noSpring: () => say(NOT, `${TE.fmt(S().golden)} of ${TE.fmt(TE.game.goldNeed())} golden toads.`),
    noGiant: (q, n) => say(NOT, S().met[q.id] ? `It takes ${n} ${many(q.id)}.` : 'You have not met them.'),
    eggs:
      'Whoever comes out of an egg has something from both sides in its blood. The first of the two (down the side) says what happens, ' +
      'and the second (along the top) says how.',
    pair: (p, m) => say(X.BLENDS[p][m] + '.', X.VERBS[p].does, X.MODS[m].does) + real(X.ASIDES[p][m]),
    noPair: (p, m) =>
      p === m
        ? say(NOT, `It takes two parents who both have ${blood(p)} in their blood.`)
        : say(NOT, `It takes a parent with ${blood(p)} in its blood, and one with ${blood(m)}. Which of the two comes first is up to the egg.`)
  };

  /* ---------- what there is ---------- */
  const KINDS = X.TOADS.map(q => q.id),
    BLOOD = X.ELEMENTS.map(q => q.id),
    GENES = Object.fromEntries(Object.entries(X.GENOME).map(([k, l]) => [k, l.slice(1).map(q => ({ key: k + '.' + q[0], row: q }))])),
    SETS = [
      ['c', 'Colours'],
      ['p', 'Patterns'],
      ['a', 'One part of it'],
      ['x', 'Skin and build'],
      ['e', 'Eyes']
    ],
    PAIRS = BLOOD.flatMap(a => BLOOD.map(b => a + '+' + b));
  // A gene counts when it has shown in full.
  const has = key => !!seen()[key],
    some = list => list.filter(has).length,
    keys = [...KINDS.map(k => 'k.' + k), ...X.TIERS.map((_, i) => 't.' + i), ...BLOOD, ...Object.values(GENES).flatMap(l => l.map(q => q.key))];
  const sofar = () => [some(keys), keys.length],
    full = () => some(keys) === keys.length,
    blends = () => some(PAIRS),
    any = () => S().life.boxes > 0 || S().rares.length > 0,
    huge = () => S().life.gigas > 0 || blends() > 0 || S().gild.lv > 0,
    key = () => [S().life.boxes, S().life.hatched, S().life.gigas, S().life.eclipses, S().golden, S().gild.lv, S().rares.length, Object.keys(seen()).length, some(keys), least()].join();

  // How many of a kind it takes. There is a gene for that (quorum), so it is not always five hundred.
  const HUNDREDS = { 300: 'three hundred', 400: 'four hundred', 500: 'five hundred' },
    takes = id => {
      const n = TE.game.rares.need(id);
      return HUNDREDS[n] || TE.fmt(n);
    },
    least = () => takes(KINDS.reduce((a, b) => (TE.game.rares.need(b) < TE.game.rares.need(a) ? b : a)));

  let at = -1e9,
    much = 0;
  function worth() {
    if (performance.now() - at < 1100) return much;
    at = performance.now();
    const g = TE.game,
      s = S(),
      { lead, me } = s,
      peak = s.life.peak,
      now = g.recalc().income;
    s.lead = [];
    s.me = 0;
    const alone = g.recalc().income;
    s.lead = lead;
    s.me = me;
    g.recalc();
    s.life.peak = peak;
    return (much = alone > 0 ? now / alone - 1 : 0);
  }

  /* ---------- pictures ---------- */
  // They are painted a few at a time, so that turning to the page does not take a breath.
  const todo = [];
  const later = (cv, fn) => todo.push([cv, fn]);
  V.join('step', () => {
    for (let i = 0; i < 5 && todo.length; i++) {
      const [cv, fn] = todo.shift();
      if (!cv.isConnected) i--;
      else
        try {
          fn(cv);
        } catch (e) {
          V.oops(e); // one picture less, and the pond goes on
        }
    }
  });
  const W = 66,
    H = 60;
  function picture(cv, fn) {
    TE.ui.paint(cv, W, H, () => {}); // so that it has its size from the start
    later(cv, () => TE.ui.paint(cv, W, H, fn));
  }
  // Somebody with nothing special about it but this one gene. k: two of them, or one.
  const looks = {};
  function like(gene, kind, two) {
    const id = [gene, kind, two].join('.');
    if (!looks[id]) {
      const [k, name] = gene.split('.'),
        l = { z: [0.5, 0.5], s: 7 };
      for (const q in X.GENOME) l[q] = [X.GENOME[q][0][0], X.GENOME[q][0][0]];
      l[k] = [two ? name : l[k][0], name];
      looks[id] = { u: 'album.' + id, k: kind, l };
    }
    return TE.variants.look(looks[id]);
  }
  const FIT = { goliath: 0.74, bullfrog: 0.82, cane: 0.86, flying: 0.78, surinam: 0.9, clawed: 0.8, purple: 0.86 };
  // near: from close by, for the eyes.
  function portrait(c, name, near) {
    const id = LOOKS[name].base || name,
      e = LOOKS[name].eye || { y: -80 },
      k = near ? 86 : 48 * (FIT[id] || 1);
    if (!near) TE.backdrop.pad(c, W / 2, H * 0.87, W * 0.44, null, { notch: -0.5 });
    drawToad(c, name, W / 2, near ? H * 0.54 - (e.y * k) / 100 : id === 'surinam' ? H * 0.64 : H * 0.85, k, { look: { x: 0.15, y: -0.15 } }, 2);
  }
  function shape(c) {
    if (N.shape(c.canvas)) return;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = 'rgba(94,122,106,.42)';
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  }
  // Nobody has stuck anything in here yet.
  const blank = (cv, w, h) =>
    TE.ui.paint(cv, w, h, c => {
      if (N.blank(c, w, h)) return;
      oval(c, w / 2, h / 2, 4.5, 4.5);
      c.fillStyle = 'rgba(94,122,106,.42)';
      c.fill();
    });
  // How rare: a water lily, with more petals every time. on: how many of these there have been.
  const SMALL = 52; // where there are six in a row, on a phone
  function lily(c, t, on) {
    const n = 5 + t,
      col = X.TIERS[t].col,
      r = 23;
    c.translate(SMALL / 2, SMALL / 2);
    if (N.lily(c, t, on, r)) return;
    c.lineJoin = 'round';
    for (const [k, a0, tone] of [[1, 0, 0.16], [0.68, 0.5, 0]])
      for (let i = 0; i < n; i++) {
        c.save();
        c.rotate(((i + a0) / n) * TAU);
        c.beginPath();
        c.moveTo(0, 0);
        c.bezierCurveTo(r * 0.44 * k, -r * 0.4 * k, r * 0.3 * k, -r * 0.92 * k, 0, -r * k);
        c.bezierCurveTo(-r * 0.3 * k, -r * 0.92 * k, -r * 0.44 * k, -r * 0.4 * k, 0, 0);
        c.fillStyle = mix(col, INK, tone);
        c.fill();
        c.lineWidth = 1.6;
        c.strokeStyle = mix(col, INK, 0.78);
        c.stroke();
        c.restore();
      }
    if (!on) return shape(c);
    oval(c, 0, 0, 10.5, 10.5);
    c.fillStyle = '#fff6d6';
    c.fill();
    c.lineWidth = 1.8;
    c.strokeStyle = mix(col, INK, 0.78);
    c.stroke();
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `800 ${on > 99 ? 9 : 13}px "Baloo 2", sans-serif`;
    c.fillText(on > 999 ? 'k' : on, 0, 1);
  }
  // What is in the blood. rarepage.js knows how to paint it properly, with a sign on it; without that it is a drop.
  function drop(c, id, x, y, r) {
    if (N.drop(c, id, x, y, r)) return;
    c.beginPath();
    c.moveTo(x, y - r * 1.5);
    c.bezierCurveTo(x + r * 0.2, y - r * 1.1, x + r, y - r * 0.7, x + r, y);
    c.arc(x, y, r, 0, Math.PI);
    c.bezierCurveTo(x - r, y - r * 0.7, x - r * 0.2, y - r * 1.1, x, y - r * 1.5);
    c.closePath();
    c.fillStyle = X.ELEMENT[id].col;
    c.fill();
    c.lineWidth = Math.max(1.4, r * 0.18);
    c.strokeStyle = INK;
    c.stroke();
  }
  function vial(cv, id, z) {
    cv.dataset.drop = id;
    cv.dataset.z = z;
    TE.ui.paint(cv, z, z, c => drop(c, id, z / 2, z * 0.6, z * 0.33));
  }
  function both(cv, id, z) {
    const [a, b] = id.split('+');
    cv.dataset.act = id;
    cv.dataset.z = z;
    TE.ui.paint(cv, z, z, c => {
      if (N.act(c, a, b, z / 2, z / 2, z / 2)) return;
      const r = z / 2 - 2;
      c.translate(z / 2, z / 2);
      oval(c, 0, 0, r, r);
      c.fillStyle = X.ELEMENT[a].col;
      c.fill();
      c.beginPath();
      c.arc(0, 0, r, -0.8, Math.PI - 0.8);
      c.fillStyle = X.ELEMENT[b].col;
      c.fill();
      oval(c, 0, 0, r, r);
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
    });
  }
  // How rare the best of them was, as on the Rares page.
  function pips(c, t) {
    if (N.pips(c, W / 2, H - 5.5, t)) return;
    for (let i = 0; i <= t; i++) {
      oval(c, W / 2 + (i - t / 2) * 8, H - 5.5, 3, 3);
      c.fillStyle = X.TIERS[t].col;
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = INK;
      c.stroke();
    }
  }
  // The small picture of what it does (acts-*.js), at its shoulder.
  function badge(c, id) {
    const o = TE.acts && TE.acts.list['giga.' + id];
    if (!o || !o.icon) return;
    c.save();
    c.translate(W - 14, H - 14);
    if (N.badge(c, { kind: id }, 12)) return c.restore();
    oval(c, 0, 0, 13, 13);
    c.fillStyle = '#fff6d6';
    c.fill();
    oval(c, 0, 0, 11.4, 11.4);
    c.fillStyle = '#1f544c';
    c.fill();
    c.clip();
    o.icon(c, 11.4);
    c.restore();
  }

  /* ---------- a set of them ---------- */
  // Every one is something to press, and under all of them it says what the one you have pressed is. Which one that was, it remembers.
  const chosen = {};
  // o: { id, title, intro, cls, list, key(q), on(q): has it been seen, draw(cv, q, on), name(q) for whoever cannot see it,
  //   tell(q), not(q): what it says if it has been seen, and if it has not, none: what it says if there is nothing at all }. Says the box.
  function set(o) {
    const { el, esc } = TE.ui,
      got = o.list.filter(o.on),
      head = `<h3>${esc(o.title)} <small>${got.length} of ${o.list.length}</small></h3>`,
      box = el('section', 'set ' + (o.cls || ''), head + (o.intro ? `<p class="soft">${o.intro}</p>` : '')),
      grid = el('div', 'stickers'),
      plaque = el('p', 'plaque'),
      first = o.list.find(q => o.id + o.key(q) === chosen[o.id]) || got[0];
    plaque.setAttribute('aria-live', 'polite');
    const pick = (q, n) => {
      const on = o.on(q);
      chosen[o.id] = o.id + o.key(q);
      for (const m of box.querySelectorAll('.stickers button')) m.setAttribute('aria-pressed', m === n);
      plaque.innerHTML = (on ? o.tell : o.not)(q);
      plaque.classList.toggle('not', !on);
    };
    if (o.head) grid.append(...o.head());
    let now = null;
    for (const q of o.list) {
      const on = o.on(q),
        n = el('button', on ? '' : 'no', '<canvas></canvas>');
      n.dataset.b = o.id + o.key(q); // so that whoever uses the keyboard is still there after the page has been turned
      n.setAttribute('aria-label', on ? o.name(q) : 'Not yet');
      if (on) n.title = o.name(q);
      n.setAttribute('aria-pressed', false);
      o.draw(n.firstChild, q, on);
      n.onclick = () => {
        TE.audio.sfx('tick');
        pick(q, n);
        reach(n, plaque);
      };
      if (o.before) grid.append(...o.before(q));
      grid.append(n);
      if (q === first) now = n;
    }
    box.append(grid, plaque);
    if (first) pick(first, now);
    else {
      plaque.innerHTML = o.none || 'None of these yet.';
      plaque.classList.add('not');
    }
    arrows(grid);
    return box;
  }
  // On a phone what it says is often just out of sight. It comes up, and whoever you have pressed stays where you can see them.
  function reach(n, plaque) {
    const P = n.closest('.panel'),
      a = P.getBoundingClientRect(),
      by = Math.min(plaque.getBoundingClientRect().bottom + 12 - a.bottom, n.getBoundingClientRect().top - 8 - a.top);
    if (by > 0) P.scrollBy({ top: by, behavior: V.calm ? 'auto' : 'smooth' });
  }
  // The arrow keys go from one to the next.
  function arrows(grid) {
    grid.addEventListener('keydown', e => {
      const l = [...grid.querySelectorAll('button')],
        i = l.indexOf(document.activeElement);
      if (i < 0 || !/^Arrow/.test(e.key)) return;
      const a = l[i].getBoundingClientRect(),
        up = /Up|Down/.test(e.key),
        way = /Right|Down/.test(e.key) ? 1 : -1,
        to = l.filter((n, j) => {
          const b = n.getBoundingClientRect();
          return up ? Math.abs(b.left - a.left) < 8 && (b.top - a.top) * way > 8 : j === i + way;
        });
      const n = way > 0 ? to[0] : to[to.length - 1];
      if (!n) return;
      e.preventDefault();
      n.focus();
    });
  }

  /* ---------- the rares ---------- */
  function rares(L) {
    const { el, paint } = TE.ui,
      A = seen(),
      [n, of] = sofar(),
      tier = q => X.TIERS.indexOf(q),
      best = id => Math.max(0, Math.min(X.TIERS.length, A['k.' + id] | 0) - 1), // the rarest there has been of that kind
      had = key => (LOOKS[A[key]] ? A[key] : 'common'); // who had that gene
    L.append(
      Object.keys(A).length
        ? el('div', 'sofar', `<p>${TELL.some(n, of)}</p><span><i style="width:${((n / of) * 100).toFixed(1)}%"></i></span>`)
        : el('div', 'sofar', `<p class="soft">${TELL.start}</p>`),
      set({
        id: 'k',
        title: 'Kinds',
        list: KINDS,
        key: q => q,
        on: q => has('k.' + q),
        name: q => X.TOAD[q].name,
        draw: (cv, q, on) => picture(cv, c => (portrait(c, q), on ? pips(c, best(q)) : shape(c))),
        tell: q => TELL.kind(q, best(q)),
        not: TELL.noKind,
        none: 'Nobody yet.'
      }),
      set({
        id: 't',
        title: 'How rare',
        cls: 'six',
        list: X.TIERS,
        key: q => q.id,
        on: q => has('t.' + tier(q)),
        name: q => q.name,
        draw: (cv, q) => paint(cv, SMALL, SMALL, c => lily(c, tier(q), A['t.' + tier(q)] || 0)),
        tell: q => TELL.tier(q, A['t.' + tier(q)]),
        not: TELL.noTier,
        none: 'None yet.'
      }),
      set({
        id: 'b',
        title: 'In the blood',
        cls: 'six',
        list: X.ELEMENTS,
        key: q => q.id,
        on: q => has(q.id),
        name: q => q.name,
        draw: (cv, q, on) => {
          vial(cv, q.id, SMALL);
          if (on) return;
          delete cv.dataset.drop;
          shape(cv.getContext('2d'));
          cv.post = cv => shape(cv.getContext('2d'));
        },
        tell: TELL.blood,
        not: TELL.noBlood,
        none: 'None yet.'
      }),
      ...SETS.map(([k, title]) =>
        set({
          id: k,
          title,
          list: GENES[k],
          key: q => q.row[0],
          on: q => has(q.key),
          name: q => cap(q.row[2]),
          draw: (cv, q, on) => {
            if (!(q.key in A)) return blank(cv, W, H);
            if (!on) cv.parentNode.className = 'bit';
            picture(cv, c => portrait(c, like(q.key, had(q.key), on), k === 'e'));
          },
          tell: TELL.gene,
          not: q => (q.key in A ? TELL.bit : TELL.noGene)(q)
        })
      )
    );
    if (TE.rarepage.ink) TE.rarepage.ink(L);
  }

  /* ---------- the giga frogs ---------- */
  function giants(L) {
    const { el } = TE.ui,
      life = S().life.giga || {},
      gold = q => q === X.SPRING, // the one that was golden toads. Nobody hears of it before there has been one
      edge = (id, cls) => {
        const n = el('span', cls, '<canvas></canvas>');
        vial(n.firstChild, id, 27);
        n.title = X.ELEMENT[id].name;
        return n;
      };
    L.append(
      set({
        id: 'g',
        title: 'Giga frogs',
        intro: TELL.giants(least()),
        list: S().life.eclipses ? [...X.ABILITIES, X.SPRING] : X.ABILITIES,
        key: q => q.id,
        on: q => (gold(q) ? S().gild.lv > 0 : !!life[q.id]),
        name: q => `${gold(q) ? 'Golden toad' : X.TOAD[q.id].name}: ${q.name}`,
        draw: (cv, q, on) => picture(cv, c => (portrait(c, q.id), on ? badge(c, q.id) : shape(c))),
        tell: q => (gold(q) ? TELL.spring() : TELL.giant(q)),
        not: q => (gold(q) ? TELL.noSpring() : TELL.noGiant(q, takes(q.id))),
        none: 'None yet.'
      }),
      set({
        id: 'y',
        title: 'Out of eggs',
        cls: 'thirtysix',
        intro: TELL.eggs,
        list: PAIRS,
        key: q => q,
        on: has,
        name: q => X.BLENDS[q.split('+')[0]][q.split('+')[1]],
        head: () => [el('span', 'corner'), ...BLOOD.map(id => edge(id, 'top'))],
        before: q => (q.endsWith('+' + BLOOD[0]) ? [edge(q.split('+')[0], 'side')] : []),
        draw: (cv, q, on) => (on ? both(cv, q, 42) : blank(cv, 42, 42)),
        tell: q => TELL.pair(...q.split('+')),
        not: q => TELL.noPair(...q.split('+')),
        none: 'None yet. It takes two rares, and an egg.'
      })
    );
    if (TE.rarepage.ink) TE.rarepage.ink(L);
  }

  TE.album = { rares, giants, any, huge, key, sofar, full, blends, worth };
})(typeof window !== 'undefined' ? window : globalThis);
