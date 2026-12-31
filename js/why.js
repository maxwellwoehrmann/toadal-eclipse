/* Who catches what, and why it is so much: the page in the Guide for those who like to know.
   Nothing is worked out here a second time. core.js writes down every factor in the same breath as it multiplies it in (ledger), and this only puts them in order.
   Whatever does not add up is said (rest), and tools/check.js makes sure that it is never said. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    X = TE.data,
    fmt = TE.fmt;
  const times = v => '×' + (v < 0.1 ? +v.toFixed(3) : v < 100 ? +v.toFixed(2) : fmt(v)),
    has = k => Math.abs(k - 1) > 1e-9,
    an = t => (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t.toLowerCase(),
    many = id => X.TOAD[id].many.replace(/^(?!Surinam)./, c => c.toLowerCase());

  /* ---------- the sums, without a screen ---------- */
  // Who it was, in words: [what it says, and what is under it]
  const OF = {
    up: 1,
    gene: 'Genes',
    mark: 'Landmarks, for good',
    hat: 'Hats',
    meal: 'What is in your stomach',
    rare: 'What your rares have in their blood'
  };
  const lone = (q, D) => {
    const w = q.who;
    return q.what === 'body'
      ? [w.id === 'you' ? 'Being yourself' : `Being ${an(w.name)}`]
      : q.what === 'pond'
        ? [w.name]
        : q.what === 'king' || q.what === 'queen'
          ? [`${q.what === 'king' ? 'King' : 'Queen'} ${w.title}`]
          : q.what === 'couple'
            ? ['The king and the queen', 'Two of a kind.']
            : q.what === 'night'
              ? ['It is night']
              : q.what === 'royalnight'
                ? ['And there is somebody who likes the night']
                : q.what === 'day'
                  ? ['It is day']
                  : q.what === 'rain'
                    ? ['It is raining']
                    : q.what === 'still'
                      ? ['You have left everything alone']
                      : q.what === 'lead'
                        ? [`${w.m} is in charge`]
                        : q.what === 'act'
                          ? ['Whoever is up there']
                          : [w && w.name ? w.name : 'Something you have eaten', 'For a moment.'];
  };
  const named = q => `${q.who.name || q.who.the || q.who.m}\u00a0${q.op === 'x' ? times(q.v) : '+' + +q.v.toFixed(3)}`;
  // All the factors of one kind, put together by where they come from. The product of k is the product of what is in the ledger.
  const UP = { all: 'Who else is here', pond: 'What you have bought', hand: 'What you have learnt' };
  function groups(L, key) {
    const out = [],
      at = {};
    for (const q of L) {
      if (q.k !== key || q.op !== 'x' || !has(q.v)) continue;
      if (OF[q.what]) {
        if (!at[q.what]) out.push((at[q.what] = { say: q.what === 'up' ? UP[key] || 'What they have learnt' : OF[q.what], list: [], k: 1 }));
        at[q.what].k *= q.v;
        at[q.what].list.push(named(q));
      } else {
        const [say, note] = lone(q);
        out.push({ say, note, k: q.v });
      }
    }
    for (const o of out) if (o.list) o.note = o.list.join(' · ');
    return out;
  }
  // What a kind can do that nobody else can, with the number that it has just now
  const rule = (id, g, n) => {
    const { state: S, derived: D } = g;
    return id === 'peeper'
      ? ['Company', `${fmt(Math.max(0, n - 1))} other peepers, all of them talking.`]
      : id === 'redeye'
        ? ['It is night', 'Its eyes are for that.']
        : id === 'bullfrog'
          ? ['A varied diet', `${fmt(g.kinds())} kinds of odd fly in the field guide.`]
          : id === 'dart'
            ? ['You are what you eat', `${fmt(S.run.odd)} odd flies in this life.`]
            : id === 'spadefoot'
              ? D.thunder
                ? ['Awake', 'It heard thunder.']
                : ['Asleep in the mud', 'It is waiting for thunder.']
              : id === 'glass'
                ? ['Left alone', `For ${TE.span(S.quiet)}.`]
                : id === 'flying'
                  ? ['Something to glide down', `${fmt(S.run.marks)} landmarks passed in this life.`]
                  : ['The hour', D.night ? 'It comes up at night.' : 'It is underground.'];
  };
  // One kind of toad, from one of them as it came to all of them. Each step has k, by which it multiplies, or plus, which it adds; v is what there is afterwards.
  function kind(g, L, id) {
    const { state: S, derived: D } = g,
      d = D.toad[id],
      T = X.TOAD[id],
      out = [{ say: `One ${T.name.toLowerCase().replace('surinam', 'Surinam')}`, note: 'A second, the day it moved in.', v: T.rate }],
      own = g.steps(d.own),
      step = o => {
        const was = out[out.length - 1].v;
        if (o.plus ? o.plus > 0 : has(o.k)) out.push({ ...o, v: o.plus ? was + o.plus : was * o.k });
      };
    groups(L, 'toad.' + id).forEach(step);
    const own1 = S.cheer.left > 0 && S.cheer.id === id ? D.add('cheer') || 1 : 1,
      crowd = Math.round(d.n + g.giant(id).m) || 1;
    const [say, note] = rule(id, g, crowd);
    step({ say, note, k: d.rule / own1 });
    step({ say: 'You have cheered it on', note: 'For a moment.', k: own1 });
    step({ say: `Doubled ${own === 1 ? 'once' : own === 2 ? 'twice' : own + ' times'}`, note: `${fmt(d.own)} bought. The next time is at ${fmt(d.next)}.`, k: Math.pow(2, own) });
    if (id !== 'goliath') step({ say: 'Moved rocks', note: 'By the goliath frogs.', k: D.goliath });
    step({ say: 'All toads', to: 'pond', k: D.x('pond') });
    step({ say: 'All flies', to: 'all', k: D.all });
    const one = out[out.length - 1].v;
    if (d.n) {
      const self = d.n - d.own;
      out.push({ sub: true, say: 'So one of them catches', v: one });
      step({ say: `There are ${fmt(d.n)}`, note: self > 0 ? `${fmt(d.own)} bought. ${self === 1 ? 'One' : fmt(self)} came by ${self === 1 ? 'itself' : 'themselves'}.` : '', k: d.n });
      if (d.n === 1) out[out.length - 1].v = one;
    } else out.push({ sub: true, say: 'There is only the giant left', v: 0 });
    step({ say: 'Its giga frog', note: 'And everybody who is in it.', plus: d.giga });
    const ice = id === 'wood' ? 2 * D.x('thaw.power') : D.x('all.ice') > 1 ? 2 : 1;
    step({ say: 'Out of the ice', note: 'It keeps, and it gets better.', k: ice });
    return { steps: out, sum: d.total * ice, one: d.each };
  }
  function pond(g, L) {
    const { derived: D } = g;
    return { steps: run(groups(L, 'pond')), sum: D.x('pond') };
  }
  const run = list => {
    let v = 1;
    return list.filter(o => has(o.k)).map(o => ({ ...o, v: (v *= o.k) }));
  };
  function all(g, L) {
    const { state: S, derived: D } = g,
      pc = v => +(v * 100).toFixed(1) + '%';
    return {
      steps: run([
        { say: 'Landmarks passed', note: `${fmt(S.run.marks)} in this life, ${pc(X.MARK_BONUS - 1)} each time.`, k: D.markBonus },
        { say: 'Spawn', note: `${fmt(S.laid)} laid, ${pc(X.SPAWN_EACH + D.add('spawn.each'))} each.`, k: D.spawnBonus },
        { say: 'Stretches', note: `${fmt(D.stretches)} of them, ${pc(X.STRETCH.bonus + D.add('stretch.power'))} each time.`, k: D.stretchBonus },
        { say: 'Axolotls', note: `${fmt(S.axo)} of them, ${pc(X.AXOLOTL.bonus * D.x('axolotl.power'))} each time.`, k: D.axoBonus },
        { say: 'Golden toads', gold: true, note: S.gild.lv ? 'And the giga golden frog.' : `${fmt(S.golden)} of them, ${pc(D.goldEach)} each.`, k: D.goldenBonus },
        { say: 'Warts', note: `${fmt(D.warts)} of them, 1% each.`, k: D.wartBonus },
        { say: 'Moons you put back', note: `${fmt(S.moons)} of them, 50% each time.`, k: Math.pow(1.5, S.moons) },
        { say: 'An educated palate', note: `${fmt(D.eaten)} large things eaten.`, k: D.moonBonus / Math.pow(1.5, S.moons) },
        ...groups(L, 'all'),
        { say: 'Touching it', note: 'For as long as you are.', k: D.touching ? 3 : 1 }
      ]),
      sum: D.all
    };
  }
  // One catch of your own
  function you(g, L) {
    const { derived: D } = g,
      click = (1 + D.add('click')) * D.x('click'),
      own = click * D.all,
      cut = D.perSecAll * D.share,
      out = [
        { say: 'One fly', note: 'There it was.', v: 1 },
        ...(has(click) ? [{ say: 'A better mouth', note: L.filter(q => q.k === 'click').map(named).join(' · '), k: click, v: click }] : []),
        { say: 'All flies', to: 'all', k: D.all, v: own }
      ];
    if (cut > 0) out.push({ say: 'Your share', note: `${+(D.share * 100).toFixed(1)}% of what the toads make in a second.`, plus: cut, v: own + cut });
    let v = own + cut;
    for (const o of groups(L, 'hand')) out.push({ ...o, v: (v *= o.k) });
    return { steps: out, sum: D.click };
  }
  const VIEW = { pond, all, you };
  const why = (g, id, L = g.ledger()) => {
    const w = VIEW[id] ? VIEW[id](g, L) : kind(g, L, id),
      last = w.steps.length ? w.steps[w.steps.length - 1].v : 1;
    w.rest = w.sum ? last / w.sum - 1 : 0; // what does not add up. It has to be nothing
    return w;
  };
  // Everybody, the best first. What they make together is the number under the count.
  function list(g) {
    const { derived: D } = g,
      ice = id => (id === 'wood' ? 2 * D.x('thaw.power') : D.x('all.ice') > 1 ? 2 : 1),
      out = X.TOADS.filter(q => D.toad[q.id].n || D.toad[q.id].giga).map(q => ({ id: q.id, name: q.many, n: D.toad[q.id].n, v: D.toad[q.id].total * ice(q.id), big: D.toad[q.id].giga * ice(q.id) }));
    if (D.reflexRate > 0) out.push({ id: 'you', name: 'Your tongue, by itself', v: D.reflexRate, big: 0 });
    return out.sort((a, b) => b.v - a.v);
  }
  TE.why = { why, list, groups, times };
  if (!root.document) return;

  /* ---------- the page ---------- */
  let order = [], // whoever was the best when you came in. Nobody changes places while you are reading
    open = null;
  const U = () => TE.ui,
    el = (...a) => U().el(...a),
    esc = t => U().esc(t);
  const share = k => (k >= 0.0995 ? Math.round(k * 100) + '%' : k >= 0.0005 ? (k * 100).toFixed(1) + '%' : k > 0 ? 'trace' : '');
  function row(id) {
    const n = el('button', 'eats', '<canvas></canvas><span class="t"><b></b> <small></small></span><small class="v"></small><b class="r"></b><span class="pips"><i></i></span><small class="no"></small>');
    n.type = 'button';
    n.dataset.id = id;
    U().face(n.firstChild, id === 'you' ? TE.variants.me() || TE.game.state.body : id, 48, 42);
    n.onclick = () => show(id);
    return n;
  }
  function page(L) {
    order = list(TE.game).map(q => q.id);
    const n = el('div', 'tally', '<h2></h2><p class="soft"></p><div class="everybody"></div><h3>And then, for everybody</h3><div class="shared"></div>');
    n.children[2].append(...order.map(row));
    for (const [id, say] of [['pond', 'All toads'], ['all', 'All flies'], ['you', 'One catch of yours']]) {
      const b = el('button', 'sum', `<span>${say}</span><b></b><i></i>`);
      b.type = 'button';
      b.dataset.id = id;
      b.onclick = () => show(id);
      n.children[4].append(b);
    }
    L.append(n);
    live();
  }
  function live() {
    const n = document.querySelector('.tally'),
      g = TE.game,
      D = g.derived,
      { set } = U();
    if (!n) return;
    const now = list(g);
    if (now.some(q => !order.includes(q.id))) return page((n.parentNode.replaceChildren(), document.querySelector('#leaf')));
    set(n.firstChild, `${fmt(D.income)} a second`);
    set(n.children[1], 'All of it accounted for. Press anybody to see how.');
    for (const b of n.querySelectorAll('.eats')) {
      const q = now.find(q => q.id === b.dataset.id) || { v: 0, n: 0, big: 0 },
        k = D.income > 0 ? q.v / D.income : 0;
      set(b.querySelector('.t b'), q.name || '');
      set(b.querySelector('.t small'), q.n ? fmt(q.n) : '');
      set(b.querySelector('.r'), share(k));
      set(b.querySelector('.v'), q.v > 0 ? fmt(q.v) : '');
      set(b.querySelector('.no'), q.id === 'surinam' ? 'No tongue. She sends her children.' : q.v > 0 ? '' : 'Underground until it is dark.');
      const bar = b.querySelector('.pips');
      bar.hidden = !(q.v > 0);
      bar.firstChild.style.setProperty('--w', (k * 100).toFixed(1) + '%');
      bar.firstChild.style.setProperty('--g', q.v > 0 ? ((1 - q.big / q.v) * 100).toFixed(1) + '%' : '100%');
    }
    const [p, a, y] = n.querySelectorAll('.sum > b');
    set(p, times(D.x('pond')));
    set(a, times(D.all));
    set(y, fmt(D.click));
    if (open) fill(open.id);
  }
  const TITLE = { pond: 'All toads', all: 'All flies', you: 'One catch of yours' };
  function show(id, from) {
    if (!open || !open.d.open) {
      const d = U().dialog('<div class="why"></div>', 'whys');
      const it = (open = { d });
      d.addEventListener('close', () => open === it && (open = null));
    }
    open.from = from || '';
    open.id = id;
    open.h = '';
    fill(id);
    open.d.scrollTop = 0;
  }
  function fill(id) {
    const g = TE.game,
      D = g.derived,
      w = why(g, id),
      toad = !TITLE[id],
      share1 = D.income > 0 ? w.sum / D.income : 0,
      box = open.d.querySelector('.why'),
      num = v => (toad || id === 'you' ? fmt(v) : times(v));
    const head = toad
      ? `<div class="top"><canvas></canvas><div><h2>${esc(X.TOAD[id].many)}</h2><p>${w.sum > 0 ? `${fmt(w.sum)} a second. That is ${share(share1)} of everything.` : 'Nothing, just now.'}</p></div></div>`
      : `<div class="top">${id === 'you' ? '<canvas></canvas>' : ''}<div><h2>${TITLE[id]}</h2><p>${
          id === 'you'
            ? `Worth ${fmt(w.sum)} flies.`
            : id === 'pond'
              ? 'What every toad here has on its side. Your own tongue does not.'
              : 'What counts for every fly, whoever catches it.'
        }</p></div></div>`;
    const line = o =>
      o.sub
        ? `<div class="step sub"><span>${esc(o.say)}</span><b></b><em>${num(o.v)}</em></div>`
        : `<${o.to ? `button type="button" data-to="${o.to}"` : 'div'} class="step${o.gold ? ' gilt' : ''}"><span>${o.to ? `<u>${esc(o.say)}</u>` : esc(o.say)}</span><b>${o.k ? times(o.k) : o.plus ? '+' + fmt(o.plus) : ''}</b><em>${num(o.v)}</em>${o.note ? `<small>${esc(o.note)}</small>` : ''}</${o.to ? 'button' : 'div'}>`;
    const after =
      id === 'you'
        ? `<h3>And if you are any good</h3><div class="steps two">${[
            ['It was sitting still', times(D.settled)],
            [`In a run, up to`, times(1 + D.streakCap * D.streakStep)],
            ...(D.crit ? [[`Now and then, ${Math.round(D.crit * 100)} in a hundred`, '×5']] : [])
          ]
            .map(r => `<div class="step"><span>${r[0]}</span><b>${r[1]}</b></div>`)
            .join('')}</div>${D.reflexRate > 0 ? `<p class="soft">Your tongue also catches ${+D.reflex.toFixed(2)} a second by itself, whether you are any good or not: ${fmt(D.reflexRate)} a second.</p>` : ''}`
        : '';
    const h = `${head}<div class="steps">${w.steps.map(line).join('')}${Math.abs(w.rest) > 1e-6 ? `<div class="step"><span>Something that this page has not been told about</span><b>${times(1 / (1 + w.rest))}</b><em>${num(w.sum)}</em></div>` : ''}<div class="step total"><span>${
      toad ? 'All of them, a second' : id === 'you' ? 'One catch' : 'Together'
    }</span><b></b><em>${num(w.sum)}</em></div></div>${after}${open.from ? `<p class="ask"><button type="button" class="quiet" data-to="${open.from}">Back to ${TITLE[open.from] ? TITLE[open.from].toLowerCase() : 'the ' + many(open.from)}</button></p>` : ''}`;
    if (open.h === h) return;
    open.h = h;
    box.innerHTML = h;
    const cv = box.querySelector('.top canvas');
    if (cv) U().face(cv, id === 'you' ? TE.variants.me() || TE.game.state.body : id, 96, 84);
    box.querySelectorAll('[data-to]').forEach(b => (b.onclick = () => show(b.dataset.to, b.classList.contains('quiet') ? '' : id)));
  }
  Object.assign(TE.why, { page, live, show });
})(typeof window !== 'undefined' ? window : globalThis);
