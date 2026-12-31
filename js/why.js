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
    cap = t => t[0].toUpperCase() + t.slice(1),
    an = t => (/^[aeiou]/i.test(t) ? 'an ' : 'a ') + t.toLowerCase(),
    many = id => X.TOAD[id].many.replace(/^(?!Surinam)./, c => c.toLowerCase()),
    pc = v => +(v * 100).toFixed(1) + '%',
    often = n => (n === 1 ? 'once' : n === 2 ? 'twice' : fmt(n) + ' times');

  /* ---------- the sums, without a screen ---------- */
  // Where it comes from, if there can be several of them: they share a line, and their names are under it.
  const OF = {
      up: 'What they have learnt',
      gene: 'Genes',
      mark: 'Landmarks, for good',
      hat: 'Hats',
      star: 'Stars',
      meal: 'What is in your stomach',
      rare: 'What your rares have in their blood'
    },
    UP = { all: 'Who else is here', pond: 'What you have bought', hand: 'What you have learnt', 'birth.rate': 'What she has learnt' };
  // And if there is only one of them. Whatever nobody has thought of here goes by its own name.
  const name = q => (q.who && (q.who.name || q.who.title || q.who.m || (q.who.the && cap(q.who.the)) || q.who.id)) || cap(q.what || 'Something');
  const LONE = {
    body: q => [q.who.id === 'you' ? 'Being yourself' : `Being ${an(q.who.name)}`],
    king: q => ['King ' + q.who.title],
    queen: q => ['Queen ' + q.who.title],
    couple: () => ['The king and the queen', '', 'Two of a kind.'],
    night: (q, g) => ['It is night', '', g.dark() ? 'There is no Sun any longer.' : ''],
    royalnight: () => ['And somebody on the throne likes the night'],
    day: () => ['It is day'],
    rain: (q, g) => [g.state.pond === 'frozen' ? 'It is snowing' : 'It is raining'],
    still: () => ['You have left everything alone'],
    lead: q => [`${q.who.m} is in charge`],
    act: (q, g) => {
      const m = g.meal(),
        the = m ? cap(m.the) : 'Whoever is up there';
      return [q.who.id === 'lamp' ? `${the} is a lamp` : q.who.id === 'off' ? `${the} has the light off` : the, '', 'For a moment.'];
    },
    buff: q => [q.who.name.replace(/:.*/, ''), '', 'For a moment.'],
    before: q => [q.who.name, '', 'Until the next life.'] // a pond that had begun when toads still caught more (data.js, X.BEFORE)
  };
  // Their names, and what each of them does. One that comes twice is said once.
  function names(list, say = v => '+' + +v.toFixed(3)) {
    const at = {};
    for (const q of list) {
      const n = name(q) + (q.op === 'x' ? '' : ' '),
        o = at[n] || (at[n] = { n: name(q), op: q.op, v: q.op === 'x' ? 1 : 0 });
      q.op === 'x' ? (o.v *= q.v) : (o.v += q.v);
    }
    return Object.values(at)
      .map(o => `${o.n}\u00a0${o.op === 'x' ? times(o.v) : say(o.v)}`)
      .join(' · ');
  }
  // Whoever had a hand in this one number (data.js, fx)
  const by = (L, key, say) =>
    names(
      L.filter(q => q.k === key && (q.op === 'x' ? has(q.v) : q.v)),
      say
    );
  const also = (...a) => a.filter(Boolean).join(' ');
  // All the factors of one kind, put together by where they come from. The product of k is the product of what is in the ledger.
  function groups(L, key, g) {
    const out = [],
      at = {};
    for (const q of L) {
      if (q.k !== key || q.op !== 'x' || !has(q.v)) continue;
      if (OF[q.what]) {
        if (!at[q.what]) out.push((at[q.what] = { say: (q.what === 'up' && UP[key]) || OF[q.what], list: [], k: 1 }));
        at[q.what].k *= q.v;
        at[q.what].list.push(q);
      } else {
        const [say, note, aside] = LONE[q.what] ? LONE[q.what](q, g) : [name(q)];
        out.push({ say, note, aside, k: q.v });
      }
    }
    for (const o of out) if (o.list) o.who = names(o.list);
    return out;
  }
  // What a kind can do that nobody else can: what it is, the number that it goes by just now, a remark, and who has made it better at that
  const rule = (id, g, n, L) => {
    const { state: S, derived: D } = g;
    return id === 'peeper'
      ? ['Company', `${fmt(Math.max(0, n - 1))} other peepers, all of them talking.`, '', by(L, 'chorus.power')]
      : id === 'redeye'
        ? ['It is night', '', 'Its eyes are for that.', by(L, 'redeye.night')]
        : id === 'bullfrog'
          ? ['A varied diet', `${fmt(g.kinds())} kinds of odd fly in the field guide.`, '', by(L, 'bull.power')]
          : id === 'dart'
            ? ['You are what you eat', `${fmt(S.run.odd)} odd flies in this life.`, '', by(L, 'toxic.power')]
            : id === 'spadefoot'
              ? D.thunder
                ? ['Awake', '', 'It heard thunder.', by(L, 'spade.rain')]
                : ['Asleep in the mud', '', 'It is waiting for thunder.']
              : id === 'glass'
                ? ['Left alone', `For ${TE.span(S.quiet)}.`, '', by(L, 'glass.power')]
                : id === 'flying'
                  ? ['Something to glide down', `${fmt(S.run.marks)} landmarks passed in this life.`, '', by(L, 'glide.power')]
                  : D.night || !D.toad[id].rule
                    ? ['The hour', '', D.night ? 'It comes up at night.' : 'It is underground.']
                    : ['Nobody is looking', '', 'It has come up to see whether you are still there.'];
  };
  // Where they have all come from
  function crowd(g, id) {
    const { state: S, derived: D } = g,
      own = D.toad[id].own,
      young = id === 'common' ? Math.min(S.young || 0, S.free.common || 0) : 0, // out of a Surinam toad's back
      copies = id === 'clawed' ? 0 : D.clones,
      free = (S.free[id] || 0) - young;
    return young || copies || free
      ? [
          own && `${fmt(own)} bought`,
          young && `${fmt(young)} out of the Surinam toads`,
          copies && `${fmt(copies)} ${copies === 1 ? 'copy' : 'copies'} by the clawed frogs`,
          free > 0 && `${fmt(free)} who came by ${free === 1 ? 'itself' : 'themselves'}`
        ]
          .filter(Boolean)
          .join(', ') + '.'
      : '';
  }
  // A chain of steps. Each has k, by which it multiplies, or plus, which it adds; v is what there is afterwards. Under what it says there may be a note, a
  // remark (aside), and the names of everybody who had a hand in it (who).
  function chain(first) {
    const out = [first],
      last = () => out[out.length - 1].v,
      step = o => {
        if (o.plus !== undefined ? o.plus > 0 : has(o.k)) out.push({ ...o, v: o.plus !== undefined ? last() + o.plus : last() * o.k });
      };
    return { out, last, step };
  }
  const run = list => {
    const { out, step } = chain({ v: 1 });
    list.forEach(step);
    return out.slice(1);
  };
  // One kind of toad, from one of them as it came to all of them
  function kind(g, L, id) {
    const { state: S, derived: D } = g,
      d = D.toad[id],
      T = X.TOAD[id],
      own = g.steps(d.own),
      { out, last, step } = chain({ say: `One ${T.name.toLowerCase()}`, note: 'A second, the day it moved in.', v: T.rate });
    groups(L, 'toad.' + id, g).forEach(step);
    const cheer = S.cheer.left > 0 && S.cheer.id === id ? D.add('cheer') || 1 : 1,
      [say, note, aside, who] = rule(id, g, Math.round(d.n + g.giant(id).m) || 1, L);
    step({ say, note, aside, who, k: d.rule / cheer });
    step({ say: 'You have cheered it on', aside: 'For a moment.', k: cheer });
    step({ say: 'Doubled ' + often(own), note: `${fmt(d.own)} bought. The next time is at ${fmt(d.next)}.`, k: Math.pow(2, own) });
    if (id !== 'goliath') step({ say: 'Moved rocks', note: 'By the goliath frogs.', who: by(L, 'goliath.power'), k: D.goliath });
    step({ say: 'All toads', to: 'pond', k: D.x('pond') });
    step({ say: 'All flies', to: 'all', k: D.all });
    if (d.n) {
      const one = last();
      out.push({ sub: true, say: 'So one of them catches', v: one });
      out.push({ say: `There ${d.n === 1 ? 'is' : 'are'} ${fmt(d.n)}`, note: crowd(g, id), k: d.n, v: one * d.n });
    } else out.push({ sub: true, say: 'There is only the giant left', v: 0 });
    step({
      say: 'Its giga frog',
      note: d.n || !D.clones || id === 'clawed' ? '' : `And ${fmt(D.clones)} copies by the clawed frogs.`,
      who: by(L, 'giga.power'),
      aside: 'And everybody who is in it.',
      gold: true,
      plus: d.giga
    });
    step({ say: 'Out of the ice', aside: 'It keeps, and it gets better.', who: id === 'wood' ? by(L, 'thaw.power') : '', k: d.ice });
    return { steps: out, sum: d.total * d.ice, one: d.each };
  }
  // She catches nothing herself. So: how many young climb out of her in a minute, and what becomes of them.
  function brood(g, L) {
    const { state: S, derived: D } = g,
      d = D.toad.surinam,
      big = g.giant('surinam'),
      c = D.toad.common,
      own = g.steps(d.own),
      crowds = k => Math.pow(X.BROOD, k),
      { out, last, step } = chain({ say: 'One Surinam toad', note: 'Young a minute, the day she moved in.', v: 1 });
    groups(L, 'birth.rate', g).forEach(step);
    const each = last();
    step({
      say: 'Crowded ' + often(own),
      note: `${fmt(d.own)} bought, and half as many young again each time. The next time is at ${fmt(d.next)}.`,
      k: crowds(own)
    });
    if (d.n) {
      const one = last();
      out.push({ sub: true, say: 'So one of them has', v: one });
      out.push({ say: `There ${d.n === 1 ? 'is' : 'are'} ${fmt(d.n)}`, note: crowd(g, 'surinam'), k: d.n, v: one * d.n });
      if (!d.own) out.push({ say: 'But none that you have bought', aside: 'The others are only here for the water.', k: 0, v: 0 });
    } else out.push({ sub: true, say: 'There is only the giant left', v: 0 });
    step({
      say: 'Her giga frog',
      note: d.own || !D.clones ? '' : `And ${fmt(D.clones)} copies by the clawed frogs.`,
      who: by(L, 'giga.power'),
      aside: 'And everybody who is on it.',
      gold: true,
      plus: big.n ? each * crowds(big.k) * (big.n * D.x('giga.power') + (d.own ? 0 : D.clones)) : 0
    });
    const young = Math.min(S.young || 0, S.free.common || 0);
    return { steps: out, sum: D.births * 60, young: { n: young, v: young * c.each * c.ice } };
  }
  function all(g, L) {
    const { state: S, derived: D } = g,
      again = Math.pow(1.5, S.moons);
    return {
      steps: run([
        { say: 'Landmarks passed', note: `${fmt(S.run.marks)} in this life, ${pc(X.MARK_BONUS - 1)} each time.`, k: D.markBonus },
        {
          say: 'Spawn',
          note: `${fmt(S.laid)} laid, ${pc(X.SPAWN_EACH + D.add('spawn.each'))} each.`,
          who: by(L, 'spawn.each', v => '+' + pc(v)),
          k: D.spawnBonus
        },
        {
          say: 'Stretches',
          note: `${fmt(D.stretches)} of them, ${pc(X.STRETCH.bonus + D.add('stretch.power'))} each time.`,
          who: by(L, 'stretch.power', v => '+' + pc(v)),
          k: D.stretchBonus
        },
        {
          say: 'Axolotls',
          note: `${fmt(S.axo)} of them, ${pc(X.AXOLOTL.bonus * D.x('axolotl.power'))} each time.`,
          who: by(L, 'axolotl.power'),
          k: D.axoBonus
        },
        {
          say: S.golden || !S.gild.lv ? 'Golden toads' : 'The giga golden frog',
          gold: true,
          note: also(
            S.golden ? `${fmt(S.golden)} of them, ${pc(D.goldEach)} each.` : '',
            S.gild.lv ? `${S.golden ? 'The giga golden frog adds' : 'It adds'} ${fmt(Math.round(X.GOLD.worth * S.gild.m * D.goldEach * 100))}%.` : ''
          ),
          who: by(L, 'gold.each', v => '+' + pc(v)),
          k: D.goldenBonus
        },
        { say: 'Warts', note: `${fmt(D.warts)} of them, 1% each.`, k: D.wartBonus },
        { say: 'Moons you put back', note: `${fmt(S.moons)} of them, 50% each time.`, k: again },
        {
          say: 'Large things eaten',
          note: `${fmt(D.eaten)} of them${S.galaxy ? `, in ${S.galaxy === 1 ? 'two' : fmt(S.galaxy + 1)} galaxies` : ''}, ${pc(D.add('meal.all'))} each time.`,
          who: by(L, 'meal.all', v => '+' + pc(v)),
          k: D.moonBonus / again
        },
        ...groups(L, 'all', g),
        { say: `Touching ${(g.meal() || X.MEALS[0]).the}`, aside: 'For as long as you are.', k: D.touching ? 3 : 1 }
      ]),
      sum: D.all
    };
  }
  // One catch of your own
  function you(g, L) {
    const { derived: D } = g,
      { out, step } = chain({ say: 'One fly', aside: 'There it was.', v: 1 });
    step({ say: 'A better mouth', who: by(L, 'click'), k: (1 + D.add('click')) * D.x('click') });
    step({ say: 'All flies', to: 'all', k: D.all });
    step({ say: 'Your share', note: `${pc(D.share)} of what the toads catch in a second.`, who: by(L, 'share', pc), plus: D.perSecAll * D.share });
    groups(L, 'hand', g).forEach(step);
    return { steps: out, sum: D.click };
  }
  const VIEW = { pond: (g, L) => ({ steps: run(groups(L, 'pond', g)), sum: g.derived.x('pond') }), all, you, surinam: brood };
  const why = (g, id, L = g.ledger()) => {
    const w = VIEW[id] ? VIEW[id](g, L) : kind(g, L, id),
      last = w.steps.length ? w.steps[w.steps.length - 1].v : 1;
    w.rest = w.sum ? last / w.sum - 1 : last === 0 || !w.steps.length ? 0 : Infinity; // what does not add up. It has to be nothing
    return w;
  };
  // Everybody, the best first. What they make together is the number under the count.
  function list(g) {
    const { derived: D } = g,
      out = X.TOADS.map(q => ({ q, d: D.toad[q.id] }))
        .filter(({ d }) => d.n || d.giga)
        .map(({ q, d }) => ({ id: q.id, name: q.many, n: d.n, v: d.total * d.ice, big: d.giga * d.ice }));
    if (!out.some(q => q.id === 'surinam') && D.births > 0) out.push({ id: 'surinam', name: X.TOAD.surinam.many, n: 0, v: 0, big: 0 }); // she is all in one
    if (D.reflexRate > 0) out.push({ id: 'you', name: 'Your tongue, by itself', v: D.reflexRate, big: 0 });
    return out.sort((a, b) => b.v - a.v);
  }
  // Whoever is in charge does not make all flies worth more, but only their own kind.
  const led = L => L.filter(q => q.what === 'lead').map(q => ({ who: q.who, id: q.k === 'birth.rate' ? 'surinam' : q.k.slice(5), k: q.v }));
  TE.why = { why, list, led, times };
  if (!root.document) return;

  /* ---------- the page ---------- */
  let order = [], // whoever was the best when you came in. Nobody changes places while you are reading
    open = null;
  const U = () => TE.ui,
    el = (...a) => U().el(...a),
    esc = t => U().esc(t),
    num = v => (v > 0 && v < 0.1 ? String(+v.toPrecision(2)) : fmt(v)),
    fine = v => (v >= 0.1 && v < 10 ? String(+v.toFixed(2)) : num(v)); // step by step, small numbers are followed more closely than under the count
  const share = k => (k >= 0.0995 ? Math.round(k * 100) + '%' : k >= 0.0005 ? (k * 100).toFixed(1) + '%' : k > 0 ? 'trace' : '');
  const TITLE = { pond: 'All toads', all: 'All flies', you: 'One catch of yours', led: 'Your rares' };
  // Those who catch little or nothing themselves, and are the reason for a good deal of it: who, what comes of it, a word about it, and where there is more
  function helpers() {
    const g = TE.game,
      { state: S, derived: D } = g,
      act = g.rares.active(),
      big = list(g).reduce((n, q) => n + q.big, 0);
    return [
      act.length && { id: 'led', say: TITLE.led, v: times(1 + TE.album.worth()), note: act.map(r => r.m).join(' · '), to: 'led' },
      big > 0 && { id: 'giga', say: 'Giga frogs', v: share(big / D.income), note: 'The golden end of a bar.' },
      D.goliath > 1 && { id: 'goliath', say: 'Goliath frogs', v: times(D.goliath), note: 'They move the rocks for all the others.' },
      D.clones > 0 && { id: 'clawed', say: 'Clawed frogs', v: '+' + fmt(D.clones), note: 'Copies, among every other kind.' },
      S.axo > 0 && { id: 'axolotl', say: 'Axolotls', v: times(D.axoBonus), note: 'For all flies.', to: 'all' },
      D.goldenBonus > 1 && {
        id: 'golden',
        say: S.golden || !S.gild.lv ? 'Golden toads' : 'The giga golden frog',
        v: times(D.goldenBonus),
        note: 'For all flies.',
        to: 'all'
      }
    ].filter(Boolean);
  }
  function row(id) {
    const n = el(
      'button',
      'eats',
      '<canvas></canvas><span class="t"><b></b> <small></small></span><small class="v"></small><b class="r"></b><span class="pips"><i></i></span><small class="no"></small>'
    );
    n.type = 'button';
    n.dataset.id = id;
    U().face(n.firstChild, id === 'you' ? TE.variants.me() || TE.game.state.body : id, 48, 42);
    n.onclick = () => show(id);
    return n;
  }
  function line(id, say, to, note) {
    const b = el(to ? 'button' : 'div', 'sum', `<span>${esc(say)}${note === undefined ? '' : '<small></small>'}</span><b></b>${to ? '<i></i>' : ''}`);
    b.dataset.id = id;
    if (to) {
      b.type = 'button';
      b.onclick = () => show(to);
    }
    return b;
  }
  const whom = l => l.map(q => q.id).join(),
    abc = (a, b) => (a.id < b.id ? -1 : 1);
  function page(L) {
    order = list(TE.game).map(q => q.id);
    const n = el(
      'div',
      'tally',
      '<h2></h2><p class="soft"></p><div class="everybody"></div><h3>And then, for everybody</h3><div class="shared"></div><h3>Who helps</h3><div class="helps"></div>'
    );
    n.children[2].append(...order.map(row));
    n.children[4].append(...['pond', 'all', 'you'].map(id => line(id, TITLE[id], id)));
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
    if (whom(now.slice().sort(abc)) !== order.slice().sort().join()) return page((n.parentNode.replaceChildren(), document.querySelector('#leaf')));
    set(n.firstChild, `${num(D.income)} a second`);
    set(n.children[1], D.income > 0 ? 'All of it accounted for. Press anybody to see how.' : 'Nobody has caught anything yet.');
    for (const b of n.querySelectorAll('.eats')) {
      const q = now.find(q => q.id === b.dataset.id) || { v: 0, n: 0, big: 0 },
        k = D.income > 0 ? q.v / D.income : 0;
      set(b.querySelector('.t b'), q.name || '');
      set(b.querySelector('.t small'), q.n ? fmt(q.n) : '');
      set(b.querySelector('.r'), share(k));
      set(b.querySelector('.v'), q.v > 0 ? num(q.v) : '');
      set(
        b.querySelector('.no'),
        q.id === 'surinam' ? `No tongue. ${num(D.births * 60)} young a minute.` : q.v > 0 ? '' : 'Underground until it is dark.'
      );
      const bar = b.querySelector('.pips');
      bar.hidden = !(q.v > 0);
      bar.firstChild.style.setProperty('--w', (k * 100).toFixed(1) + '%');
      bar.firstChild.style.setProperty('--g', q.v > 0 ? ((1 - q.big / q.v) * 100).toFixed(1) + '%' : '100%');
    }
    const [p, a, y] = n.children[4].querySelectorAll('b');
    set(p, times(D.x('pond')));
    set(a, times(D.all));
    set(y, num(D.click));
    const box = n.children[6],
      help = helpers();
    if (box._who !== whom(help)) {
      box._who = whom(help);
      box.replaceChildren(...help.map(q => line(q.id, q.say, q.to, q.note)));
      box.hidden = n.children[5].hidden = !help.length;
    }
    help.forEach((q, i) => {
      set(box.children[i].querySelector('b'), q.v);
      set(box.children[i].querySelector('small'), q.note);
    });
    if (open) fill(open.id);
  }

  /* ---------- a window for each of them ---------- */
  function show(id, from) {
    if (!open || !open.d.open) {
      const d = U().dialog('<div class="why" tabindex="0"></div>', 'whys');
      const it = (open = { d });
      d.addEventListener('close', () => open === it && (open = null));
    }
    open.from = from || '';
    open.id = id;
    open.h = '';
    fill(id);
    open.d.firstChild.scrollTop = 0;
  }
  // A remark is a remark, and goes when there are to be fewer words (why.css)
  const under = ({ note, aside, who }) =>
    note || who
      ? `<small>${[note && esc(note), aside && `<i class="aside">${esc(aside)}</i>`, who && esc(who)].filter(Boolean).join(' ')}</small>`
      : aside
        ? `<small class="aside">${esc(aside)}</small>`
        : '';
  const facts = rows =>
    `<div class="steps facts">${rows.map(([say, v, note, aside]) => `<div class="step"><span>${esc(say)}</span><b>${esc(v)}</b>${under({ note, aside })}</div>`).join('')}</div>`;
  const go = (id, say) => `<p class="ask"><button type="button" class="quiet" data-to="${id}">${say}</button></p>`;
  // What is said at the top, and what comes after the sum
  function words(id, w) {
    const D = TE.game.derived,
      part = v => {
        const k = D.income > 0 ? v / D.income : 0;
        return k >= 0.0005 ? `That is ${share(k)} of everything.` : 'You would not notice.';
      };
    if (id === 'you')
      return [
        `Worth ${num(w.sum)} flies.`,
        `<h3>And if you are any good</h3>${facts([
          ['It was sitting still', times(D.settled)],
          ['In a run, up to', times(1 + D.streakCap * D.streakStep)],
          ...(D.crit ? [['Now and then', '×5', `${+(D.crit * 100).toFixed(1)} times in a hundred.`]] : [])
        ])}${D.reflexRate > 0 ? `<p class="soft">Your tongue also catches ${+D.reflex.toFixed(2)} a second by itself, whether you are any good or not: ${num(D.reflexRate)} a second.</p>` : ''}`
      ];
    if (id === 'pond') return ['What every toad here has on its side. Your own tongue does not.', ''];
    if (id === 'all') return ['What counts for every fly, whoever catches it.', ''];
    if (id === 'surinam')
      return [
        `${num(w.sum)} young a minute. She catches nothing herself. After you have been away for an hour, a tenth as many.`,
        w.young.n
          ? `<h3>And what becomes of them</h3>${facts([
              ['Here just now', fmt(w.young.n), '', 'They count as common toads, and nobody has told them otherwise.'],
              ['What they catch, a second', num(w.young.v), w.young.v > 0 ? part(w.young.v) : '']
            ])}${open.from ? '' : go('common', 'The common toads')}`
          : ''
      ];
    return [w.sum > 0 ? `${num(w.sum)} a second. ${part(w.sum)}` : 'Nothing, just now.', ''];
  }
  function rares() {
    const R = TE.game.rares,
      me = R.of(TE.game.state.me),
      l = led(TE.game.ledger()).map(q => [
        q.id === q.who.k ? `${q.who.m} is in charge of the ${many(q.id)}` : `And of the ${many(q.id)}, being half one`,
        times(q.k),
        q.id === 'surinam' ? 'So many more young.' : ''
      ]);
    if (me) l.push([`${me.m} is you`, '', '', 'That is a job as well.']);
    return `<div class="top"><div><h2>${TITLE.led}</h2><p>All in all: ${times(1 + TE.album.worth())} for the pond.</p></div></div>${facts(l)}<p class="soft">Whatever is in their blood counts as well, and is under their names in the other sums.</p>`;
  }
  function chainOf(id) {
    const w = why(TE.game, id),
      toad = !TITLE[id],
      flat = id === 'pond' || id === 'all', // these are factors, and not flies
      say = v => (flat ? times(v) : fine(v)),
      [top, after] = words(id, w);
    const one = o =>
      o.sub
        ? `<div class="step sub"><span>${esc(o.say)}</span><b></b><em>${say(o.v)}</em></div>`
        : `<${o.to ? `button type="button" data-to="${o.to}"` : 'div'} class="step${o.gold ? ' gilt' : ''}"><span>${o.to ? `<u>${esc(o.say)}</u>` : esc(o.say)}</span><b>${o.k !== undefined ? times(o.k) : o.plus ? '+' + fine(o.plus) : ''}</b><em>${say(o.v)}</em>${under(o)}</${o.to ? 'button' : 'div'}>`;
    return `<div class="top">${flat ? '' : '<canvas></canvas>'}<div><h2>${esc(toad ? X.TOAD[id].many : TITLE[id])}</h2><p>${top}</p></div></div><div class="steps">${w.steps.map(one).join('')}${
      Math.abs(w.rest) > 1e-6
        ? `<div class="step"><span>Something that this page has not been told about</span><b>${times(1 / (1 + w.rest))}</b><em>${say(w.sum)}</em></div>`
        : ''
    }<div class="step total"><span>${id === 'surinam' ? 'All of them, a minute' : toad ? 'All of them, a second' : id === 'you' ? 'One catch' : 'Together'}</span><b></b><em>${say(w.sum)}</em></div></div>${after}`;
  }
  // Every number changes where it is. A button that is taken away under a finger has not been pressed.
  function patch(a, b) {
    if (a.nodeType === 3) return b.nodeType === 3 && (a.nodeValue !== b.nodeValue && (a.nodeValue = b.nodeValue), true);
    if (a.nodeName !== b.nodeName || a.childNodes.length !== b.childNodes.length || (a.className !== b.className && a.className !== 'why'))
      return false;
    return a.dataset.to === b.dataset.to && [...a.childNodes].every((n, i) => patch(n, b.childNodes[i]));
  }
  function fill(id) {
    const box = open.d.querySelector('.why'),
      back = open.from,
      h = (id === 'led' ? rares() : chainOf(id)) + (back ? go(back, `Back to ${TITLE[back] ? TITLE[back].toLowerCase() : 'the ' + many(back)}`) : '');
    if (open.h === h) return;
    const was = open.h;
    open.h = h;
    const now = document.createElement('div');
    now.innerHTML = h;
    if (was && patch(box, now)) return;
    const at = [...box.querySelectorAll('button')].indexOf(document.activeElement);
    box.replaceChildren(...now.childNodes);
    const cv = box.querySelector('.top canvas');
    if (cv) U().face(cv, id === 'you' ? TE.variants.me() || TE.game.state.body : id, 96, 84);
    box.querySelectorAll('[data-to]').forEach(b => (b.onclick = () => show(b.dataset.to, b.dataset.to === back ? '' : id)));
    if (at >= 0 && box.querySelectorAll('button')[at]) box.querySelectorAll('button')[at].focus({ preventScroll: true });
  }
  Object.assign(TE.why, { page, live, show });
})(typeof window !== 'undefined' ? window : globalThis);
