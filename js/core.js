/* Toadal Eclipse: the rules.
   No drawing and no page here, so the whole game can also run in Node, where a bot plays it to check the pacing.
   Every upgrade, gene, hat, body, pond and landmark is a row in data.js with a list of effects, fx: [key, op, value].
   op is 'x' to multiply or '+' to add. x(key) and add(key) give the running totals.
   state is what gets saved. derived is worked out from it by recalc() and never saved. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function freshRun() {
    return { made: 0, hand: 0, caught: 0, settled: 0, odd: 0, secs: 0, stretch: 0, lift: 0, marks: 0, croaks: 0, births: 0, eaten: 0, bestStreak: 0, king: '', queen: '', since: 0, court: null, joined: {}, brings: '', pace: 0, terms: 1 };
  }
  function freshState(now) {
    return {
      v: 1,
      born: now,
      last: now,
      kept: 0, // when it was written down last (main.js, save). Of two copies of a pond that one is the later
      name: '',
      flies: 0,
      based: 0,
      terms: 1, // what spawn is paid by: 0 in a pond that is older than the numbers of today (X.BEFORE). In S.run: what this life pays for a stretch, and what its toads catch
      run: freshRun(),
      life: {
        made: 0,
        caught: 0,
        settled: 0,
        secs: 0,
        metas: 0,
        best: 0,
        specials: 0,
        croaks: 0,
        births: 0,
        eclipses: 0,
        away: 0,
        longest: 0,
        bestStreak: 0,
        pets: 0,
        thaws: 0,
        peak: 0,
        fastest: 0,
        wall: 0,
        eaten: 0,
        rains: 0,
        nights: 0,
        moonTaps: 0
      },
      toads: {},
      free: {},
      axo: 0,
      up: {},
      genes: {},
      spawn: 0,
      laid: 0,
      pond: 'garden',
      body: 'you',
      bodies: {},
      stars: {},
      hats: {},
      worn: [],
      book: {},
      pairs: {}, // two odd flies that made a third thing, and how often
      met: {},
      marks: {},
      ach: {},
      cards: [],
      time: 0.42,
      rain: { left: 0, next: 900 },
      buffs: {},
      specials: [],
      nextSpecial: 70,
      web: [],
      act: { id: '', left: 0, next: 45 },
      // What has been eaten out of the sky (data.js, X.MEALS): how many of them in this galaxy, how often each of them ever, and how many galaxies in you are.
      course: 0,
      meals: {},
      galaxy: 0,
      moons: 0, // how often the Moon was put back and eaten again, from when that could be done. It still counts
      golden: 0,
      flung: { at: 0, m: 0, w: 0 }, // when the last one was eaten or the next one turned up, and, as powers of ten, how far away the last one was and how many flies it took
      // How many times golden toads have become one, and how many of them went in. That stays, like the golden toads, in every life. told: up to which time you have
      // been to look where it is done (ui.js), one more than lv if you know about the next.
      gild: { lv: 0, m: 0, told: 0 },
      mum: null,
      uid: 1,
      streak: { n: 0, left: 0 },
      croak: 0,
      quiet: 0,
      cheer: { id: '', left: 0 },
      stork: 150,
      acc: {},
      ice: 0,
      iceT: 0,
      flags: {},
      auto: {}, // the instincts you have told to stop: 0 for that one, and off: 1 for everything they buy
      save: null, // what you are saving up for, if anything: { k: 'up', 'toad' or 'stretch', id, n }
      set: {},
      told: {}, // jokes and head counts it has already said once
      wrote: {},
      post: null, // what you said to the fly, card by card, and what is on its way back
      guests: {},
      prints: {},
      guestIn: 18, // who has called, whose prints there are, and how long until the next one
      rares: [], // the ones there is only one of (rares.js), and by number: who is in charge, and which of them you are
      lead: [],
      me: 0,
      eggs: [],
      box: { on: 0, have: 0, next: 30, afloat: 0, dry: 0, kind: 0 }, // have: how many are waiting. dry, kind: what makes the next one luckier
      giga: {}, // the kinds that have become one giga frog in this life
      cool: {}, // abilities that are having a rest, and for how long
      due: 0 // what abilities that are still going on have not paid yet, in seconds of flies, in case the page is shut before they do
    };
  }

  function createGame(saved, now = Date.now()) {
    const X = TE.data,
      S = TE.rares.mend(saved ? merge(freshState(now), saved) : freshState(now)),
      D = {},
      PLANETS = X.MEALS.slice(0, 8).map(q => q.m), // from the Moon to the last of the planets
      LEGS = PLANETS.concat(X.WAY.on),
      LASTING = X.MARKS.concat(X.FAR), // to have licked these does something for good
      ears = {};
    // Whoever comes back finds nothing worse than it was. A life that had begun goes on with the toads it knew and with what a stretch cost, and only the next one has those
    // of today; and spawn is paid as it always was here, until there is another pond altogether (enter). An egg has not begun.
    if (saved && saved.terms === undefined) {
      S.terms = 0;
      if (S.run.secs > 0 || S.run.made > 0) S.run.terms = 0;
    }
    let dirty = true,
      since = 0,
      autoT = 0,
      achT = 0,
      asked = -1, // the last time that there were enough golden toads, as far as anybody has been told since the page was opened
      unseen = false,
      alone = 0, // and for how long nobody has been there by then
      auto = false;
    const g = { state: S, derived: D, data: X, on, emit };

    function on(name, fn) {
      (ears[name] = ears[name] || []).push(fn);
      return g;
    }
    const HUSH = { croak: 1, rain: 1, milestone: 1, stretch: 1, upgrade: 1 }; // things that happen a hundred times a night, and need not all be heard in the morning
    // Whoever is told may stumble over it. On a page everybody else is told all the same, the rules go on, and the page says so afterwards.
    // Without a screen it stops right there, so that nobody can miss it.
    const stumbled = {},
      page = !!root.requestAnimationFrame;
    function tell(fn, a, b) {
      if (!page) return fn(a, b);
      try {
        fn(a, b);
      } catch (e) {
        if ((stumbled[e] = (stumbled[e] || 0) + 1) < 4)
          setTimeout(() => {
            throw e;
          });
      }
    }
    function emit(name, p, q) {
      if (unseen && HUSH[name]) return;
      for (const fn of ears[name] || []) tell(fn, p, q);
      for (const fn of ears['*'] || []) tell(fn, name, p);
    }
    const touch = () => {
      dirty = true;
    };

    /* ---------- adding up effects ---------- */
    let mul = {},
      sum = {};
    const x = k => (mul[k] === undefined ? 1 : mul[k]),
      add = k => sum[k] || 0;
    let book = null; // when somebody asks why: whatever is multiplied in is written down in the same breath, so the two cannot disagree
    function apply(fx, times = 1, what = '', who = null) {
      if (fx && book) for (const [k, op, v] of fx) book.push({ k, op, v: op === 'x' ? (times === 1 ? v : Math.pow(v, times)) : v * times, what, who });
      if (fx)
        for (const [k, op, v] of fx)
          if (op === 'x') mul[k] = (mul[k] === undefined ? 1 : mul[k]) * (times === 1 ? v : Math.pow(v, times));
          else sum[k] = (sum[k] || 0) + v * times;
    }
    const isNight = () => S.time > 0.56 && S.time < 0.96;
    const wetPond = () => X.POND[S.pond].fx.some(f => f[0] === 'always.rain'); // it never stops here, whoever is king
    const bought = id => (id === 'axolotl' ? S.axo : S.toads[id] || 0),
      G = id => S.giga[id] || { n: 0, m: 0, o: 0, k: 0, lv: 0 }; // the giga frog of a kind: what it is worth, and who went into it
    const count = id => bought(id) + (S.free[id] || 0) + (id !== 'clawed' ? D.clones || 0 : 0);
    const kinds = () => {
      let n = 0;
      for (const k in S.book) n++;
      return n;
    };
    function steps(n) {
      let k = 0;
      for (const m of X.MILESTONES) if (n >= m) k++;
      if (n > 300) k += Math.floor((n - 300) / 100);
      return k;
    }
    function nextStep(n) {
      for (const m of X.MILESTONES) if (n < m) return m;
      return 300 + (Math.floor((n - 300) / 100) + 1) * 100;
    }

    // How many more of a kind it takes until every one of them is twice as good, or, for her who catches nothing, has half as many young again. The axolotl never is.
    const toTwice = id => (id !== 'axolotl' ? nextStep(bought(id)) - bought(id) : 0);

    const owned = u => !!S.up[u.id] || (!!u.keep && !!S.flags['k_' + u.id]); // a toad does not forget how to do things
    function recalc() {
      dirty = false;
      mul = {};
      sum = {};
      for (const u of X.UPGRADES) if (owned(u)) apply(u.fx, 1, 'up', u);
      if (!S.run.terms) apply(X.BEFORE.fx, 1, 'before', X.BEFORE);
      for (const q of X.GENES) if (S.genes[q.id]) apply(q.fx, S.genes[q.id], 'gene', q);
      for (const h of S.worn) if (X.HAT[h] && h !== 'boot') apply(X.HAT[h].fx, 1, 'hat', X.HAT[h]);
      if (S.hats.boot) apply(X.HAT.boot.fx, 1, 'hat', X.HAT.boot); // a boot is no use on your head, so it does not have to be there
      if (X.BODY[S.body]) apply(X.BODY[S.body].fx, 1, 'body', X.BODY[S.body]);
      if (X.POND[S.pond]) apply(X.POND[S.pond].fx, 1, 'pond', X.POND[S.pond]);
      for (const q of X.PONDS) for (let i = 0; i < (S.stars[q.id] || 0); i++) if (q.stars[i] && q.stars[i].fx) apply(q.stars[i].fx, 1, 'star', q);
      for (const m of LASTING) if (S.marks[m.id]) apply(m.fx, 1, 'mark', m);
      const mine = x('hand'),
        itself = add('reflex');
      for (const b in S.buffs) if (X.BUFF[b]) apply(X.BUFF[b].fx, 1, 'buff', X.BUFF[b]);
      const hot = x('hand') / mine, // what something you have eaten does to your own tongue, for a few seconds
        robot = add('reflex') - itself;
      for (const q of X.MEALS) if (S.meals[q.id]) apply(q.fx, Math.min(S.meals[q.id], 6), 'meal', q);
      if (dark()) apply([['always.night', 'x', 2]]); // there is no Sun
      if (S.act.left > 0 && X.ACT[S.act.id]) apply(X.ACT[S.act.id].fx, 1, 'act', S.act);
      for (const who of ['king', 'queen']) if (X.ROYAL[S.run[who]]) apply(X.ROYAL[S.run[who]].fx, 1, who, X.ROYAL[S.run[who]]);
      D.couple = !!S.run.king && S.run.king === S.run.queen;
      if (D.couple) apply([['all', 'x', X.COUPLE]], 1, 'couple');
      R.first(); // the rares
      D.night = isNight() || x('always.night') > 1;
      D.raining = x('never.rain') === 1 && (S.rain.left > 0 || x('always.rain') > 1);
      D.thunder = S.buffs.awake > 0 || (D.raining && (S.rain.left > 0 || wetPond())); // a king's drizzle is not what the mud is waiting for
      if (D.night) apply([['pond', 'x', 1 + 0.25 * x('night.power')]], 1, 'night');
      else apply([['hand', 'x', 1.25]], 1, 'day');
      if (D.raining) apply([['pond', 'x', 1 + 0.5 * x('rain.power')]], 1, 'rain');
      if (D.night) apply([['pond', 'x', x('pond.night')]], 1, 'royalnight');
      if (S.quiet >= 10) apply([['pond', 'x', x('pond.still')]], 1, 'still');
      R.then();

      D.warts = 0;
      for (const a in S.ach) D.warts++;
      D.wartBonus = 1 + D.warts * 0.01;
      D.spawnBonus = 1 + S.laid * (X.SPAWN_EACH + add('spawn.each'));
      D.axoBonus = Math.pow(1 + X.AXOLOTL.bonus * x('axolotl.power'), S.axo);
      D.stretches = S.run.stretch + S.run.lift;
      D.ratio = X.STRETCH.ratio + add('stretch.len');
      D.reach = out(X.STRETCH.start * Math.pow(D.ratio, D.stretches));
      D.further = out(X.STRETCH.start * Math.pow(D.ratio, D.stretches + 1)); // with one more of them
      D.stretchBonus = Math.pow(1 + X.STRETCH.bonus + add('stretch.power'), D.stretches);
      D.markBonus = Math.pow(X.MARK_BONUS, S.run.marks);
      D.goldEach = X.GOLD.each + add('gold.each');
      D.goldenBonus = 1 + D.goldEach * (S.golden + X.GOLD.worth * S.gild.m);
      D.eaten = S.course + X.MEALS.length * S.galaxy; // large things, out of the sky
      D.moonBonus = Math.pow(1.5, S.moons) * Math.pow(1 + add('meal.all'), D.eaten);
      D.touching = !!meal() && D.reach >= moonM();
      const all =
        x('all') * D.wartBonus * D.spawnBonus * D.axoBonus * D.stretchBonus * D.markBonus * D.goldenBonus * D.moonBonus * (D.touching ? 3 : 1);
      D.all = all;

      // each species, with the one rule that makes it itself
      D.clones = Math.floor(((S.toads.clawed || 0) + G('clawed').o) * x('clone.power'));
      D.goliath = 1 + (count('goliath') + G('goliath').m) * 0.02 * x('goliath.power');
      D.toad = {};
      let per = 0,
        store = 0,
        total = 0;
      const allIce = x('all.ice') > 1;
      for (const T of X.TOADS) {
        const id = T.id,
          own = bought(id),
          here = own || S.free[id], // or is there nobody left of it but the giga frog?
          n = here ? count(id) : 0,
          big = G(id),
          copies = big.n && id !== 'clawed' ? D.clones : 0, // where there is a giga frog they have learned what it knows
          crowd = n + big.m + (here ? 0 : copies), // everybody there is of it, whatever has become of them
          one = Math.max(1, crowd);
        let rule = 1;
        if (id === 'peeper') rule = 1 + Math.max(0, one - 1) * 0.01 * x('chorus.power');
        else if (id === 'redeye') rule = D.night ? 3 * x('redeye.night') : 1;
        else if (id === 'bullfrog') rule = 1 + kinds() * 0.08 * x('bull.power');
        else if (id === 'dart') rule = 1 + S.run.odd * 0.04 * x('toxic.power');
        else if (id === 'spadefoot') rule = D.thunder ? 14 * x('spade.rain') : 0.15;
        else if (id === 'glass') rule = 1 + 5 * x('glass.power') * clamp(S.quiet / (180 / x('glass.speed')), 0, 1);
        else if (id === 'flying') rule = 1 + S.run.marks * 0.25 * x('glide.power');
        else if (id === 'purple') rule = unseen || (add('purple.shy') && S.quiet > 10) ? 10 : D.night ? 3 : 0;
        if (S.cheer.left > 0 && S.cheer.id === id) rule *= add('cheer') || 1;
        const plain = T.rate * x('toad.' + id) * rule * x('pond') * (id === 'goliath' ? 1 : D.goliath) * all,
          each = plain * Math.pow(2, steps(own)),
          knows = plain * Math.pow(2, Math.max(steps(own), big.k)),
          giga = big.n ? plain * Math.pow(2, big.k) * big.n * x('giga.power') + copies * (knows - (here ? each : 0)) : 0,
          tot = each * n + giga,
          ice = id === 'wood' ? 2 * x('thaw.power') : allIce ? 2 : 1; // what has been in the ice comes out as more than went in. total and giga are before that
        D.toad[id] = { n, own, free: n - own, each, total: tot, giga, ice, next: nextStep(own), rule };
        total += crowd;
        if (id === 'wood' || allIce) store += tot * ice;
        else per += tot;
      }
      D.total = total + S.axo;
      const her = G('surinam');
      const mothers = bought('surinam'),
        crowds = k => Math.pow(X.BROOD, k);
      D.births = (((mothers ? count('surinam') * crowds(steps(mothers)) : her.n ? D.clones * crowds(her.k) : 0) + her.n * crowds(her.k) * x('giga.power')) / 60) * x('birth.rate');
      D.iceRate = store;
      D.iceMax = (allIce ? 25 : 60) * x('ice.time');
      D.perSec = per;
      D.perSecAll = per + store;
      const ownCane = S.toads.cane || 0;
      D.caneCap = ownCane * 5 * x('cane.cap');
      D.caneRate = ownCane
        ? (0.03 / 60) * x('cane.rate') * (ownCane + (S.free.cane || 0)) * Math.max(0, 1 - (S.free.cane || 0) / (D.caneCap || 1))
        : 0;

      // How much of what the pond makes in a second is in every catch of yours as well. From the first toad on that is a hundredth. 'Eat with
      // the family' puts two in its place, and whatever else you have learned or are wearing comes on top.
      D.share = add('share') + (D.total && !S.up.share1 ? X.SHARE : 0);
      const own = (1 + add('click')) * x('click') * all,
        cut = D.perSecAll * D.share;
      D.click = (own + cut) * x('hand');
      D.clickOn = (own * x('bounce.share') + cut * Math.min(1, 0.2 * x('bounce.share'))) * x('hand');
      D.reflex = add('reflex');
      D.reflexRate = x('no.tongue') === 1 ? D.reflex * D.click : 0;
      D.income = D.perSecAll + D.reflexRate;
      // The same without a hot tongue or a robot. What an ability pays goes by this, or three of them at once would pay for the whole evening.
      D.steady = Math.max(D.perSecAll + (x('no.tongue') === 1 ? ((D.reflex - robot) * D.click) / hot : 0), (D.click / hot) * 1.2);
      D.settled = X.SETTLED + add('settled');
      D.radius = 34 + add('radius');
      D.bounce = Math.floor(add('bounce'));
      D.sweep = add('sweep') > 0;
      D.sweepEvery = 0.24 / x('sweep.speed');
      D.bar = add('bar') > 0;
      D.room = X.ROOM + 2 * D.bounce;
      D.lick1 = X.LICK1 - 0.033 * D.bounce; // a longer lick starts a little lower, because it ends a good deal higher
      D.streakCap = 20 + add('streak.cap');
      D.streakStep = 0.01 + add('streak.step');
      D.streakTime = 1.8 + add('streak.time');
      D.crit = add('crit');
      D.swarm = S.life.caught < 1 ? 1 : S.life.caught < 6 ? 4 : Math.min(44, 10 + add('swarm'));
      D.canCroak = add('croak') > 0;
      D.croakCool = 75 / x('croak.speed');
      D.croakSecs = 12 * x('croak.power');
      D.offRate = (1 + add('off.rate')) * x('off.rate'); // the genes add up, and a king makes it all twice or three times as much
      D.offHours = 12 + add('off.hours');
      D.hatSlots = add('hat.slots');
      D.specialEvery = 100 / x('special.rate'); // it was 95 before two of them could make something, so that the way to the Moon stays as long
      D.specialStay = 13 * x('special.stay');
      D.webSlots = 3 + add('web');
      D.flyTier = clamp(Math.floor(Math.log10(Math.max(1, D.click)) / 3), 0, 8);
      D.toadMul = x('cost.toad') * x('cost');
      D.stretchMul = x('cost.stretch') * x('cost');
      D.upMul = x('cost');
      D.spawnNow = spawnFor(S.life.made);
      D.canMeta = D.spawnNow >= 1;
      D.x = x;
      D.add = add;
      D.turn = (D.turn || 0) + 1; // how often this has been worked out, for whoever wants to know whether it has been again
      if (D.income > S.life.peak) S.life.peak = D.income;
      return D;
    }

    // Everything that has been multiplied in, with who did it: worked out once more with the book open. Only for the page about it.
    function ledger() {
      book = [];
      recalc();
      const b = book;
      book = null;
      return b;
    }

    /* ---------- prices ---------- */
    const row = id => X.TOAD[id],
      base = id =>
        id === 'axolotl'
          ? X.AXOLOTL.cost * D.upMul * Math.pow(X.AXOLOTL.grow, S.axo)
          : row(id).cost * D.toadMul * x('cost.' + id) * Math.pow(row(id).grow, bought(id));
    function toadCost(id, n = 1) {
      const q = row(id),
        a = base(id);
      return Math.ceil(n === 1 ? a : (a * (Math.pow(q.grow, n) - 1)) / (q.grow - 1));
    }
    function toadMax(id) {
      const q = row(id);
      return Math.max(0, Math.floor(Math.log((S.flies * (q.grow - 1)) / base(id) + 1) / Math.log(q.grow) + 1e-9));
    }
    function stretchCost(n = 1) {
      let t = 0;
      for (let i = 0; i < n; i++) {
        const k = S.run.stretch + i;
        t += D.stretchMul * stretchAt(D.stretches + i + 1, k);
      }
      return Math.ceil(t);
    }
    // Past the Moon a stretch gets you less far: from one planet to the next it is always the same number of them, however far apart they are. out: from how far it would
    // be if they were all alike to how far it is. home: the other way round.
    function out(m) {
      if (!(m > LEGS[0])) return m;
      const u = Math.log(m / LEGS[0]) / Math.log(X.WAY.leg),
        i = Math.min(LEGS.length - 1, Math.floor(u));
      return LEGS[i] * Math.pow(i < LEGS.length - 1 ? LEGS[i + 1] / LEGS[i] : X.WAY.leg, u - i);
    }
    // What the nth stretch costs, if so many have been bought. Past the Moon it is a matter of where it gets you (X.ORBIT): on the way to the next one it is counted from
    // how many flies the last one took (S.flung.w), and up to there it is less and less.
    function stretchAt(n, bought) {
      const plain = Math.log10(X.STRETCH.cost) + bought * Math.log10(S.run.terms ? X.STRETCH.grow : X.BEFORE.grow),
        u = Math.log((X.STRETCH.start * Math.pow(D.ratio, n)) / LEGS[0]) / Math.log(X.WAY.leg);
      if (!S.course || !(u > 0)) return Math.pow(10, plain);
      const a = Math.min(S.course, X.ORBIT.legs.length) - 1,
        early = u - a - (1 - orbit()); // so much of a leg before its time
      return Math.pow(10, Math.min(300, Math.max(plain, u < a ? plain + ((S.flung.w - X.ORBIT.back - plain) * u) / a : S.flung.w + X.ORBIT.legs[a].leg * (early > 0 ? early : early * X.ORBIT.slow))));
    }
    function home(m) {
      if (!(m > LEGS[0])) return m;
      let i = 0;
      while (i < LEGS.length - 1 && m >= LEGS[i + 1]) i++;
      return LEGS[0] * Math.pow(X.WAY.leg, i + Math.log(m / LEGS[i]) / Math.log(i < LEGS.length - 1 ? LEGS[i + 1] / LEGS[i] : X.WAY.leg));
    }
    const upCost = u => Math.ceil(u.cost * D.upMul),
      geneCost = (q, lv = S.genes[q.id] || 0) => {
        const c = X.dear(q.cost * Math.pow(q.grow || 1, lv));
        return c > 1e3 ? +c.toPrecision(2) : Math.ceil(c);
      },
      // Genes used to be cheaper. Would all the spawn there has ever been still pay for the ones you have?
      genesKept = () => {
        let c = 0;
        for (const q of X.GENES) for (let i = 0; i < (S.genes[q.id] || 0); i++) c += geneCost(q, i);
        return c <= S.laid;
      };
    const pay = c => {
      if (!(S.flies >= c)) return false;
      S.flies -= c;
      return true;
    };
    // There is a largest number, and whoever has got as far as that has enough.
    const most = n => Math.min(n, 1e300);
    function gain(n) {
      n = most(n);
      S.flies = most(S.flies + n);
      S.run.made = most(S.run.made + n);
      S.life.made = most(S.life.made + n);
    }

    function buyToad(id, n = 1) {
      if (!row(id) || n < 1 || !toadShown(id)) return false;
      const before = bought(id);
      if (!pay(toadCost(id, n))) return false;
      got('toad', id, n);
      if (id === 'axolotl') S.axo += n;
      else S.toads[id] = before + n;
      const first = !S.met[id];
      S.met[id] = 1;
      recalc();
      emit('toad', { id, n, first, before, auto });
      if (id !== 'axolotl' && steps(before + n) > steps(before)) emit('milestone', { id, n: before + n, auto });
      return true;
    }
    function buyStretch(n = 1) {
      let ok = 0;
      for (let i = 0; i < n; i++) {
        if (D.reach >= topMark() || !pay(stretchCost())) break;
        S.run.stretch++;
        ok++;
        recalc();
      }
      if (ok) {
        got('stretch', '');
        emit('stretch', { n: ok, auto });
        checkMarks();
      }
      return ok > 0;
    }
    // What some names on the You page do (names.js). It never takes anything away. True: it has been done. False: it was not needed.
    function wish(what) {
      if (what === 'flies') {
        if (S.flies >= X.WISH) return false;
        S.flies = X.WISH;
        emit('wish', what);
        return true;
      }
      if (what === 'stretch') {
        const to = Math.min(topMark(), PLANETS[PLANETS.length - 1]); // from the Sun on nothing is in the way, and a tongue without an end cannot be counted, or saved
        if (S.flags.adrift || D.reach >= to) return false;
        let n = 0;
        for (let i = stretchesTo(to); D.reach < to; i = 1) {
          S.run.stretch += i;
          n += i;
          recalc();
        }
        emit('stretch', { n, auto });
        checkMarks();
        return true;
      }
      if (what === 'warts') {
        const left = X.ACH.filter(a => !S.ach[a.id]);
        for (const a of left) S.ach[a.id] = 1;
        recalc();
        if (left.length) emit('wish', what);
        return !!left.length;
      }
      if (what === 'giga') return R.armies();
    }
    const noWeather = () => x('never.rain') > 1 || wetPond(); // where it never rains, or never stops, nobody sells you more of it
    // noKeys: there is only a screen to touch, as far as anybody can tell (main.js). What needs a keyboard is not for sale there.
    const upOpen = u => !owned(u) && !u.royal && !(u.keys && g.noKeys) && !(u.who === 'you' && u.id !== 'tesla' && !canLick()) && !(noWeather() && u.fx.length && u.fx.every(f => /^rain\.(rate|len)$/.test(f[0]))) && met(u.need);
    // How many stretches it is from here to somewhere.
    const stretchesTo = m => Math.max(0, Math.ceil(Math.log(home(m) / X.STRETCH.start) / Math.log(D.ratio) - D.stretches - 1e-9));
    function buyUp(id) {
      const u = X.UP[id];
      if (!u || !upOpen(u) || !pay(upCost(u))) return false;
      got('up', id);
      S.up[id] = 1;
      if (u.keep) S.flags['k_' + id] = 1;
      recalc();
      emit('upgrade', u, auto);
      return true;
    }
    // What k more of one kind would really add to the pond: the rules are worked out with them in it, and then without. 0.1 is ten per cent.
    function wouldAdd(id, k) {
      const was = recalc().income, // as it is this very moment
        peak = S.life.peak,
        axo = id === 'axolotl', // who is kept somewhere else, because they stay from life to life
        own = S.toads[id];
      if (axo) S.axo += k;
      else S.toads[id] = (own || 0) + k;
      const now = recalc().income;
      if (axo) S.axo -= k;
      else if (own === undefined) delete S.toads[id];
      else S.toads[id] = own;
      recalc();
      S.life.peak = peak;
      return was > 0 ? now / was - 1 : 0;
    }
    const geneOpen = q => (!q.after || S.life.eclipses > 0) && (!q.from || !q.from.length || q.from.some(f => S.genes[f]));
    function buyGene(id) {
      const q = X.GENE[id];
      if (!q || (S.genes[id] || 0) >= (q.max || 1) || !geneOpen(q)) return false;
      const c = geneCost(q);
      if (S.spawn < c) return false;
      S.spawn -= c;
      S.genes[id] = (S.genes[id] || 0) + 1;
      if (q.hat) {
        giveHat(q.hat);
        S.worn = [q.hat, ...S.worn.filter(free)];
      }
      recalc();
      emit('gene', q);
      return true;
    }
    // Genes can always be taken back in full between lives.
    function refund() {
      S.genes = {};
      S.spawn = S.laid;
      S.worn = S.worn.filter(free);
      S.body = 'you';
      S.me = 0;
      S.pond = 'garden';
      recalc();
      emit('refund');
    }

    // Is a condition met? need: [kind, ...]; a list of lists means all of them.
    function met(n) {
      if (!n) return true;
      if (Array.isArray(n[0])) return n.every(met);
      const [k, a, b] = n;
      switch (k) {
        case 'toad':
          return Math.max(bought(a), G(a).o) >= b; // whoever is part of a giga frog still counts
        case 'total':
          return D.total >= a;
        case 'made':
          return S.run.made >= a;
        case 'caught':
          return S.run.caught >= a;
        case 'settled':
          return S.run.settled >= a;
        case 'metas':
          return S.life.metas >= a;
        case 'up':
          return !!X.UP[a] && owned(X.UP[a]);
        case 'gene':
          return !!S.genes[a];
        case 'kinds':
          return kinds() >= a;
        case 'croaks':
          return S.run.croaks >= a;
        case 'eclipse':
          return S.life.eclipses >= a;
      }
      return false;
    }
    function toadShown(id) {
      const q = row(id);
      if (q.need && !met(q.need)) return false;
      if (bought(id) > 0 || G(id).n || (S.save && S.save.k === 'toad' && S.save.id === id)) return true; // whoever you are saving up for does not leave because a price changes
      return id === 'common' ? S.run.caught >= 3 || S.life.metas > 0 : S.run.made >= q.cost * D.toadMul * 0.4;
    }
    const upgradesOpen = () => X.UPGRADES.filter(upOpen);

    /* ---------- catching by hand ---------- */
    const canLick = () => x('no.tongue') === 1,
      streakMult = () => 1 + Math.min(S.streak.n, D.streakCap) * D.streakStep;
    // Something has gone down: that is one more in a row, and you are a little fuller.
    function chew() {
      const st = S.streak;
      st.n++;
      st.left = D.streakTime;
      if (st.n > S.run.bestStreak) S.run.bestStreak = st.n;
      if (st.n > S.life.bestStreak) S.life.bestStreak = st.n;
      // You fill up by the time you spend eating and not by the fly, so a slow thumb and a fast mouse get there together.
      if (S.flags.bent || S.life.metas) st.full = (st.full || 0) + Math.min(0.6, st.idle === undefined ? 0.6 : st.idle) / (S.life.burps ? X.FILL : 12);
      st.idle = 0;
      return st;
    }
    // One fly, eaten by hand. still: 1 if it was sitting down, 2 if it was upside down after a burp. k: what its place on the tongue is worth.
    function eat(still, bounced, k) {
      const st = chew(),
        crit = Math.random() < D.crit,
        // half a fly is kept for the next one, or a good run would be worth nothing to begin with. Before there is a toad, a fly is a fly
        keep = D.total > 0 || k !== 1,
        rest = keep ? st.rest || 0 : 0,
        v = (bounced ? D.clickOn : D.click) * streakMult() * k * (crit ? 5 : 1) * (still === 2 ? 2 : still ? D.settled : 1) + rest,
        n = Math.max(1, Math.floor(v));
      if (keep) st.rest = Math.max(0, Math.min(1, v - n));
      gain(n);
      st.sum = (st.sum || 0) + n;
      S.run.hand += n;
      S.run.caught++;
      S.life.caught++;
      if (still && still !== 2) {
        S.run.settled++;
        S.life.settled++;
      }
      if (S.life.caught <= 6) touch();
      return { n, streak: st.n, crit, still };
    }
    function catchFly(type, uid, still, bounced) {
      if (!canLick()) return null;
      S.quiet = 0;
      if (type !== 'fly' && uid !== undefined) return catchSpecial(uid, true);
      const r = eat(still, bounced, 1);
      emit('catch', r);
      fill();
      return r;
    }
    // Everything on one long lick is counted together, in the order it stuck.
    function catchString(list) {
      if (!canLick() || !list.length) return null;
      S.quiet = 0;
      let n = 0,
        crit = 0;
      list.forEach((still, i) => {
        const r = eat(still, false, D.lick1 * Math.pow(X.LICKUP, i));
        n += r.n;
        if (r.crit) crit++;
      });
      const best = list.length > (S.life.bestLick || 0),
        r = { n, count: list.length, stills: list.filter(s => s === 1).length, over: list.filter(s => s === 2).length, best, crit, streak: S.streak.n };
      if (best) S.life.bestLick = list.length;
      emit('catch', r);
      fill();
      return r;
    }
    // A mouthful of something too small to be counted. It is worth so many seconds of what the pond makes.
    function mouthful(secs) {
      const n = Math.max(1, Math.round(gift(secs)));
      chew();
      gain(n);
      S.run.hand += n;
      S.quiet = 0;
      fill();
      return n;
    }
    // While something is still stuck to the tongue, the streak is not over.
    const holdStreak = () => {
      if (S.streak.n) S.streak.left = Math.max(S.streak.left, D.streakTime);
      S.quiet = 0;
    };
    // Nor is it while you are paying for something, or while everybody croaks and there is not a fly left in the sky. Neither of those wakes anybody.
    const waitStreak = () => {
      if (S.streak.n) S.streak.left = Math.max(S.streak.left, D.streakTime);
    };
    function fill() {
      const st = S.streak;
      if (!(st.full >= 1)) return;
      st.full = 0;
      S.life.burps = (S.life.burps || 0) + 1;
      emit('full', { n: st.n, burps: S.life.burps });
    }
    // A good streak ends in a burp, and there is always something left in a burp. The longer the streak, the bigger the share.
    function endStreak(loud) {
      const st = S.streak,
        n = st.n,
        pay = n >= X.BURP_AT && (S.flags.bent || S.life.metas) ? Math.max(1, Math.floor((st.sum || 0) * 0.06 * (n / (n + 60)))) : 0; // not on the very first evening: there is a fly to be followed
      st.n = st.left = st.sum = 0;
      if (pay) {
        gain(pay);
        S.life.small = (S.life.small || 0) + 1; // burps, that is. The great ones are counted by themselves
      }
      if (loud) emit('streakEnd', { n, pay });
    }
    function cheer(id) {
      const k = add('cheer');
      if (!k || !D.toad[id] || !D.toad[id].n) return false;
      S.quiet = 0;
      S.cheer = { id, left: 10 };
      touch();
      emit('cheer', id);
      return true;
    }

    /* ---------- odd flies ---------- */
    function spawnSpecial(type) {
      if (!type) {
        const pool = X.SPECIALS.filter(q => met(q.need)),
          w = pool.map(q => q.weight * (S.book[q.id] ? 1 : 2.2));
        let r = Math.random() * w.reduce((a, b) => a + b, 0);
        for (let i = 0; i < pool.length; i++) {
          type = pool[i].id;
          if ((r -= w[i]) <= 0) break;
        }
      }
      const q = X.SPECIAL[type];
      if (!q) return null;
      const stay = (q.stay || 1) * D.specialStay,
        s = { uid: S.uid++, type, left: stay, stay, hp: q.hp || 1, ate: 0 };
      S.specials.push(s);
      emit('special', s);
      return s;
    }
    const seconds = s => Math.max(D.income, D.click * 1.2) * s;
    // What you are given: by an odd fly that pays at once, two that belong together, the one on the wall, midges, nine in a row, a bet, a rock, a parcel. Early in a life it is
    // never more than half of what the life has eaten, or one fly would be worth more than all the others. Late it is more seconds, because a tongue that sweeps catches a good
    // deal more in one than seconds() knows about. The Croak and the abilities are not given, they are yours, and pay what they say.
    const luckier = () => (S.life.eclipses ? X.GIFT.moon : clamp(1 + X.GIFT.more * (S.life.metas - X.GIFT.from), 1, X.GIFT.most)),
      gift = s => Math.min(seconds(s) * luckier(), Math.max(X.GIFT.least, X.GIFT.share * S.run.made));
    function buff(id, secs, plain) {
      S.buffs[id] = Math.max(S.buffs[id] || 0, secs * (plain ? 1 : x('buff.time')));
      touch();
      emit('buff', id);
    }
    function catchSpecial(uid, byHand) {
      const i = S.specials.findIndex(s => s.uid === uid);
      if (i < 0) return null;
      const s = S.specials[i],
        q = X.SPECIAL[s.type];
      if (byHand) {
        S.streak.n++;
        S.streak.left = D.streakTime;
        if (--s.hp > 0) {
          s.left = Math.max(s.left, 4);
          emit('hit', s);
          return null;
        }
      }
      S.specials.splice(i, 1);
      const isNew = !S.book[s.type];
      S.book[s.type] = (S.book[s.type] || 0) + 1;
      S.run.odd++;
      S.life.specials++;
      let n = 0;
      const k = x('special.power') * (byHand ? 1 : 0.5);
      let luck = true;
      if (q.does === 'maybe') luck = Math.random() < 0.5;
      if (q.secs && luck) n += gift(q.secs * k);
      if (q.catches) n += D.click * streakMult() * q.catches * k * luckier();
      if (q.buff) buff(q.buff, q.time * (byHand ? 1 : 0.5));
      if (s.ate) n += s.ate * 3 * k;
      if (q.does === 'toad') {
        const best = X.TOADS.filter(t => (bought(t.id) > 0 || G(t.id).n) && (t.id !== 'purple' || D.toad.purple.total > 0)).pop();
        if (best) {
          S.free[best.id] = (S.free[best.id] || 0) + 1;
          emit('toad', { id: best.id, n: 1, gift: true, before: bought(best.id) });
        }
      }
      if (q.does === 'lift' && D.reach < topMark()) {
        S.run.lift++;
        recalc();
        checkMarks();
      }
      if (q.does === 'warp') {
        const was = S.time;
        S.time = (was + 0.12) % 1;
        if (S.time < was) S.life.days = (S.life.days || 0) + 1;
        if (was < 0.5 && S.time >= 0.5) emit('dusk'); // nobody should miss an evening because they were eating
      }
      n = luck ? Math.max(1, Math.floor(n)) : 0;
      if (n) gain(n);
      if (byHand) S.run.hand += n;
      touch();
      if (kinds() === X.SPECIALS.length) giveHat('top');
      const r = { type: s.type, n, isNew, byHand, luck, streak: S.streak.n };
      emit('odd', r);
      together(s);
      return r;
    }
    // Two that belong together, one soon after the other, make something. Whoever has done that is finished with, and does not do it twice.
    const pairOf = (a, b) => X.PAIRS.find(p => (p.a === a && p.b === b) || (p.a === b && p.b === a));
    let eaten = [];
    const lately = () => (eaten = eaten.filter(q => S.life.secs - q.at < X.TOGETHER));
    function together(s) {
      // if there is a choice, then the one you have not seen before, and after that the one you ate last
      const [q] = lately()
        .map(q => ({ q, p: pairOf(q.type, s.type) }))
        .filter(o => o.p)
        .sort((a, b) => (S.pairs[a.p.id] || 0) - (S.pairs[b.p.id] || 0) || b.q.at - a.q.at);
      if (!q) return eaten.push({ type: s.type, at: S.life.secs });
      const p = q.p,
        r = { id: p.id, pair: p, first: !S.pairs[p.id], n: 0, longer: 0, lift: false };
      eaten = eaten.filter(e => e !== q.q);
      S.pairs[p.id] = (S.pairs[p.id] || 0) + 1;
      if (p.lift && D.reach < topMark()) {
        r.lift = true;
        S.run.lift++;
        recalc();
        checkMarks();
      }
      if (p.longer) {
        r.longer = Math.round(p.longer * x('buff.time'));
        for (const b of p.of) S.buffs[b] = (S.buffs[b] || 0) + r.longer;
      }
      if (!r.lift && !r.longer) {
        r.n = Math.max(1, Math.floor(gift((p.secs || 60) * x('special.power'))));
        gain(r.n);
        S.run.hand += r.n;
      }
      touch();
      emit('pair', r);
    }
    // Susan keeps any odd fly you miss, wrapped, until you want it.
    function wrap(s) {
      if (S.web.length >= D.webSlots) return false;
      const first = !S.flags.susan;
      S.flags.susan = 1;
      const parcel = { type: s.type, ate: s.ate || 0 };
      S.web.push(parcel);
      emit('wrapped', { type: s.type, first, uid: s.uid, parcel });
      return true;
    }
    // While you are out she has time to think about who goes with whom, so there are often two in there that belong together.
    function friend() {
      const list = X.SPECIALS.filter(q => met(q.need) && S.web.some(w => pairOf(w.type, q.id)));
      let r = Math.random() * list.reduce((a, q) => a + q.weight, 0);
      return Math.random() < 0.6 && list.length ? (list.find(q => (r -= q.weight) <= 0) || list[0]).id : '';
    }
    // You can also ask her to get you one that is still about, if she has the room.
    function fetch(uid) {
      const i = S.specials.findIndex(s => s.uid === uid);
      if (i < 0 || S.web.length >= D.webSlots) return false;
      S.quiet = 0;
      return wrap(S.specials.splice(i, 1)[0]);
    }
    function unwrap(i) {
      const w = S.web[i];
      if (!w) return null;
      S.web.splice(i, 1);
      // What a dragonfly ate in another life would buy this whole pond, so no more of it has kept than the pond makes in a minute.
      const s = { uid: S.uid++, type: w.type, left: 1, stay: 1, hp: 1, ate: Math.min(w.ate || 0, seconds(60)) };
      S.specials.push(s);
      S.quiet = 0;
      return catchSpecial(s.uid, true);
    }
    // A fly has landed on the wrong side of the glass.
    function wall() {
      const n = Math.max(20, Math.floor(gift(X.WALL.secs)));
      gain(n);
      S.life.wall++;
      S.quiet = 0;
      if (S.life.wall >= 5) giveHat('boot');
      emit('wall', n);
      return n;
    }

    /* ---------- what turns up for whoever is there ---------- */
    // The page shows these and tools/bot.js takes them. When they come is said here and nowhere else, so that both play the same game.
    const within = ([a, b]) => a + Math.random() * (b - a);
    // Is there a fly on the wall now? It goes by the time you have spent here, whichever life it is, and on from where it was the next time you look in.
    // free: could one land there just now? If not, it waits.
    function toWall(free) {
      const L = S.life;
      if (L.caught < X.WALL.caught || !(L.secs > X.WALL.after)) return false;
      if (!S.flags.wallAt) S.flags.wallAt = L.secs + (L.wall ? within(X.WALL.every) : X.WALL.first);
      else if (L.secs > S.flags.wallAt && free) {
        S.flags.wallAt = 0;
        return true;
      }
      return false;
    }
    // Somebody is catching, so nine of them may come over. And: is there anybody here who would bet?
    const mayPast = () => S.quiet < 5 && D.sweep && canLick() && S.life.caught > X.PASTS.caught,
      mayBet = () => S.life.caught >= X.BETS.caught && D.total >= X.BETS.toads;
    // Nobody should have to wait for the first golden fly, or for the first rain.
    function firsts() {
      if (!S.flags.gold1 && S.run.secs > X.FIRST.gold && S.life.caught >= X.FIRST.caught) {
        S.flags.gold1 = 1;
        if (!S.specials.length) spawnSpecial('gold');
      }
      if (!S.flags.rain && S.run.secs > X.FIRST.rain && S.life.metas === 0) rain(X.FIRST.wet);
    }
    function parcel() {
      const n = Math.max(X.PARCEL.least, Math.floor(gift(X.PARCEL.secs)));
      gain(n);
      return n;
    }

    /* ---------- the croak, the thaw, the rain ---------- */
    // self: nobody pressed anything. It just came out.
    function croak(self) {
      if (!D.canCroak || S.croak > 0) return false;
      const n = Math.max(1, Math.floor(seconds(D.croakSecs) + D.click * D.swarm * x('croak.power')));
      gain(n);
      waitStreak();
      S.croak = D.croakCool;
      S.run.croaks++;
      S.life.croaks++;
      const cold = add('croak.thaw') ? thaw(true) : 0; // it is all one noise, so it is only announced once
      if (add('croak.wake')) buff('awake', add('croak.wake'), true);
      emit('croak', { n, cold, auto: self === true });
      return true;
    }
    function thaw(quietly) {
      const n = Math.floor(S.ice);
      S.iceT = 0;
      if (n < 1) return 0;
      S.ice = 0;
      gain(n);
      S.life.thaws++;
      if (!quietly) emit('thaw', { n });
      return n;
    }
    function rain(secs) {
      S.rain.left = secs || 40 * x('rain.len');
      S.life.rains++;
      const first = !S.flags.rain;
      S.flags.rain = 1;
      touch();
      emit('rain', { first });
    }

    /* ---------- height ---------- */
    // What there is to eat next, and whether it is there: for a moment after the last one the sky is empty, and the Earth has to wait until the golden toads are one.
    const upNext = () => X.MEALS[S.course] || null,
      dark = () => S.course >= X.MEALS.length - 1, // the Sun is gone, and it stays night
      meal = () => (S.flags.adrift ? null : dark() ? (S.gild.lv > S.galaxy ? upNext() : null) : S.flags.moonless ? null : upNext()),
      // 1 when it has only just turned up, 0 when it has come round, and after that a little less than nothing
      orbit = () => {
        const k = S.flags.moonless && !dark() ? 1 : 1 - (Math.max(0, S.life.secs - S.flung.at) * x('orbit.speed')) / leg().secs;
        return k > 0 ? k : Math.max(-X.ORBIT.most, k * X.ORBIT.slow);
      },
      leg = () => X.ORBIT.legs[Math.min(Math.max(S.course, 1), X.ORBIT.legs.length) - 1],
      heavyNow = () => {
        if (!S.course) return Math.min(1e290, X.MOON_FLIES * Math.pow(X.DEEPER, S.galaxy));
        const { least } = X.ORBIT;
        return Math.pow(10, Math.min(300, Math.max(S.flung.w, Math.log10(X.MOON_FLIES)) + least + (leg().pull - least) * orbit()));
      },
      moonM = () => (upNext() || X.MEALS[0]).m,
      moonW = () => heavyNow() * x('moon.light'),
      topMark = () => PLANETS[S.course] || Infinity; // you cannot stretch past the next one until you have dealt with it. When the planets are gone nothing is in the way
    const LADDER = X.MARKS.filter(m => m.id !== 'moon').concat(X.FAR, X.BEYOND);
    function checkMarks() {
      while (S.run.marks < LADDER.length) {
        const m = LADDER[S.run.marks];
        if (D.reach < m.m) break;
        S.run.marks++;
        const first = !S.marks[m.id];
        S.marks[m.id] = 1;
        recalc();
        emit('mark', { mark: m, first, auto });
      }
      if (S.mum && !S.flags.passed && D.reach > S.mum.best && D.reach > 0.2) {
        S.flags.passed = 1;
        emit('passed', S.mum.best);
      }
      if (D.reach > S.life.best) S.life.best = D.reach;
      const P = X.POND[S.pond];
      for (let i = S.stars[P.id] || 0; i < P.stars.length; i++) {
        if (D.reach < P.stars[i].m) break;
        S.stars[P.id] = i + 1;
        if (P.stars[i].hat) giveHat(P.stars[i].hat);
        recalc();
        emit('star', { pond: P, i });
      }
      const q = meal();
      if (q && D.reach >= moonM() && S.flags.touch !== S.life.eclipses + 1) {
        S.flags.touch = S.life.eclipses + 1;
        recalc();
        emit('touch', q);
      }
      if (q && isReady() && S.flags.ready !== S.life.eclipses + 1) {
        S.flags.ready = S.life.eclipses + 1;
        emit('ready', q);
      }
    }
    const isReady = () => !!meal() && D.reach >= moonM() && S.run.made >= moonW(); // long enough, and heavy enough, or pulling would only lift you up
    // Whatever it is, it is gone from the sky, what it does stays for good, and golden toads come. How many of them is what this gives back; false if it cannot be done yet.
    function dine() {
      if (!isReady()) return false;
      const q = meal();
      S.flung = { at: S.life.secs, m: Math.min(290, Math.log10(moonM())), w: Math.min(290, Math.log10(heavyNow())) }; // the next one is measured from this one
      S.life.eclipses++;
      S.meals[q.id] = (S.meals[q.id] || 0) + 1;
      S.course++;
      S.golden += q.gold;
      S.flags.moonless = 1;
      if (S.act.left > 0) S.act = { id: '', left: 0, next: 300 };
      if (q.id === 'moon') {
        S.marks.moon = 1;
        giveHat('bowl');
      }
      if (q.id === 'earth') S.flags.adrift = 1; // there is no pond any more
      recalc();
      emit('eclipse', { golden: q.gold, meal: q });
      return q.gold;
    }
    // The next one turns up. What you have grown by in the meantime does not count.
    function arrives() {
      const q = upNext();
      if (!q || S.flags.adrift || S.flags.came === S.life.eclipses + 1 || !S.course) return;
      if (dark() ? S.gild.lv <= S.galaxy : S.life.secs - S.flung.at < X.ORBIT.gap) return;
      S.flags.came = S.life.eclipses + 1;
      if (!dark()) S.flags.moonless = 0;
      S.flung.at = S.life.secs;
      S.flung.w = Math.min(290, Math.max(S.flung.w, Math.log10(S.run.made + 1)));
      recalc();
      emit('arrives', q);
      checkMarks();
    }
    // New game plus. In your stomach everything has started going round everything else, there is an Earth in it, and on that a pond. You go in, as an egg.
    // What you are and what you have been given comes along: hats, warts, rares, golden toads and the giga golden frog, what you have eaten, what you have licked.
    // Flies, toads, axolotls, improvements, spawn and genes do not. Afterwards it is as if somebody had called metamorphose().
    function enter() {
      if (!S.flags.adrift) return false;
      S.galaxy++;
      S.course = 0;
      S.flung = { at: S.life.secs, m: 0, w: 0 };
      for (const k of ['adrift', 'moonless', 'came', 'touch', 'ready']) delete S.flags[k];
      S.life.before = (S.life.before || 0) + S.life.made;
      S.life.made = 0;
      S.based = 0;
      S.terms = 1;
      S.spawn = S.laid = 0;
      S.genes = {};
      S.axo = 0;
      S.bodies[S.body] = 1;
      S.mum = { body: S.body, hats: S.worn.slice(), best: D.reach };
      afresh();
      emit('galaxy', { n: S.galaxy });
      return true;
    }
    // A hundred golden toads become one giga golden frog. It takes exactly as many as it needs, and leaves the others where they are.
    const goldNeed = () => X.GOLD.need;
    function gild() {
      const n = goldNeed();
      if (S.golden < n) return false;
      S.golden -= n;
      S.gild.m += n;
      S.gild.lv++;
      recalc();
      emit('gilded', { n, lv: S.gild.lv, first: S.gild.lv === 1 });
      return true;
    }
    function giveHat(id) {
      if (S.hats[id]) return false;
      S.hats[id] = 1;
      if (free(id)) S.worn.push(id); // it needs no room, so it is on your head at once
      emit('hat', X.HAT[id]);
      return true;
    }
    const free = h => !!X.HAT[h] && !!X.HAT[h].free;
    // As many hats as there is room for, the oldest goes first. One that takes up no room is never in the way.
    function squeeze() {
      while (S.worn.filter(h => !free(h)).length > D.hatSlots) S.worn.splice(S.worn.findIndex(h => !free(h)), 1);
    }
    // Hats are for life: what you hatch in stays on until you are an egg again. Or one would put on the cone to buy toads, and the bobble hat to go to bed.
    function wear(id, onHead) {
      if (!S.flags.egg) return false;
      S.worn = S.worn.filter(h => h !== id);
      if (onHead && S.hats[id]) {
        S.worn.push(id);
        squeeze();
      }
      recalc();
      emit('wear');
      return true;
    }

    /* ---------- the king, and a little later the queen ---------- */
    // How far this life has come, seen from this life: what a new one would pay, against all the spawn there ever was.
    const ripe = () => (S.laid ? ((worth(S.life.made) - S.based) * x('spawn')) / S.laid : (S.run.made / terms().at));
    // The queen waits for the second life: one new idea at a time. And for the king to have had some time to himself.
    const wanted = () =>
      S.run.court ? '' : !S.run.king ? 'king' : !S.run.queen && S.life.metas > 0 && S.run.secs - S.run.since >= X.RIPE.after ? 'queen' : '';
    const late = who => ripe() >= X.RIPE[who === 'king' && !S.life.metas ? 'first' : who];
    // Nobody offers what would be no gift here: a tongue that you have not got, or rain where it never comes, or never stops.
    const THERE = {
      croak: () => D.canCroak,
      tongue: canLick,
      stretch: () => D.reach < topMark(),
      rain: () => !X.POND[S.pond].fx.some(f => /^(never|always)\.rain$/.test(f[0]))
    };
    const suits = (q, who) => (!q.only || q.only === who) && (!X.TOAD[q.id] || !!S.met[q.id]) && (!q.needs || THERE[q.needs]());
    // Three of all who are suited, drawn by lot. One time in two, one of the three queens is of the king's own kind.
    function contenders(who) {
      const all = X.ROYALS.filter(q => suits(q, who)).map(q => q.id),
        out = [];
      if (who === 'queen' && all.includes(S.run.king) && Math.random() < 0.5) out.push(...all.splice(all.indexOf(S.run.king), 1));
      while (out.length < 3 && all.length) out.push(...all.splice(Math.floor(Math.random() * all.length), 1));
      return out.sort(() => Math.random() - 0.5);
    }
    function court() {
      const who = wanted();
      if (!who || !late(who)) return;
      const ids = contenders(who);
      if (ids.length < 3) return; // then they wait until you know somebody else
      S.run.court = { who, ids };
      emit('court', S.run.court);
    }
    function crown(id) {
      const o = S.run.court,
        q = X.ROYAL[id];
      if (!o || !q || !o.ids.includes(id)) return false;
      S.run[o.who] = id;
      S.run.court = null;
      S.run.since = S.run.secs;
      S.life[o.who + 's'] = (S.life[o.who + 's'] || 0) + 1;
      if (q.up) S.up[q.up] = 1;
      if (q.now) for (const T of X.TOADS) if (bought(T.id)) S.free[T.id] = (S.free[T.id] || 0) + q.now;
      // Whatever they are good at begins now, and not when it would have been due.
      if (q.odd) S.nextSpecial = Math.min(S.nextSpecial, q.odd);
      S.run.brings = q.brings || '';
      if (q.meal) S.stork = q.meal;
      if (q.croak) S.croak = 0;
      recalc();
      emit('crowned', { who: o.who, id, couple: D.couple });
      return true;
    }

    /* ---------- metamorphosis ---------- */
    // Spawn is paid on every fly you have ever eaten, less what has been paid already, so only going further than before is worth anything.
    const terms = () => (S.terms ? { at: X.META_AT, k: X.SPAWN.k } : X.BEFORE);
    const worth = made => (made < terms().at ? 0 : terms().k * Math.pow(made / terms().at, X.SPAWN.pow));
    const spawnFor = made => Math.max(0, Math.floor((worth(made) - S.based) * x('spawn')));
    // Flies ever eaten to get that much. Below that (META_AT) there is none at all, however little is asked for.
    const madeFor = spawn => terms().at * Math.max(1, Math.pow((spawn / x('spawn') + S.based) / terms().k, 1 / X.SPAWN.pow));
    function metamorphose() {
      recalc();
      if (!D.canMeta) return false;
      const got = D.spawnNow,
        secs = S.run.secs;
      S.based = worth(S.life.made);
      S.spawn += got;
      S.laid += got;
      S.life.metas++;
      S.bodies[S.body] = 1;
      S.mum = { body: S.body, hats: S.worn.slice(), best: D.reach };
      if (!S.life.fastest || secs < S.life.fastest) S.life.fastest = secs;
      afresh();
      emit('meta', { got, secs });
      return got;
    }
    // Everything that does not outlast a life.
    function afresh() {
      S.flags.passed = 0;
      S.run = freshRun();
      S.flies = 0;
      S.toads = {};
      S.free = {};
      S.young = 0;
      S.up = {};
      S.buffs = {};
      S.specials = [];
      eaten = [];
      S.acc = {};
      S.ice = 0;
      S.iceT = 0;
      S.croak = 0;
      S.streak = { n: 0, left: 0 };
      S.cheer = { id: '', left: 0 };
      S.act = { id: '', left: 0, next: (S.flags.acts || 0) < X.ACTS.length ? 45 : 300 };
      S.save = null;
      S.stork = 150;
      S.nextSpecial = 40;
      S.time = 0.33;
      S.rain = { left: 0, next: 200 };
      R.meta();
      recalc();
    }
    // Hatch: choose what to be and where, then start with whatever the Gene Pool gives you. me: one of your rares, if you want to be that.
    function hatch(body, pond, me) {
      const r = me ? R.of(me) : null;
      S.me = r ? r.u : 0;
      if (r) {
        S.lead = S.lead.filter(u => u !== r.u); // nobody is in two places
        body = X.BODY[r.k] ? r.k : 'you'; // a common toad is what you are anyway
      }
      if (body && X.BODY[body]) S.body = body;
      if (pond && X.POND[pond]) S.pond = pond;
      recalc();
      squeeze();
      S.lead = S.lead.slice(0, D.leadSlots); // whoever has no place in this life
      S.toads.common = 1 + Math.floor(add('start.common'));
      S.met.common = 1;
      const f = add('start.flies') * x('start.flies');
      if (f) S.flies += f;
      S.run.lift += Math.floor(add('start.stretch') + add('meal.stretch') * D.eaten);
      recalc();
      checkMarks();
      emit('hatch');
    }

    /* ---------- time ---------- */
    function tick(dt, off = 1) {
      S.run.secs += dt;
      S.life.secs += dt;
      S.quiet += dt;
      since += dt;
      if (dirty || since > 0.25) {
        since = 0;
        recalc();
      }
      const loud = off === 1 && !unseen;
      const was = isNight(),
        clock = S.time;
      S.time = (S.time + (dt / X.DAY) * (was ? 1 / x('night.len') : S.flags.night ? 1 : 0.26)) % 1;
      if (S.time < clock) S.life.days = (S.life.days || 0) + 1; // it is morning
      if (loud && clock < 0.5 && S.time >= 0.5) emit('dusk');
      if (isNight() !== was) {
        const first = !S.flags.night;
        if (!was) {
          S.flags.night = 1;
          S.life.nights++;
        }
        recalc();
        if (x('always.night') === 1) emit(was ? 'day' : 'night', { first });
      }
      if (S.rain.left > 0) {
        if ((S.rain.left -= dt) <= 0) {
          S.rain.left = 0;
          S.rain.next = (240 / x('rain.rate')) * (0.7 + Math.random() * 0.6);
          touch();
          emit('dry');
        }
      } else if (D.total > 0 && x('never.rain') === 1 && !wetPond() && (S.rain.next -= dt) <= 0) rain();
      for (const b in S.buffs)
        if ((S.buffs[b] -= dt) <= 0) {
          delete S.buffs[b];
          touch();
          emit('buffEnd', b);
        }
      if (S.cheer.left > 0 && (S.cheer.left -= dt) <= 0) {
        S.cheer.left = 0;
        touch();
      }
      // a full stomach keeps for a little while, so there is time to go to the shop
      if ((S.streak.idle = (S.streak.idle || 0) + dt) > 6 && S.streak.full) S.streak.full = Math.max(0, S.streak.full - dt / 20);
      if (S.streak.left > 0 && !(S.buffs.dance > 0) && (S.streak.left -= dt) <= 0) endStreak(loud);
      if (S.croak > 0 && (S.croak = Math.max(0, S.croak - dt)) === 0) emit('croakReady');
      // production, in whole flies
      const allIce = x('all.ice') > 1;
      let cold = 0;
      for (const q of X.TOADS) {
        const d = D.toad[q.id];
        if (!d.total) continue;
        if (q.id === 'wood' || allIce) {
          cold = D.iceRate;
          continue;
        }
        const a = (S.acc[q.id] || 0) + d.total * dt * off,
          w = Math.floor(a);
        S.acc[q.id] = a - w;
        if (w) {
          gain(w);
          if (loud) emit('lick', { id: q.id, n: w });
        }
      }
      if (cold) {
        S.ice = Math.min(cold * D.iceMax * off, S.ice + cold * dt * off);
        if ((S.iceT += dt) >= D.iceMax) thaw(!loud);
      }
      if (D.reflex && canLick()) {
        const a = (S.acc.you || 0) + D.reflex * dt * off,
          k = Math.floor(a);
        S.acc.you = a - k;
        if (k) {
          const n = Math.max(k, Math.floor(k * D.click));
          gain(n);
          if (loud) emit('lick', { id: 'you', n });
        }
      }
      if (D.births) {
        const a = (S.acc.born || 0) + D.births * (unseen && alone >= X.ALONE.full ? X.ALONE.slow : 1) * dt,
          w = Math.floor(a);
        S.acc.born = a - w;
        if (w) {
          S.young = (S.young || 0) + w;
          S.free.common = (S.free.common || 0) + w; // late in a life there are some in every picture. It is all worked out again in a moment anyway
          S.run.births += w;
          S.life.births += w;
          if (loud) emit('born', w);
        }
      }
      if (D.caneRate) {
        const a = (S.acc.cane || 0) + D.caneRate * dt,
          w = Math.floor(a);
        S.acc.cane = a - w;
        if (w) {
          S.free.cane = Math.max(S.free.cane || 0, Math.min(D.caneCap, (S.free.cane || 0) + w));
        }
      }
      if (add('nursery')) {
        let id = '';
        for (const q of X.TOADS) {
          const k = 'new ' + q.id,
            a = (S.acc[k] || 0) + add('nursery') * bought(q.id) * dt,
            room = bought(q.id) * add('nursery.room') - (S.run.joined[q.id] || 0), // or there would be thousands by the morning
            w = Math.min(Math.floor(a), room);
          S.acc[k] = a % 1;
          if (w < 1) continue;
          S.free[q.id] = (S.free[q.id] || 0) + w;
          S.run.joined[q.id] = (S.run.joined[q.id] || 0) + w;
          if (!id || Math.random() < 0.5) id = q.id;
          touch();
        }
        if (id && loud) emit('joined', id); // one of them will do
      }
      if (add('stork') && (S.stork -= dt) <= 0) {
        S.stork = 120 + Math.random() * 80;
        const list = X.TOADS.filter(q => {
          const n = bought(q.id);
          return n > 3 && steps(n - 1) === steps(n);
        });
        if (list.length) {
          const q = list[Math.floor(Math.random() * list.length)];
          S.toads[q.id]--;
          S.run.eaten++;
          S.life.eaten++;
          touch();
          if (loud) emit('stork', q.id);
        }
      }
      R.tick(dt, off);
      // odd flies come and go
      if (off === 1 && (S.nextSpecial -= dt) <= 0) {
        S.nextSpecial = D.specialEvery * (0.6 + Math.random() * 0.8);
        if (S.life.caught >= 30 && S.specials.length < 4) spawnSpecial(unseen ? friend() : S.run.brings);
        S.run.brings = '';
      }
      for (let i = S.specials.length - 1; i >= 0; i--) {
        const s = S.specials[i];
        if (X.SPECIAL[s.type].does === 'hoard') s.ate += D.income * 0.12 * dt;
        if ((s.left -= dt) <= 0) {
          S.specials.splice(i, 1);
          if (!wrap(s)) emit('gone', s);
        }
      }
      const act = S.act;
      if (act.left > 0) {
        if ((act.left -= dt) <= 0) {
          act.left = 0;
          // until you have seen all five they come one after another, and from then on only now and then
          act.next = (S.flags.acts || 0) < X.ACTS.length ? 70 + Math.random() * 50 : 700 + Math.random() * 500;
          touch();
          emit('actEnd', act.id);
        }
      } else if (off === 1 && !!meal() && (S.course ? !!meal().act : !D.touching) && D.reach >= X.MARK.moonwide.m && (act.next -= dt) <= 0) {
        let n = (S.flags.acts = (S.flags.acts || 0) + 1);
        const own = S.course ? meal().act : null; // each of the others has only one idea, and it is its own
        if (!own && X.ACTS[(n - 1) % X.ACTS.length].does === 'rain' && x('never.rain') > 1) n = ++S.flags.acts; // no cloud can do anything about a desert
        const q = own ? { ...X.ACT[own.id], say: own.say } : X.ACTS[(n - 1) % X.ACTS.length];
        act.id = q.id;
        act.left = q.time;
        if (q.does === 'rain' && x('never.rain') === 1) rain(30);
        if (q.does === 'croak') S.croak = 0;
        if (q.does === 'rock') {
          gain(Math.floor(gift(120)));
          buff('awake', 20, true);
        }
        if (q.does === 'dark') for (let i = 0; i < 3; i++) spawnSpecial('fire');
        touch();
        emit('act', { act: q, first: n <= X.ACTS.length });
      }
      if (S.save) saveUp();
      if ((autoT += dt) > 0.5) {
        autoT = 0;
        autobuy();
      }
      if ((achT += dt) > 1) {
        achT = 0;
        if (loud) arrives();
        checkMarks();
        checkAch(loud);
        // Enough golden toads for another go. It is said again whenever the pond is opened, until you have been to look: they have waited long enough.
        if (loud && S.golden >= goldNeed() && S.gild.told <= S.gild.lv && asked !== S.gild.lv) {
          asked = S.gild.lv;
          emit('gildable', { n: S.golden, need: goldNeed(), lv: S.gild.lv });
        }
        court();
        if (S.life.caught >= 250) giveHat('propeller');
        if (S.life.bestStreak >= 500) giveHat('mushroom');
        if (loud && S.quiet >= 600) giveHat('snail');
        if (S.life.pets >= 100) giveHat('toad');
      }
    }
    /* ---------- what is bought without you ---------- */
    const KINDS = ['toads', 'stretch', 'up'],
      knows = k => add('auto.' + k) > 0,
      wants = k => knows(k) && S.auto[k] !== 0;
    const instincts = () => KINDS.filter(knows); // the ones that go shopping. The one that croaks does not
    // Is this kind bought by itself? Without a kind: is anything? The switches in the shop and in the settings show this and nothing else.
    const buying = k => !S.auto.off && (k ? wants(k) : KINDS.some(wants));
    // Without a kind it is the big switch, which remembers what was on. While that is off, so is everything under it, so whoever
    // switches one of them on then means that one, and not the others as well.
    function setBuying(k, on) {
      if (!k) {
        if (on && !KINDS.some(wants)) for (const q of instincts()) S.auto[q] = 1;
        S.auto.off = on ? 0 : 1;
      } else if (on && S.auto.off) {
        for (const q of instincts()) S.auto[q] = q === k ? 1 : 0;
        S.auto.off = 0;
      } else if (!S.auto.off) S.auto[k] = on ? 1 : 0;
    }
    // Saving up: one thing you have set your heart on. Until you have it nobody buys anything else by themselves, and the moment
    // there is enough for it, it is yours. You asked for that one yourself, so it comes whether the big switch is on or off.
    function goalCost(q = S.save) {
      if (!q) return 0;
      if (q.k === 'up') return X.UP[q.id] && upOpen(X.UP[q.id]) ? upCost(X.UP[q.id]) : 0;
      if (q.k === 'toad') return row(q.id) && toadShown(q.id) ? toadCost(q.id, q.n) : 0;
      return q.k === 'stretch' && D.reach < topMark() ? stretchCost() : 0;
    }
    function saveFor(k, id = '', n = 1) {
      const q = { k, id, n: k === 'toad' ? Math.max(1, Math.floor(n) || 1) : 1 };
      if (!instincts().length || !goalCost(q)) return false;
      S.save = q;
      return true;
    }
    const stopSaving = () => (S.save = null);
    // It has been bought, by whoever it was. If that was only some of them, you go on saving for the rest.
    function got(k, id, n = 1) {
      const q = S.save;
      if (!auto) waitStreak(); // a hand that is paying cannot catch anything
      if (q && q.k === k && q.id === id) S.save = q.n > n ? { ...q, n: q.n - n } : null;
    }
    function saveUp() {
      const q = S.save,
        c = goalCost(q);
      if (c && S.flies < c) return;
      auto = unseen; // if you are there, it is as good as having pressed the button
      const ok = !!c && (q.k === 'up' ? buyUp(q.id) : q.k === 'toad' ? buyToad(q.id, q.n) : buyStretch());
      auto = false;
      S.save = null; // and if it is no longer for sale, there is nothing to save up for
      if (ok) emit('saved', { ...q, cost: c, unseen });
    }
    // The instincts. Each has one rule: toads that cost under a fifth of your flies, stretches under a third, upgrades under a half.
    function autobuy() {
      const on = k => !S.save && buying(k);
      auto = true;
      if (on('up')) for (const u of upgradesOpen()) if (upCost(u) <= S.flies * 0.5) buyUp(u.id);
      if (on('stretch')) for (let i = 0; i < 20 && stretchCost() <= S.flies * 0.34; i++) if (!buyStretch()) break;
      if (on('toads'))
        for (let i = X.TOADS.length - 1; i >= 0; i--) {
          const id = X.TOADS[i].id;
          if (!toadShown(id)) continue;
          for (let k = 0; k < 12 && toadCost(id) <= S.flies * 0.2; k++) buyToad(id);
        }
      auto = false;
      if (wants('croak') && !S.croak) croak(true);
    }
    function checkAch(loud) {
      for (const a of X.ACH || [])
        if (!S.ach[a.id] && a.when(S, D, g)) {
          S.ach[a.id] = 1;
          touch();
          emit('ach', a, loud);
        }
    }

    // Time nobody was watching: the same rules in bigger steps, up to a limit. Purple frogs come out.
    function away(secs) {
      const t = clamp(secs, 0, D.offHours * 3600),
        had = S.flies,
        made = S.run.made,
        born = S.run.births,
        eaten = S.run.eaten || 0,
        n = clamp(Math.ceil(t / 5), 1, 3000),
        dt = t / n;
      for (const s of S.specials.splice(0)) wrap(s);
      const left = {};
      for (const b in S.buffs) if (S.buffs[b] > secs) left[b] = S.buffs[b] - secs;
      unseen = true;
      S.buffs = {};
      recalc();
      const rate = D.offRate;
      for (let i = 0; i < n; i++) {
        alone = i * dt;
        tick(dt, rate);
      }
      unseen = false;
      for (let i = 0; i < Math.floor(t / 900) && S.life.caught >= 30; i++) {
        const s = spawnSpecial(friend());
        S.specials = [];
        if (!s || !wrap(s)) break;
      }
      S.life.away += secs;
      if (secs > S.life.longest) S.life.longest = secs;
      S.specials = [];
      S.buffs = left;
      recalc();
      return { secs, counted: t, flies: S.run.made - made, spent: Math.max(0, had + S.run.made - made - S.flies), more: Math.max(0, S.flies - had), born: S.run.births - born, eaten: (S.run.eaten || 0) - eaten };
    }

    const R = TE.rares.rules({ S, D, x, add, apply, gain, pay, seconds, buff, emit, touch, bought, steps, rain, spawnSpecial, recalc, away: () => unseen });
    g.rares = R;
    Object.assign(g, {
      recalc,
      ledger,
      tick,
      away,
      met,
      count,
      bought,
      steps,
      nextStep,
      toTwice,
      toadCost,
      toadMax,
      stretchCost,
      wish,
      stretchesTo,
      upCost,
      geneCost,
      genesKept,
      geneOpen,
      toadShown,
      upgradesOpen,
      buyToad,
      wouldAdd,
      buyStretch,
      buyUp,
      buyGene,
      instincts,
      buying,
      setBuying,
      saveFor,
      stopSaving,
      goalCost,
      refund,
      catchFly,
      // so many seconds of what the pond makes, given at once
      bonus: s => {
        const n = Math.max(1, Math.floor(gift(s)));
        gain(n);
        return n;
      },
      catchString,
      mouthful,
      holdStreak,
      waitStreak,
      catchSpecial,
      canLick,
      cheer,
      streakMult,
      spawnSpecial,
      buff,
      wall,
      toWall,
      mayPast,
      mayBet,
      firsts,
      parcel,
      gift,
      croak,
      thaw,
      rain,
      giveHat,
      wear,
      spawnFor,
      madeFor,
      worth,
      wrap,
      unwrap,
      fetch,
      pairOf,
      lately,
      moonM,
      meal,
      upNext,
      dark,
      coming: () => !!meal() && S.course > 0 && !dark() && orbit() > 0, // it is still coming round
      moonW,
      isReady,
      enter,
      ladder: LADDER,
      metamorphose,
      crown,
      contenders,
      ripe,
      hatch,
      eat: dine,
      gild,
      goldNeed,
      giant: G,
      seconds,
      gain,
      checkMarks,
      checkAch,
      isNight,
      kinds,
      touch
    });
    // The log and the stork used to be for sale. Whoever had bought one has him still: he is the king of that life.
    if (!X.ROYAL[S.run.king]) S.run.king = (X.ROYALS.find(q => q.up && S.up[q.up]) || { id: '' }).id;
    if (!X.ROYAL[S.run.queen]) S.run.queen = '';
    for (const q of X.ROYALS) if (q.up && q.id !== S.run.king) delete S.up[q.up]; // there is only one king, also if you have bought another one where they were still for sale
    if (typeof S.run.joined !== 'object' || !S.run.joined) S.run.joined = {};
    const o = S.run.court;
    if (o && !(/^(king|queen)$/.test(o.who) && !S.run[o.who] && Array.isArray(o.ids) && o.ids.length && o.ids.every(id => X.ROYAL[id]))) S.run.court = null;
    recalc();
    if (S.save && !saveFor(S.save.k, S.save.id, S.save.n)) S.save = null; // whatever was saved, it has to be something that can be had here
    R.wake();
    return g;
  }

  function merge(base, saved) {
    for (const k in saved) {
      const v = saved[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) merge(base[k], v);
      else if (v !== undefined && v !== null) base[k] = v;
    }
    return base;
  }

  /* ---------- saves as text ---------- */
  function toText(s) {
    const b = new TextEncoder().encode(JSON.stringify(s));
    let t = '';
    for (const n of b) t += String.fromCharCode(n);
    return 'TOAD1.' + btoa(t);
  }
  function fromText(t) {
    t = String(t).replace(/\s+/g, '');
    if (!t.startsWith('TOAD1.')) throw new Error('not a save');
    const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(6)), c => c.charCodeAt(0))));
    if (!sound(s)) throw new Error('not a save');
    return s;
  }
  // Is this a save we can trust? Anything damaged is refused, never half-loaded.
  function sound(s) {
    return !!(
      s &&
      s.v === 1 &&
      [s.life, s.run, s.toads].every(q => q && typeof q === 'object') &&
      typeof s.flies === 'number' &&
      isFinite(s.flies) &&
      s.flies >= 0 &&
      isFinite(s.life.made) &&
      typeof s.last === 'number'
    );
  }

  // How much is to be written on the pond (Settings): 0 all of it, 1 the same in small, 2 only what somebody who knows the game still needs.
  const wordy = set => (set && (set.words === 1 || set.words === 2) ? set.words : 0);

  Object.assign(TE, { createGame, freshState, saveText: toText, loadText: fromText, soundSave: sound, wordy });
})(typeof window !== 'undefined' ? window : globalThis);
