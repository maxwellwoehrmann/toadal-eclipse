/* A bot that plays Toadal Eclipse without a screen, to check the pacing.
   node tools/bot.js [style] [hours] [seed]     styles: active, mixed, idle
   It buys whatever pays for itself soonest, catches flies at a human rate, and metamorphoses when it stops being worth
   staying. It prints when each new thing happens, which is what "is this fun" mostly comes down to. */
'use strict';
const path = require('path');
for (const f of ['art-free', 'data', 'rares', 'core']) {
  try {
    require(path.join(__dirname, '..', 'js', f + '.js'));
  } catch (e) {
    if (f !== 'art-free') throw e;
  }
}
const TE = globalThis.TE;

// catches per second, share of time at the screen; susan: how often it asks her to keep an odd fly until the other half of the pair turns up;
// casts: how often in a second it notices that an ability is ready; keen: for how many seconds it will put flies aside for a box or an egg;
// pour: how many minutes of flies it would like to put into a box
const STYLES = {
  active: { lps: 1.8, from: 1, specials: 0.85, croak: 1, pay: 1, susan: 0.5, casts: 0.5, keen: 45, pour: 2 },
  mixed: { lps: 1.6, from: 0.35, specials: 0.5, croak: 0.4, pay: 1, susan: 0.2, casts: 0.2, keen: 45, pour: 3 },
  idle: { lps: 1.5, from: 0.06, specials: 0.1, croak: 0.05, pay: 1, susan: 0, casts: 0.02, keen: 0, pour: 5 }
};
// stay: how many times the spawn it has already laid it wants to lay before it starts again: 0.2, or 2 for somebody who has few lives and long ones
// What it can be told to leave alone, to see what each of them is good for: no: ['box', 'egg', 'lead', 'recruit', 'giga', 'cast']
function seedRandom(seed) {
  let s = seed >>> 0 || 1;
  Math.random = () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function play(o) {
  seedRandom(o.seed || 7);
  const st = { ...STYLES[o.style || 'active'], ...o.over },
    g = TE.createGame(o.from || null, 0),
    S = g.state,
    X = g.data,
    log = [],
    runs = [],
    say = (w, x) => log.push({ t, run: S.life.metas, w, x });
  let t = 0,
    lick = 0,
    lastBuy = 0;
  const gaps = [];
  g.on('toad', p => {
    if (p.first && !p.gift) say('toad', p.id);
  });
  g.on('mark', p => {
    if (p.first) say('mark', p.mark.id);
  });
  g.on('hat', h => say('hat', h.id));
  g.on('meta', p => {
    runs.push({ at: t, secs: p.secs, got: p.got });
    say('meta', '+' + p.got);
  });
  g.on('upgrade', u => say('up', u.id));
  g.on('gene', q => say('gene', q.id));
  g.on('night', p => p.first && say('night', ''));
  g.on('rain', p => p.first && say('rain', ''));
  g.on('star', p => say('star', p.pond.id + (p.i + 1)));
  const R = g.rares,
    no = Object.fromEntries((o.no || []).map(k => [k, 1])),
    spent = { box: 0, egg: 0 }; // in minutes of what the pond made at the time
  g.on('opened', p => say('box', `${X.TIERS[p.rare.t].name} ${p.rare.k}`));
  g.on('hatched', p => say('egg', `${X.TIERS[p.rare.t].name} ${p.rare.k}${p.rare.w ? '/' + p.rare.w : ''}: ${X.BLENDS[p.rare.e[0]][p.rare.e[1]]}`));
  g.on('giga', p => say('giga', p.kind + ' ' + p.lv));
  g.on('grown', p => p.first && say('grown', p.kind));
  g.on('castEnd', p => say('cast', p.cast.q.name));
  if (no.recruit) X.CALL = [0, 0, 5];
  // The next thing it wants for its rares: a box, if there is one, or an egg, if there is room for one and two who feel like it.
  function wants() {
    if (S.box.have && !no.box && !R.full()) return { box: 1, c: Math.max(R.least(), R.minute() * st.pour) };
    if (S.eggs.length >= g.derived.nests || no.egg) return null;
    const [a, b] = S.rares.filter(r => !(r.z > 0)).sort((a, b) => b.t - a.t),
      m = R.match(a, b);
    return m && !m.why ? { a, b, c: m.cost } : null;
  }
  // Does it put flies aside just now, instead of buying another toad?
  const saving = () => {
    const w = !o.plain && st.keen ? wants() : null;
    return !!w && w.c > S.flies && w.c - S.flies < g.derived.income * st.keen;
  };
  // Opens a box, breeds the best two, puts in charge whoever does the most for the pond, and lets five hundred become one.
  function rares() {
    if (S.box.afloat > 0) R.keepBox('tap');
    if (S.box.have && R.full()) {
      const worst = S.rares.filter(r => !S.lead.includes(r.u) && r.u !== S.me).sort((a, b) => a.t - b.t)[0];
      if (worst) R.release(worst.u);
    }
    for (const e of S.eggs.slice()) if (!e.left) R.hatchEgg(e.u);
    const w = wants();
    if (w && w.box && S.flies >= R.least() && (S.flies >= w.c || !saving())) {
      const c = Math.floor(Math.max(R.least(), Math.min(S.flies * (S.flies >= w.c ? 1 : 0.5), w.c)));
      if (c <= S.flies && R.openBox(c)) spent.box += c / R.minute();
    } else if (w && w.a && w.c <= S.flies && R.lay(w.a.u, w.b.u)) spent.egg += w.c / R.minute();
    if (!no.lead && S.rares.length) {
      for (const u of S.lead.slice()) R.unlead(u);
      const list = S.rares.filter(r => r.u !== S.me).sort((a, b) => b.t - a.t).slice(0, 14);
      while (S.lead.length < g.derived.leadSlots) {
        const best = list
          .filter(r => !R.led().some(q => q.k === r.k))
          .map(r => ({ r, v: R.would(r.u) + 0.02 * X.TIERS[r.t].call * (S.toads[r.k] ? 1 : 0) + (r.e.length > 1 && !no.cast ? 0.05 : 0) }))
          .sort((a, b) => b.v - a.v)[0];
        if (!best || !R.lead(best.r.u)) break;
      }
    }
    if (!no.giga) for (const id of R.ready()) R.merge(id);
  }
  const income = () =>
    g.derived.perSecAll +
    g.derived.reflexRate +
    (g.derived.sweep ? st.sweepLps || st.lps * 1.6 : st.lps) *
      st.from *
      (g.derived.click + g.derived.clickOn * g.derived.bounce * 0.8) *
      (1 + g.derived.streakCap * g.derived.streakStep) *
      1.24;

  // What is each purchase worth? Toads are worked out directly; upgrades are tried on and the answer kept for a while.
  const memo = new Map();
  let memoAt = -99;
  function trial(change, undo) {
    const a = income();
    change();
    g.recalc();
    const b = income();
    undo();
    g.recalc();
    return b / a - 1;
  }
  function options() {
    const list = [],
      D = g.derived,
      inc = income(),
      others = D.perSecAll - D.toad.goliath.total;
    if (t - memoAt > 45) {
      memo.clear();
      memoAt = t;
    }
    {
      const q = X.AXOLOTL;
      if (g.toadShown('axolotl'))
        list.push({ k: 'toad', id: 'axolotl', n: 1, c: g.toadCost('axolotl'), d: inc * X.AXOLOTL.bonus * D.x('axolotl.power') * 2 });
    }
    for (const q of X.TOADS)
      if (g.toadShown(q.id)) {
        const n = S.toads[q.id] || 0,
          d = D.toad[q.id],
          step = g.nextStep(n) - n,
          k2 = q.id === 'wood' ? 2 * D.x('thaw.power') : 1;
        let one = d.each * k2;
        if (q.id === 'peeper') one = d.each * (1 + (d.n * 0.01 * D.x('chorus.power')) / d.rule);
        if (q.id === 'goliath') one += (others * 0.02 * D.x('goliath.power')) / D.goliath;
        if (q.id === 'clawed') for (const o of X.TOADS) if (o.id !== 'clawed') one += D.toad[o.id].each * D.x('clone.power');
        if (q.id === 'surinam') {
          const soon = D.toad.common.each * 600; // what a young one brings in ten minutes
          one = soon * (d.n ? D.births / d.n : D.x('birth.rate') / 60);
          if (step > 1 && step <= 9) list.push({ k: 'toad', id: q.id, n: step, c: g.toadCost(q.id, step), d: soon * ((D.births / Math.max(1, d.n)) * (d.n + step) * X.BROOD - D.births) });
        }
        if (q.id === 'purple') one = 0;
        if (q.id === 'cane') one *= 3;
        list.push({ k: 'toad', id: q.id, n: 1, c: g.toadCost(q.id), d: one });
        if (step > 1 && step <= 9 && q.id !== 'surinam')
          list.push({ k: 'toad', id: q.id, n: step, c: g.toadCost(q.id, step), d: one * step * 2 + d.total * k2 });
      }
    {
      const c = g.stretchCost(),
        m = S.course ? g.ladder[S.run.marks] : X.MARKS[S.run.marks],
        near = m && D.further >= m.m;
      list.push({ k: 'stretch', c, d: inc * (X.STRETCH.bonus + D.add('stretch.power') + (near ? X.MARK_BONUS - 1 : 0) + 0.05) });
    }
    for (const u of g.upgradesOpen()) {
      let r = memo.get(u.id);
      if (r === undefined) {
        r = Math.max(
          trial(
            () => (S.up[u.id] = 1),
            () => delete S.up[u.id]
          ),
          u.feel || 0.03
        );
        memo.set(u.id, r);
      }
      list.push({ k: 'up', id: u.id, c: g.upCost(u), d: inc * r });
    }
    for (const q of list) q.score = Math.max(0, q.c - S.flies) / inc + q.c / Math.max(1e-9, q.d);
    return list.sort((a, b) => a.score - b.score);
  }
  const buy = q => (q.k === 'toad' ? g.buyToad(q.id, q.n) : q.k === 'stretch' ? g.buyStretch() : g.buyUp(q.id));
  function genes() {
    for (let i = 0; i < 60; i++) {
      const L = X.GENES.filter(q => (S.genes[q.id] || 0) < (q.max || 1) && g.geneOpen(q))
        .map(q => ({ q, c: g.geneCost(q) }))
        .sort((a, b) => a.c / (a.q.love || 1) - b.c / (b.q.love || 1));
      if (!L.length || L[0].c > S.spawn) break;
      if (!g.buyGene(L[0].q.id)) break;
    }
    if (g.derived.hatSlots) {
      const have = Object.keys(S.hats);
      S.worn = have.slice(-g.derived.hatSlots);
      g.recalc();
    }
    for (const k of ['toads', 'stretch', 'up', 'croak']) S.auto[k] = 1;
  }

  if (o.from) {
    genes();
    if (o.hat && S.genes.hat1) {
      S.hats[o.hat] = 1;
      S.worn = [o.hat];
    }
    g.hatch(o.body, o.pond);
    g.recalc();
  }
  const end = o.hours * 3600;
  let next = 0,
    nextRare = 0,
    plan = null,
    bestRate = 0;
  while (t < end && !(o.until && o.until(g))) {
    const dt = o.dt || (S.run.secs < 1200 ? 0.5 : 1);
    t += dt;
    g.tick(dt);
    const here = Math.random() < st.from || (t < 900 && !o.from); // everyone watches the first quarter hour
    if (here && !g.canLick() && Math.random() < dt * 0.3) {
      const best = X.TOADS.filter(q => S.toads[q.id]).sort((a, b) => g.derived.toad[b.id].total - g.derived.toad[a.id].total)[0];
      if (best) g.cheer(best.id);
    }
    if (here && g.canLick()) {
      lick += (g.derived.sweep ? st.sweepLps || st.lps * 1.6 : st.lps) * dt;
      while (lick >= 1) {
        lick--;
        for (let i = 0; i <= g.derived.bounce * 0.8; i++) g.catchFly('fly', undefined, Math.random() < 0.12, i > 0);
      }
    }
    for (const s of S.specials.slice())
      if (here && Math.random() < (st.specials * dt) / 3) {
        const other = q => g.pairOf(q.type, s.type),
          now = g.lately().some(other) || S.web.some(other);
        if (now || !S.flags.susan || Math.random() >= st.susan || !g.fetch(s.uid)) g.catchFly(s.type, s.uid);
      }
    // A parcel is opened when its other half has just been eaten, or to make room.
    if (here && S.web.length) {
      const late = g.lately(),
        i = S.web.findIndex(w => late.some(q => g.pairOf(q.type, w.type)));
      if (i >= 0 ? Math.random() < dt / 2 : S.web.length >= g.derived.webSlots && Math.random() < dt / 6) g.unwrap(Math.max(0, i));
    }
    if (g.derived.canCroak && !S.croak && here && Math.random() < st.croak) g.croak();
    if (here && !o.plain) {
      if (!no.cast && Math.random() < st.casts * dt) {
        const q = R.abilities().find(q => !q.left);
        if (q) R.cast(q.key);
      }
      if (t >= nextRare) {
        nextRare = t + 15;
        rares();
      }
    }
    // Three want to be king, or queen. It thinks for a few seconds and takes one by lot, or, with o.court = 'best', whoever is worth most right now.
    if (S.run.court && here && Math.random() < dt / 4) {
      const { who, ids } = S.run.court,
        // What cannot be seen in the income of this moment, as if it could: measured in the flies of the next 3 and 10 minutes at 90 real moments,
        // next to those of King Toad. (A spadefoot is worth a little less than it looks, because it would have rained now and then anyway.)
        GUESS = { surinam: 1.65, glass: 1.55, goliath: 1.45, peeper: 1.4, flying: 1.4, cane: 1.4, dart: 1.35, clawed: 1.2, spadefoot: 0.9 };
      let id = ids[Math.floor(Math.random() * ids.length)];
      if (o.court === 'best') {
        const was = income(),
          value = i => {
            S.run[who] = i;
            if (X.ROYAL[i].up) S.up[X.ROYAL[i].up] = 1;
            g.recalc();
            const v = Math.max(income() / was, 1) * (GUESS[i] || 1);
            S.run[who] = '';
            if (X.ROYAL[i].up) delete S.up[X.ROYAL[i].up];
            g.recalc();
            return v;
          };
        id = ids.map(i => [i, value(i)]).sort((a, b) => b[1] - a[1])[0][0];
      }
      if (o.court !== 'none') g.crown(id);
      say('court', who + ' ' + id);
    }
    if (t >= next && here && !saving()) {
      let bought = 0;
      for (let i = 0; i < 25; i++) {
        const L = options();
        plan = L[0];
        if (!plan || plan.c > S.flies) {
          const cheap = L.find(q => q.c <= S.flies && q.c < S.flies * 0.1 && q.d > 0);
          if (cheap && buy(cheap)) {
            bought++;
            continue;
          }
          break;
        }
        if (!buy(plan)) break;
        bought++;
      }
      if (bought) {
        if (t - lastBuy > 20) gaps.push({ t, gap: t - lastBuy, run: S.life.metas });
        lastBuy = t;
      }
      next = t + (S.run.secs < 600 ? 1 : 4);
      // Reset when the growth it buys per minute has peaked, counting a minute for finding your feet again.
      const D = g.derived;
      if (D.canMeta && !o.noMeta) {
        const rate = Math.log(1 + D.spawnNow / Math.max(6, S.laid)) / (S.run.secs + 60);
        if (rate > bestRate) bestRate = rate;
        if (D.spawnNow >= Math.max(4, S.laid * (o.stay || 0.2)) && rate < bestRate * 0.985 && S.run.secs > 240) {
          g.metamorphose();
          if (o.onEgg) o.onEgg(g);
          if (o.refund) g.refund();
          genes();
          const c = o.choose ? o.choose(g, S.life.metas) : [];
          g.hatch(c[0], c[1]);
          bestRate = 0;
          next = t + 1;
        }
      }
    }
  }
  return { log, runs, gaps, g, t, spent };
}

const hms = s => {
  s = Math.round(s);
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  return (h ? h + 'h' : '') + String(m).padStart(h ? 2 : 1, '0') + 'm' + String(s % 60).padStart(2, '0') + 's';
};
const big = n => (n < 1e6 ? Math.round(n * 100) / 100 + '' : n.toExponential(2));
module.exports = { play, hms, big, STYLES };

if (require.main === module) {
  const [, , style = 'active', hours = '1', seed = '7'] = process.argv,
    a = Date.now(),
    r = play({ style, hours: +hours, seed: +seed }),
    S = r.g.state,
    D = r.g.derived;
  for (const e of r.log) if ((e.w !== 'up' && e.w !== 'gene') || +hours <= 1) console.log(hms(e.t).padStart(9), 'run' + e.run, e.w.padEnd(7), e.x);
  console.log('\nruns:', r.runs.map((q, i) => `${i + 1}: ${hms(q.secs)} +${big(q.got)}`).join('   '));
  console.log(
    'long waits:',
    r.gaps
      .sort((p, q) => q.gap - p.gap)
      .slice(0, 8)
      .map(q => `${hms(q.gap)} at ${hms(q.t)}`)
      .join(', ') || 'none'
  );
  console.log(
    `end ${hms(r.t)}: reach ${big(D.reach)} m, best ${big(S.life.best)} m, flies made ${big(S.life.made)}, per second ${big(D.perSecAll)}, click ${big(D.click)}, laid ${big(S.laid)}, stretches ${D.stretches}, ${Object.keys(S.up).length} upgrades, ${Object.keys(S.ach).length} achievements  (${Date.now() - a} ms)`
  );
}
