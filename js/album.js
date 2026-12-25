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
    { oval, mix, alpha, TAU } = TE.draw,
    { LOOKS, drawToad } = TE.toads;
  const S = () => TE.game.state,
    seen = () => S().life.seen || {},
    cap = t => t[0].toUpperCase() + t.slice(1),
    low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
    INK = '#10302b';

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
    huge = () => S().life.gigas > 0 || blends() > 0,
    key = () => [S().life.boxes, S().life.hatched, S().life.gigas, S().rares.length, Object.keys(seen()).length, some(keys)].join();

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
  function blood(cv, id, z) {
    cv.dataset.drop = id;
    cv.dataset.z = z;
    TE.ui.paint(cv, z, z, c => drop(c, id, z / 2, z * 0.6, z * 0.33));
  }
  function both(cv, id, z) {
    const [a, b] = id.split('+');
    cv.dataset.act = id;
    cv.dataset.z = z;
    TE.ui.paint(cv, z, z, c => {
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
  // The small picture of what it does (acts-*.js), at its shoulder.
  function badge(c, id) {
    const o = TE.acts && TE.acts.list['giga.' + id];
    if (!o || !o.icon) return;
    c.save();
    c.translate(W - 14, H - 14);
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
  // o: { id, title, list, on(q): has it been seen, draw(cv, q, on), name(q) for whoever cannot see it, tell(q, on): what it says (HTML, ours),
  //   cls, count }. Says the box it has made.
  function set(o) {
    const { el, esc } = TE.ui,
      got = o.list.filter(o.on),
      box = el('section', 'set ' + (o.cls || ''), `<h3>${esc(o.title)} <small>${got.length} of ${o.list.length}</small></h3>${o.intro ? `<p class="soft">${o.intro}</p>` : ''}`),
      grid = el('div', 'stickers'),
      say = el('p', 'plaque');
    say.setAttribute('aria-live', 'polite');
    const first = o.list.find(q => o.id + o.key(q) === chosen[o.id]) || got[0];
    const pick = (q, n) => {
      chosen[o.id] = o.id + o.key(q);
      for (const m of box.querySelectorAll('.stickers button')) m.setAttribute('aria-pressed', m === n);
      say.innerHTML = o.tell(q, o.on(q));
      say.classList.toggle('not', !o.on(q));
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
        reach(n, say);
      };
      if (o.before) grid.append(...o.before(q));
      grid.append(n);
      if (q === first) now = n;
    }
    box.append(grid, say);
    if (first) pick(first, now);
    else say.innerHTML = o.none || 'None of these yet.';
    say.classList.toggle('not', !first);
    arrows(grid);
    return box;
  }
  // On a phone what it says is often just out of sight. It comes up, and whoever you have pressed stays where you can see them.
  function reach(n, say) {
    const P = n.closest('.panel'),
      a = P.getBoundingClientRect(),
      by = Math.min(say.getBoundingClientRect().bottom + 12 - a.bottom, n.getBoundingClientRect().top - 8 - a.top);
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
  const b = t => `<b>${TE.ui.esc(t)}</b>`,
    // Which of them can have it at all, if nobody has given it to them.
    from = t => (t ? `It takes one that is at least ${low(X.TIERS[t].name)}, or somebody in the family who had it.` : 'Any of them might have it.');

  /* ---------- the rares ---------- */
  function rares(L) {
    const { el, esc } = TE.ui,
      A = seen(),
      [n, of] = sofar(),
      nobody = !Object.keys(A).length;
    L.append(
      el(
        'div',
        'sofar',
        nobody
          ? '<p class="soft">There is somebody in every box. Whatever they have that others do not is written down here, and stays here when they go.</p>'
          : `<p>${n === of ? `You have seen all ${of} things there are to see.` : `You have seen <b>${n}</b> of the ${of} things there are to see.`}</p><span><i style="width:${((n / of) * 100).toFixed(1)}%"></i></span>`
      )
    );
    L.append(
      set({
        id: 'k',
        title: 'Kinds',
        list: KINDS,
        key: q => q,
        on: q => has('k.' + q),
        name: q => X.TOAD[q].name,
        draw: (cv, q, on) => {
          TE.ui.paint(cv, W, H, () => {});
          later(cv, () =>
            TE.ui.paint(cv, W, H, c => {
              portrait(c, q);
              if (!on) return shape(c);
              const t = A['k.' + q] - 1;
              for (let i = 0; i <= t; i++) {
                oval(c, W / 2 + (i - t / 2) * 8, H - 5.5, 3, 3);
                c.fillStyle = X.TIERS[t].col;
                c.fill();
                c.lineWidth = 1.4;
                c.strokeStyle = INK;
                c.stroke();
              }
            })
          );
        },
        tell: (q, on) =>
          on
            ? `${b(X.TOAD[q].name + '.')} The best there has been was ${low(X.TIERS[A['k.' + q] - 1].name)}.`
            : S().met[q]
              ? `${b(X.TOAD[q].name + '.')} There has not been a rare one yet.`
              : `${b('Somebody you have not met.')} Boxes only have kinds in them that you know.`,
        none: 'Nobody yet.'
      }),
      set({
        id: 't',
        title: 'How rare',
        cls: 'six',
        list: X.TIERS,
        key: q => q.id,
        on: q => has('t.' + X.TIERS.indexOf(q)),
        name: q => q.name,
        draw: (cv, q) => {
          const t = X.TIERS.indexOf(q);
          TE.ui.paint(cv, SMALL, SMALL, c => lily(c, t, A['t.' + t] || 0));
        },
        tell: (q, on) =>
          `${b(q.name + '.')} ${on ? `You have had ${A['t.' + X.TIERS.indexOf(q)]}. In charge, it makes its kind catch ${Math.round((q.lead - 1) * 100)}% more.` : q.weight ? 'Not yet. The more flies you pour into a box, the better the odds.' : 'Not yet. These are never in a box. They only ever come out of an egg.'}`,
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
          blood(cv, q.id, SMALL);
          if (!on) {
            delete cv.dataset.drop;
            shape(cv.getContext('2d'));
          }
        },
        tell: (q, on) => (on ? `${b(q.name + '.')} ${esc(q.does)} <span class="real">${esc(X.FACTS[q.id])}</span>` : `${b('Not yet.')} Everybody has one of these. Whoever comes out of an egg has two.`),
        none: 'None yet.'
      })
    );
    for (const [k, title] of SETS)
      L.append(
        set({
          id: k,
          title,
          list: GENES[k],
          key: q => q.row[0],
          on: q => has(q.key),
          name: q => cap(q.row[2]),
          draw: (cv, q, on) => {
            if (!(q.key in A)) return blank(cv, W, H);
            TE.ui.paint(cv, W, H, () => {});
            if (!on) cv.parentNode.className = 'bit';
            later(cv, () => TE.ui.paint(cv, W, H, c => portrait(c, like(q.key, A[q.key] || 'common', on), k === 'e')));
          },
          tell: (q, on) =>
            on
              ? `${b(cap(q.row[2]) + '.')} ${esc(X.FACTS[q.key])}`
              : q.key in A
                ? `${b(cap(q.row[3]) + '.')} There has been a little of it. Two that have a little can have young with all of it.`
                : `${b('Not yet.')} ${from(q.row[1])}`
        })
      );
    if (TE.rarepage.ink) TE.rarepage.ink(L);
  }

  /* ---------- the giga frogs ---------- */
  const mins = s => (s % 60 ? TE.span(s) : `${s / 60} minutes`);
  function giants(L) {
    const { el, esc } = TE.ui,
      life = S().life.giga || {},
      n = Object.keys(life).length;
    L.append(
      set({
        id: 'g',
        title: 'Giga frogs',
        intro: 'Five hundred of a kind can become one, and each of those can do something. A hundred of them do a little of it now and then, without being asked.',
        list: X.ABILITIES,
        key: q => q.id,
        on: q => !!life[q.id],
        name: q => `${X.TOAD[q.id].name}: ${q.name}`,
        draw: (cv, q, on) => {
          TE.ui.paint(cv, W, H, () => {});
          later(cv, () =>
            TE.ui.paint(cv, W, H, c => {
              portrait(c, q.id);
              on ? badge(c, q.id) : shape(c);
            })
          );
        },
        tell: (q, on) =>
          on
            ? `${b(q.name + '.')} ${esc(q.does)} ${esc(X.WHEN[q.best])} <span class="real">${esc(q.aside)}</span>`
            : S().met[q.id]
              ? `${b('Not yet.')} It takes five hundred ${esc(low(X.TOAD[q.id].many))}.`
              : `${b('Not yet.')} You have not met them.`,
        none: 'None yet.'
      })
    );
    const el6 = (id, cls) => {
      const m = el('span', cls, '<canvas></canvas>');
      blood(m.firstChild, id, 27);
      m.title = X.ELEMENT[id].name;
      return m;
    };
    L.append(
      set({
        id: 'y',
        title: 'Out of eggs',
        cls: 'thirtysix',
        intro: 'Whoever comes out of an egg has something from both sides in its blood. The first of the two (down the side) says what happens, and the second (along the top) says how.',
        list: PAIRS,
        key: q => q,
        on: q => has(q),
        name: q => X.BLENDS[q.split('+')[0]][q.split('+')[1]],
        head: () => [el('span', 'corner'), ...BLOOD.map(id => el6(id, 'top'))],
        before: q => (q.endsWith('+' + BLOOD[0]) ? [el6(q.split('+')[0], 'side')] : []),
        draw: (cv, q, on) => (on ? both : blank)(cv, on ? q : 42, 42),
        tell: (q, on) => {
          const [p, m] = q.split('+');
          return on
            ? `${b(X.BLENDS[p][m] + '.')} ${esc(X.VERBS[p].does)} ${esc(X.MODS[m].does)} <span class="real">${esc(X.ASIDES[p][m])}</span>`
            : `${b('Not yet.')} It takes ${p === m ? `two parents who both have ${low(X.ELEMENT[p].name)} in their blood.` : `a parent with ${low(X.ELEMENT[p].name)} in its blood, and one with ${low(X.ELEMENT[m].name)}. Which of the two comes first is up to the egg.`}`;
        },
        none: 'None yet. It takes two rares, and an egg.'
      })
    );
    if (TE.rarepage.ink) TE.rarepage.ink(L);
    return n;
  }

  TE.album = { rares, giants, any, huge, key, sofar, full, blends, worth };
})(typeof window !== 'undefined' ? window : globalThis);
