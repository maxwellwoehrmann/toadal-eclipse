/* Toadal Eclipse: the ones there is only one of.
   The box, the rare frogs that come out of it, their eggs, who is in charge, the giga frogs, and what all of them can do.
   Tables first, rules after. No drawing and no page here, so like core.js it also runs without a screen. core.js calls rules() once
   for every pond, and puts what comes back in g.rares.

   A rare is { u: number, k: kind, w: the other kind it has in it, t: tier, e: [elements], n: { knack: level }, l: look, g: generation,
   m: name, v: how many giga frogs it has seen through, z: how long it still needs to lie down, p: [names of its parents],
   c: 1 once it has used what it can do }. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {}),
    X = TE.data;
  const x = (k, v) => [k, 'x', v],
    p = (k, v) => [k, '+', v];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
    pick = a => a[Math.floor(Math.random() * a.length)],
    pc = v => Math.round(v * 100) + '%';

  /* ---------- how rare ---------- */
  // lead: how much better its kind is with it in charge. call: how fast others turn up to join it. power: how strong its ability is.
  // weight and grow: the odds in the box. Every doubling of what you pour in multiplies the weight by grow.
  X.TIERS = [
    { id: 'unusual', name: 'Unusual', lead: 1.2, call: 1, power: 1, knacks: 1, col: '#a9dc7c', weight: 1000, grow: 1 },
    { id: 'rare', name: 'Rare', lead: 1.3, call: 1.25, power: 1.2, knacks: 1, col: '#7fc4ee', weight: 250, grow: 1.35 },
    { id: 'very', name: 'Very rare', lead: 1.45, call: 1.6, power: 1.5, knacks: 2, col: '#c3a2f2', weight: 50, grow: 1.7 },
    { id: 'legendary', name: 'Legendary', lead: 1.7, call: 2, power: 2, knacks: 2, col: '#ffd35a', weight: 8, grow: 2.1 },
    { id: 'impossible', name: 'Impossible', lead: 2, call: 2.6, power: 2.6, knacks: 3, col: '#ff9d5c', weight: 0.6, grow: 2.5 },
    { id: 'unheard', name: 'Unheard of', lead: 2.5, call: 3.4, power: 3.4, knacks: 3, col: '#fff6d6', weight: 0, grow: 1 } // only ever out of an egg
  ];

  /* ---------- what is in its blood ---------- */
  // One out of a box has one of these. One out of an egg has two, one from each parent, and the two of them together make an ability:
  // the first says what happens (verb), the second how (mod). does: what it is good for just by being there.
  X.ELEMENTS = [
    { id: 'storm', name: 'Storm', col: '#6f8fd8', does: 'In the rain all your toads catch 20% more.', when: 'rain', fx: [x('pond', 1.2)] },
    { id: 'frost', name: 'Frost', col: '#9fdcf0', does: 'The pond catches 30% more than usual while you are away.', fx: [p('off.rate', 0.3)] },
    { id: 'ember', name: 'Ember', col: '#f08a4b', does: 'Your own catches are worth 30% more.', fx: [x('hand', 1.3)] },
    { id: 'moon', name: 'Moon', col: '#cfc6f5', does: 'At night all your toads catch 20% more.', when: 'night', fx: [x('pond', 1.2)] },
    { id: 'gold', name: 'Gold', col: '#f2c84b', does: 'Odd flies pay 30% more.', fx: [x('special.power', 1.3)] },
    { id: 'moss', name: 'Moss', col: '#7fae4a', does: 'Recruits turn up 30% faster.', fx: [x('call.speed', 1.3)] }
  ];
  // What the first one does. secs: what it pays, in seconds of what the pond makes. time: how long it goes on.
  X.VERBS = {
    storm: { does: 'Lightning strikes eight flies, one after another.', secs: 40, time: 5 },
    frost: { does: 'Every fly stops where it is for 8 seconds, and your own catches are worth 3× as much.', secs: 8, time: 8, buff: 'chill' },
    ember: { does: 'For 10 seconds every fly you catch sets fire to the ones next to it.', secs: 10, time: 10, buff: 'blaze' },
    moon: { does: 'Every fly in the sky is pulled into one large ball. You eat the ball.', secs: 40, time: 5 },
    gold: { does: 'For 12 seconds everything anybody catches pays double.', secs: 5, time: 12, buff: 'gilt' },
    moss: { does: 'Ten recruits for everybody in charge, and every egg gets a minute older.', secs: 10, time: 3, recruits: 10, older: 60 }
  };
  // What the second one adds.
  X.MODS = {
    storm: { does: 'Then it happens again.', again: 0.6 },
    frost: { does: 'It lasts longer and does more.', longer: 1.5, more: 1.4 },
    ember: { does: 'The longer your streak, the stronger it is.', streak: 1 },
    moon: { does: 'Twice as strong at night.', night: 2 },
    gold: { does: 'It also pays a minute of flies.', secs: 60 },
    moss: { does: 'It also brings eight recruits for everybody in charge.', recruits: 8 }
  };
  // The name of every two of them. The first is the verb.
  X.BLENDS = {
    storm: { storm: 'Perfect storm', frost: 'Hail', ember: 'Dry lightning', moon: 'Night storm', gold: 'Lightning rod', moss: 'April showers' },
    frost: { storm: 'Sleet', frost: 'Absolute zero', ember: 'Freezer burn', moon: 'First frost', gold: 'Frozen assets', moss: 'Winter garden' },
    ember: { storm: 'Bush fire', frost: 'Baked Alaska', ember: 'Extra hot', moon: 'Candlelight', gold: 'Lightly toasted', moss: 'Compost heap' },
    moon: { storm: 'Spring tide', frost: 'Slow orbit', ember: 'Red moon', moon: 'Full moon', gold: 'Harvest moon', moss: 'Tide pool' },
    gold: { storm: 'Windfall', frost: 'Savings', ember: 'Hot money', moon: 'Night shift', gold: 'Solid gold', moss: 'Interest' },
    moss: { storm: 'Growth spurt', frost: 'Hardy perennial', ember: 'Greenhouse', moon: 'Night school', gold: 'Money tree', moss: 'Jungle' }
  };

  /* ---------- knacks ---------- */
  // Small things it is good at, from level 1 to 5. Two parents with the same knack have young with one level more of it.
  // when: only at such times. The number in the words is always worked out from the number in the effect.
  const more = (id, name, key, per, say, o = {}) => ({ id, name, fx: l => [x(key, 1 + per * l)], does: l => say(pc(per * l)), ...o }),
    plus = (id, name, key, per, say, o = {}) => ({ id, name, fx: l => [p(key, per * l)], does: l => say(per * l), ...o });
  X.KNACKS = [
    more('loud', 'Loud', 'croak.power', 0.25, v => `The Big Croak pays ${v} more.`),
    more('quick', 'Quick', 'power.speed', 0.12, v => `Abilities are ready ${v} faster.`),
    more('strong', 'Strong', 'power.power', 0.12, v => `Abilities pay ${v} more.`),
    more('smelly', 'Smelly', 'special.rate', 0.1, v => `Odd flies come by ${v} more often.`),
    more('polite', 'Polite', 'special.stay', 0.2, v => `Odd flies stay ${v} longer.`),
    more('sticky', 'Sticky', 'hand', 0.12, v => `Your own catches are worth ${v} more.`),
    more('early', 'Early riser', 'pond', 0.08, v => `By day all your toads catch ${v} more.`, { when: 'day' }),
    more('late', 'Night owl', 'pond', 0.1, v => `At night all your toads catch ${v} more.`, { when: 'night' }),
    more('damp', 'Damp', 'rain.rate', 0.2, v => `It rains ${v} more often.`),
    { id: 'thrifty', name: 'Thrifty', fx: l => [x('cost.toad', Math.pow(0.95, l))], does: l => `Toads cost ${pc(1 - Math.pow(0.95, l))} less.` },
    { id: 'bendy', name: 'Bendy', fx: l => [x('cost.stretch', Math.pow(0.94, l))], does: l => `Stretches cost ${pc(1 - Math.pow(0.94, l))} less.` },
    more('nosy', 'Nosy', 'box.rate', 0.12, v => `Boxes float by ${v} more often.`),
    plus('lucky', 'Lucky', 'box.luck', 0.4, v => `A box is as lucky as if you had poured in ${pc(Math.pow(2, v) - 1)} more.`),
    more('broody', 'Broody', 'egg.speed', 0.15, v => `Eggs are ready ${v} faster.`),
    more('bossy', 'Bossy', 'call.speed', 0.15, v => `Recruits turn up ${v} faster.`),
    more('calm', 'Calm', 'pond', 0.1, v => `Once you have touched nothing for ten seconds, all your toads catch ${v} more.`, { when: 'quiet' }),
    plus('sleepy', 'Sleepy', 'off.rate', 0.12, v => `The pond catches ${pc(v)} more than usual while you are away.`),
    plus('sharp', 'Sharp', 'crit', 0.015, v => `${pc(v)} more of your catches are worth five times as much.`),
    plus('steady', 'Steady', 'streak.cap', 15, v => `Your streaks build ${v} longer.`),
    more('motherly', 'Motherly', 'spawn', 0.02, v => `You lay ${v} more spawn.`),
    more('generous', 'Generous', 'lead.power', 0.05, v => `Whoever is in charge is worth ${v} more.`),
    more('proud', 'Proud', 'giga.power', 0.15, v => `Giga frogs catch ${v} more.`),
    plus('hungry', 'Hungry', 'reflex', 0.5, v => `Your tongue catches ${v} more flies a second by itself.`),
    plus('greasy', 'Slippery', 'radius', 3, v => `You can tap ${v} further from a fly and still catch it.`)
  ];

  /* ---------- the giga frogs ---------- */
  // Five hundred of a kind can become one, and each kind of giga frog can do something. How well you do it is worth something too: a
  // click and nothing else pays most of it, and playing along pays the rest. best: when it is twice as good.
  // cool: how long it rests. secs: what it pays, in seconds of what the pond makes. time: how long it goes on.
  X.NEED = 500;
  X.CALL = [3, 0.035, 5]; // recruits a minute: so many, and so many more for each one there is; and how many there can be for each one you have bought
  X.WORTH = 2; // how much better one giga frog is than everybody who went into it
  X.GROWN = 100; // when they are grown up, and start doing small tricks of their own accord
  X.ABILITIES = [
    { id: 'common', name: 'All together', does: 'Every toad in the pond strikes at once. Nothing in the sky is left.', cool: 170, secs: 25, time: 3, best: 'streak' },
    { id: 'peeper', name: 'Encore', does: 'They sing it again. Tap on the beat, and it pays more.', cool: 220, secs: 45, time: 7, best: 'night' },
    { id: 'redeye', name: 'The stare', does: 'Every fly stops where it is for 8 seconds, and your own catches are worth 4× as much.', cool: 200, secs: 8, time: 8, buff: 'stare', best: 'night' },
    { id: 'bullfrog', name: 'Open wide', does: 'It breathes in. Move your finger to push the flies its way.', cool: 210, secs: 38, time: 6, best: 'odd' },
    { id: 'dart', name: 'Contagious', does: 'For 10 seconds every fly you catch takes its neighbours with it.', cool: 200, secs: 10, time: 10, buff: 'catching', best: 'day' },
    { id: 'surinam', name: 'Full term', does: 'Forty common toads at once, and twelve recruits for everybody in charge.', cool: 240, secs: 15, time: 4, recruits: 12, born: 40, best: 'rain' },
    { id: 'wood', name: 'Ice age', does: 'The pond freezes over. The more cracks you make before it thaws, the more flies there are.', cool: 230, secs: 50, time: 6, best: 'ice' },
    { id: 'cane', name: 'Double or quits', does: 'The pile of flies grows and grows, until somebody eats it. Tap to take it in time.', cool: 220, secs: 40, time: 9, best: 'day' },
    { id: 'spadefoot', name: 'Call the storm', does: 'It rains. If it is raining already, you say where the lightning goes.', cool: 240, secs: 40, time: 6, best: 'rain' },
    { id: 'glass', name: 'Hold your breath', does: 'Touch nothing. It pays more for every second, up to fifteen.', cool: 240, secs: 55, time: 15, best: 'quiet' },
    { id: 'flying', name: 'The long way down', does: 'It jumps, and you steer. Whatever it touches is caught.', cool: 210, secs: 45, time: 7, best: 'day' },
    { id: 'purple', name: 'Digging', does: 'It brings up three lumps of mud, with something in each. You may have one.', cool: 260, secs: 45, time: 12, best: 'night' },
    { id: 'goliath', name: 'Skimming', does: 'It throws a stone across the water. Tap as it lands to make it skip again.', cool: 220, secs: 50, time: 9, best: 'dry' },
    { id: 'clawed', name: 'Same again', does: 'Does whatever ability was used last, all over again.', cool: 200, secs: 20, time: 3, best: 'after' }
  ];
  // When something is twice as good, in words.
  X.WHEN = {
    night: 'Twice as good at night.',
    day: 'Twice as good by day.',
    rain: 'Twice as good in the rain.',
    dry: 'Twice as good when it is not raining.',
    quiet: 'Twice as good if you have already touched nothing for ten seconds.',
    streak: 'Twice as good in a streak of 20 or more.',
    odd: 'Twice as good while there is an odd fly about.',
    ice: 'Twice as good while the ice is more than half full.',
    after: 'Twice as good within 15 seconds of another ability.'
  };
  const BUFFS = [
    { id: 'stare', name: 'Stared at: your catches ×4', fly: '', by: 'ability', fx: [x('hand', 4)] },
    { id: 'chill', name: 'Frozen flies: your catches ×3', fly: '', by: 'ability', fx: [x('hand', 3)] },
    { id: 'blaze', name: 'On fire: your catches ×2', fly: '', by: 'ability', fx: [x('hand', 2)] },
    { id: 'catching', name: 'Contagious', fly: '', by: 'ability', fx: [] },
    { id: 'gilt', name: 'Golden: all flies ×2', fly: '', by: 'ability', fx: [x('all', 2)] }
  ];
  X.BUFFS.push(...BUFFS);

  /* ---------- what it looks like ---------- */
  // Everything in here happens to real frogs somewhere. A rare has two of each gene, one from each parent, and hands one of them on.
  // One copy shows a little, two copies show in full, and the first in each list is what most frogs have. [name, from which tier, in words]
  // How each of them is painted is in variants.js.
  X.GENOME = {
    // colours: what is left of the skin when there is more or less of its yellow, its red, its blue and its black
    c: [
      ['wild', 0, ''],
      ['dusky', 0, 'dark'],
      ['pale', 0, 'pale'],
      ['brick', 1, 'brick red'],
      ['golden', 1, 'yellow'],
      ['slate', 1, 'grey'],
      ['blue', 2, 'blue'], // no yellow in it: a green frog without any yellow is a blue one
      ['pied', 2, 'white patches'],
      ['ghost', 3, 'white, with dark eyes'],
      ['albino', 3, 'no black in it, and pink eyes']
    ],
    // pattern
    p: [
      ['plain', 0, ''],
      ['freckled', 0, 'freckles'],
      ['spotted', 0, 'spots'],
      ['blotched', 0, 'blotches'],
      ['striped', 0, 'a pale line down the back'],
      ['banded', 1, 'bands across the legs'],
      ['masked', 1, 'a mask'],
      ['marbled', 1, 'marbled'],
      ['lined', 1, 'a line down each side'],
      ['netted', 2, 'a net pattern'],
      ['ringed', 2, 'false eyes'],
      ['starry', 3, 'covered in stars']
    ],
    // one part of it in another colour
    a: [
      ['none', 0, ''],
      ['lips', 0, 'white lips'],
      ['throat', 0, 'a yellow throat'],
      ['flanks', 1, 'blue sides'],
      ['thighs', 1, 'orange thighs'],
      ['hands', 2, 'red hands and feet'],
      ['belly', 2, 'a fire belly']
    ],
    // skin and build
    x: [
      ['usual', 0, ''],
      ['warty', 0, 'more warts than usual'],
      ['smooth', 0, 'no warts at all'],
      ['wrinkled', 1, 'skin a size too large'],
      ['spiny', 1, 'spines'],
      ['fringed', 1, 'fringed legs'],
      ['nosed', 2, 'a pointed nose'],
      ['horned', 2, 'horns over the eyes'],
      ['mossy', 2, 'skin like moss'],
      ['hairy', 3, 'something like hair']
    ],
    // eyes
    e: [
      ['usual', 0, ''],
      ['copper', 0, 'copper eyes'],
      ['silver', 1, 'silver eyes'],
      ['red', 1, 'red eyes'],
      ['black', 2, 'black eyes'],
      ['ringed', 2, 'eyes with a blue ring']
    ]
  };

  /* ---------- names ---------- */
  X.CALLED = {
    first: ['Colin', 'Beatrice', 'Horace', 'Maud', 'Percy', 'Olive', 'Rupert', 'Enid', 'Cedric', 'Winifred', 'Basil', 'Dorothy', 'Humphrey', 'Ivy', 'Reginald', 'Mabel', 'Clarence', 'Edith', 'Monty', 'Prudence'],
    // after what it looks like, what it is good at, or what is in its blood
    storm: ['the Damp', 'of the Weather'], frost: ['the Cold', 'from Upstairs'], ember: ['the Warm', 'from the Kitchen'], moon: ['by Night', 'the Pale'],
    gold: ['the Well-off', 'and Sons'], moss: ['the Green', 'of the Garden'], any: ['the Unlikely', 'the Other One', 'the Second', 'who hums']
  };

  /* ---------- the rules ---------- */
  X.LOST = 360; // how often somebody loses a box, in seconds, on average
  X.VETERAN = 0.2; // how much better somebody is at being in charge for every giga frog they have seen through, up to five
  X.EGG = { cost: [60, 30], secs: [200, 80], rest: 240 }; // in seconds of flies, and in seconds: so many, and so many more for each step up
  const ROOM = 40, // how many of them there is room for
    PATIENT = 0.2,
    KIND = 0.1; // what a box without anything special in it, and a rare you have let go, do for the next box
  const EL = Object.fromEntries(X.ELEMENTS.map(q => [q.id, q])),
    KN = Object.fromEntries(X.KNACKS.map(q => [q.id, q])),
    AB = Object.fromEntries(X.ABILITIES.map(q => [q.id, q]));
  X.ELEMENT = EL;
  X.KNACK = KN;
  X.ABILITY = AB;
  for (const q of BUFFS) X.BUFF[q.id] = q;

  // The genes: two of each, and z how large its markings are, and s a seed for the painter.
  const LOCI = ['c', 'p', 'a', 'x', 'e'],
    usual = k => X.GENOME[k][0][0],
    rank = (k, id) => (X.GENOME[k].find(q => q[0] === id) || [0, 0])[1],
    two = v => Math.round(v * 100) / 100;
  // One gene. The higher the tier, the less likely it is the one that everybody has.
  function gene(k, t) {
    if (Math.random() < 0.5 - t * 0.07) return usual(k);
    const list = X.GENOME[k].filter(q => q[1] <= t),
      w = list.map(q => 1 + q[1] * t * 0.6);
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    return (list.find((q, i) => (r -= w[i]) <= 0) || list[0])[0];
  }
  function rollLook(t) {
    const l = { z: [two(Math.random()), two(Math.random())], s: 1 + Math.floor(Math.random() * 99999) };
    for (const k of LOCI) l[k] = [gene(k, t), gene(k, t)];
    // Whatever else it has, one thing about it can be seen from across the pond, and the rarer it is the rarer that thing.
    const k = pick(t > 1 ? ['c', 'c', 'p', 'x'] : ['c', 'p']),
      best = X.GENOME[k].slice(1).filter(q => q[1] <= t && q[1] >= t - 1),
      id = pick(best.length ? best : X.GENOME[k].slice(1).filter(q => q[1] <= t))[0];
    l[k] = [id, id];
    return l;
  }
  // One of each from either parent, and once in a long while something neither of them has ever seen.
  function mixLook(a, b, t) {
    const l = { z: [pick(a.z), pick(b.z)], s: 1 + Math.floor(Math.random() * 99999) };
    for (const k of LOCI) l[k] = [a, b].map(q => (Math.random() < 0.03 ? gene(k, t) : pick(q[k])));
    return l;
  }
  // What can be seen of it: for each of the five, which gene, and how much of it, from 0 to 1. also: another one that is in there and does not show.
  function shown(l) {
    const o = { z: (l.z[0] + l.z[1]) / 2, s: l.s };
    for (const k of LOCI) {
      const [a, b] = l[k],
        u = usual(k);
      if (a === b) o[k] = { id: a, k: a === u ? 0 : 1, also: '' };
      else if (a === u || b === u) o[k] = { id: a === u ? b : a, k: 0.5, also: '' };
      else {
        const [m, n] = rank(k, a) <= rank(k, b) ? [a, b] : [b, a]; // the more ordinary of the two gets its way
        o[k] = { id: m, k: 0.7, also: n };
      }
    }
    return o;
  }
  // The same in words, the most striking first: ['blue', 'a net pattern', 'red hands and feet'].
  const words = l => {
    const o = shown(l);
    return LOCI.map(k => ({ w: X.GENOME[k].find(q => q[0] === o[k].id), k: o[k].k }))
      .filter(q => q.w && q.w[2] && q.k)
      .sort((a, b) => b.k - a.k || b.w[1] - a.w[1])
      .map(q => (q.k < 0.6 ? 'a little ' + q.w[2].replace(/^a /, 'of a ') : q.w[2]));
  };

  function rules(core) {
    const { S, D, x, add, apply, gain, pay, buff, emit, touch, bought, steps, rain, spawnSpecial, recalc, away } = core,
      seconds = s => D.steady * s, // of what the pond makes, without anything that only your own tongue has eaten
      open = []; // abilities that are still going on
    let last = null, // the last one used, and when
      trick = 40;
    const of = u => S.rares.find(r => r.u === u) || null,
      led = () => S.lead.slice(0, D.leadSlots).map(of).filter(Boolean), // if there are fewer places than there were, whoever came last has none
      active = () => [...led(), ...(S.me ? [of(S.me)] : [])].filter(Boolean),
      mass = id => bought(id) + (S.free[id] || 0), // how many there are of a kind, without the copies
      need = id => Math.round(X.NEED * Math.pow(2, S.giga[id] ? S.giga[id].lv : 0) * x('giga.need')), // twice as many every time
      full = () => S.rares.length >= ROOM;

    /* ---------- in charge ---------- */
    // What there is to add up. first: what is always true. then: what depends on the hour and the weather, once those are known.
    const strength = id => (id === 'surinam' ? 'birth.rate' : 'toad.' + id),
      leads = r => X.TIERS[r.t].lead * (1 + X.VETERAN * Math.min(5, r.v || 0));
    function first() {
      D.leadSlots = 1 + (S.life.hatched ? 1 : 0) + (S.life.gigas ? 1 : 0) + add('lead.slots'); // one more for your first egg, and one for your first giga frog
      D.nests = 1 + add('nests');
      D.boxRoom = 3 + add('box.room');
      for (const r of active()) {
        for (const e of new Set(r.e)) if (!EL[e].when) apply(EL[e].fx);
        for (const k in r.n) if (KN[k] && !KN[k].when) apply(KN[k].fx(r.n[k]));
      }
      D.dress = {};
      for (const r of led().reverse()) {
        const m = leads(r) * x('lead.power');
        apply([[strength(r.k), 'x', m]]);
        if (r.w) {
          apply([[strength(r.w), 'x', 1 + (m - 1) / 2]]); // it is only half one of them
          if (!D.dress[r.w]) D.dress[r.w] = r.u;
        }
      }
      for (const r of led()) D.dress[r.k] = r.u; // whose colours each kind is wearing
    }
    function then() {
      for (const r of active()) {
        for (const e of new Set(r.e)) if (EL[e].when && now(EL[e].when)) apply(EL[e].fx);
        for (const k in r.n) if (KN[k] && KN[k].when && now(KN[k].when)) apply(KN[k].fx(r.n[k]));
      }
    }
    // Is it such a time?
    function now(w) {
      return w === 'night'
        ? D.night
        : w === 'day'
          ? !D.night
          : w === 'rain'
            ? D.raining
            : w === 'dry'
              ? !D.raining
              : w === 'quiet'
                ? S.quiet > 10
                : w === 'streak'
                  ? S.streak.n >= 20
                  : w === 'odd'
                    ? S.specials.length > 0
                    : w === 'ice'
                      ? D.iceRate > 0 && S.ice > D.iceRate * D.iceMax * 0.5
                      : w === 'after'
                        ? !!last && S.life.secs - last.at < 15
                        : false;
    }
    // Put one in charge. slot: whose place it takes, if there is no room. There is only ever one in charge of a kind.
    function lead(u, slot) {
      const r = of(u);
      if (!r || S.me === u || S.lead.includes(u)) return false;
      const same = S.lead.findIndex(q => of(q) && of(q).k === r.k);
      if (same >= 0) slot = same;
      else if (S.lead.length < D.leadSlots) slot = S.lead.length;
      if (slot === undefined || slot < 0 || slot >= D.leadSlots) return false;
      const was = S.lead[slot];
      S.lead[slot] = u;
      // It is the place that needs the rest, and not only whoever was in it, or forty of them could take turns. Somebody who has never
      // had a go does not have to wait.
      if (r.c) {
        const free = D.leadSlots - S.lead.length + 1, // places with nobody in them, before this one had. It takes the one that has had the most rest
          tired = Object.keys(S.cool).filter(k => k.startsWith('rare.') && !there(k)).map(k => S.cool[k]).sort((a, b) => b - a)[free - 1];
        if (tired) S.cool['rare.' + u] = Math.max(S.cool['rare.' + u] || 0, tired);
      }
      recalc();
      emit('lead', { rare: r, slot, was: of(was) });
      return true;
    }
    function unlead(u) {
      const i = S.lead.indexOf(u);
      if (i < 0) return false;
      S.lead.splice(i, 1);
      recalc();
      emit('unlead', { rare: of(u) });
      return true;
    }
    // What it would do for the whole pond to have it in charge, things being as they are just now: 0.1 is ten per cent more. slot: as in lead().
    // For somebody who is in charge already: what the pond has from it.
    function would(u, slot) {
      const r = of(u),
        was = S.lead,
        at = r ? was.findIndex(q => of(q) && of(q).k === r.k) : -1,
        on = was.includes(u),
        to = at >= 0 ? at : was.length < D.leadSlots ? was.length : slot,
        peak = S.life.peak;
      if (!r || S.me === u || (!on && !(to >= 0))) return 0;
      const now = recalc().income;
      S.lead = on ? was.filter(q => q !== u) : Object.assign(was.slice(), { [to]: u });
      const then = recalc().income;
      S.lead = was;
      recalc();
      S.life.peak = peak;
      return now > 0 && then > 0 ? (on ? now / then : then / now) - 1 : 0;
    }
    // How many recruits turn up a minute, for one kind. They stop when there are enough for a giga frog, or at five for every one you have bought.
    const enough = id => Math.min(need(id), bought(id) * X.CALL[2]),
      kindsLed = () => new Set(led().flatMap(r => (r.w ? [r.k, r.w] : [r.k])));
    function calls(id) {
      const n = mass(id);
      if (n >= enough(id)) return 0;
      let k = 0;
      for (const r of led()) if (r.k === id || r.w === id) k += X.TIERS[r.t].call * (r.k === id ? 1 : 0.5);
      return k * (X.CALL[0] + X.CALL[1] * n) * x('call.speed');
    }
    function recruit(n) {
      let got = 0;
      for (const id of kindsLed())
        if (bought(id)) {
          S.free[id] = (S.free[id] || 0) + n;
          got += n;
          emit('recruit', { kind: id, n });
        }
      touch();
      return got;
    }

    /* ---------- one out of five hundred ---------- */
    // It is worth twice what they were all worth together, and what they had learned it keeps. Their price starts again from the bottom,
    // and the next time it takes twice as many.
    // n: how many it is worth. m: how many went in, and o: how many of those you had bought. k: how often they had doubled. lv: how many times.
    function merge(id) {
      const n = mass(id);
      if (!AB[id] || n < need(id)) return false;
      const own = bought(id),
        was = S.giga[id] || { n: 0, m: 0, o: 0, k: 0, lv: 0 },
        k = id === 'surinam' ? 0 : steps(own), // more of them have never made her any better at it
        best = Math.max(k, was.k);
      S.giga[id] = { n: was.n * Math.pow(2, was.k - best) + X.WORTH * n * Math.pow(2, k - best), m: was.m + n, o: was.o + own, k: best, lv: was.lv + 1 };
      S.toads[id] = 0;
      S.free[id] = 0;
      S.run.ready = { ...S.run.ready, [id]: 0 };
      S.life.gigas = (S.life.gigas || 0) + 1;
      const seen = (S.life.giga = S.life.giga || {});
      seen[id] = (seen[id] || 0) + 1;
      const by = led().find(r => r.k === id) || led().find(r => r.w === id);
      if (by) by.v = Math.min(5, (by.v || 0) + 1);
      delete S.cool['giga.' + id]; // it cannot wait to show you
      recalc();
      emit('giga', { kind: id, n, own, lv: S.giga[id].lv, first: seen[id] === 1, by: by || null });
      return true;
    }
    const ready = () => X.TOADS.filter(q => AB[q.id] && mass(q.id) >= need(q.id)).map(q => q.id);

    /* ---------- abilities ---------- */
    const quick = () => Math.min(4, x('power.speed')); // four times as often, and nobody does anything else any more
    // Everything there is to press, apart from the Big Croak: one for each giga frog, and one for each rare with two things in its blood.
    function abilities() {
      const list = [];
      for (const q of X.ABILITIES)
        if (S.giga[q.id]) list.push({ key: 'giga.' + q.id, from: 'giga', kind: q.id, name: q.name, does: q.does, best: q.best, lv: S.giga[q.id].lv, cool: q.cool, row: q });
      for (const r of active())
        if (r.e.length > 1) {
          const [a, b] = r.e;
          list.push({ key: 'rare.' + r.u, from: 'rare', kind: r.k, rare: r, name: X.BLENDS[a][b], does: X.VERBS[a].does + ' ' + X.MODS[b].does, best: X.MODS[b].night ? 'night' : '', lv: 1, cool: 200, row: X.VERBS[a], verb: a, mod: b });
        }
      for (const q of list) {
        q.secs = q.cool / quick(); // S.cool counts for somebody who is not quick at all, so that being quick helps all the time and not only at the start
        q.left = (S.cool[q.key] || 0) / quick();
        q.now = !!q.best && now(q.best);
      }
      return list;
    }
    const there = key => S.giga[key.slice(5)] !== undefined || active().some(r => 'rare.' + r.u === key); // can it be pressed at all?
    // Use one. What comes back is the ability while it is going on: whoever shows it says so (o.mine = true), and says how well it went,
    // from 0 to 1, with settle(). If nobody does, it is over at once and pays the middle.
    function cast(key, o = {}) {
      const q = abilities().find(q => q.key === key),
        copy = q && q.row.id === 'clawed';
      if (!q || q.left > 0) return null;
      if (!o.auto && (copy && last ? last.q : q).row.id !== 'glass') S.quiet = 0; // pressing a button is a noise, but not when you are holding your breath
      S.cool[key] = q.cool;
      S.life.casts = (S.life.casts || 0) + 1;
      if (q.rare) q.rare.c = 1;
      const t = begin(q, o);
      if (!copy) last = { q, at: S.life.secs };
      return t;
    }
    function begin(q, o = {}) {
      if (q.row.id === 'clawed' && last) {
        // The same as last time, whatever it was. If that was only a moment ago it is twice as good, and so it is if the moment is right for it.
        const { q: c } = last,
          t = begin(now('after') && !now(c.best) ? { ...c, best: 'after' } : c, { ...o, copy: true });
        t.copied = true;
        return t;
      }
      const m = q.mod ? X.MODS[q.mod] : {},
        r = q.row,
        best = now(q.best) && !(m.night && q.best === 'night'), // that is what is in its blood, and it is in the sum already
        t = {
          id: S.uid++,
          q,
          key: q.key,
          kind: q.kind,
          verb: q.verb || '',
          mod: q.mod || '',
          rare: q.rare || null,
          best: best || (!!m.night && D.night),
          auto: !!o.auto,
          copy: !!o.copy,
          away: away(), // nobody is looking
          raining: D.raining,
          power:
            x('power.power') *
            (q.rare ? X.TIERS[q.rare.t].power : 1 + 0.25 * Math.min(4, q.lv - 1)) *
            (best ? 2 : 1) *
            (m.more || 1) *
            (m.night && D.night ? m.night : 1) *
            (m.streak ? 1 + Math.min(1, S.streak.n / 50) : 1) *
            (q.verb && q.verb === q.mod ? 1.5 : 1) * // the same thing twice over
            (o.again || 1),
          again: o.again ? 0 : m.again || 0,
          secs: r.secs,
          extra: o.again ? 0 : m.secs || 0,
          time: r.time * (m.longer || 1) * (best && r.buff ? 2 : 1),
          pot: 0,
          done: false
        };
      if (r.buff) buff(r.buff, t.time, true);
      if (r.born) {
        const n = Math.round(Math.max(r.born, (D.births || 0) * 60) * t.power);
        S.free.common = (S.free.common || 0) + n;
        t.born = n;
        touch();
      }
      if (r.recruits || m.recruits) t.recruits = recruit(Math.round(((r.recruits || 0) + (o.again ? 0 : m.recruits || 0)) * Math.min(3, t.power)));
      if (r.older) for (const e of S.eggs) older(e, r.older * t.power);
      if (q.row.id === 'spadefoot' && !D.raining && x('never.rain') === 1) {
        rain(40 * x('rain.len'));
        t.secs = 15;
      }
      if (q.row.id === 'cane') t.pot = 0.3; // what is in the pile so far, as a share of what there could be
      if (q.row.id === 'purple') t.lumps = mix([{ what: 'flies', k: 1.4 }, { what: 'odd', k: 0.6 }, { what: S.box.have < D.boxRoom && Math.random() < 0.35 ? 'box' : 'worm', k: 0.5 }]);
      t.left = t.time + 6; // and if nobody ever says how it went
      open.push(t);
      owe();
      emit('cast', t);
      if (!t.mine) settle(t, 0.5);
      return t;
    }
    // What is still to come, in seconds. If the page is shut before it does, it is paid when the page is opened again.
    const owe = () => {
      S.due = 0;
      for (const t of open) S.due += 0.8 * t.secs * t.power * (t.auto ? 0.6 : 1) + t.extra;
      for (const { q, again, auto } of later) S.due += 0.8 * q.row.secs * X.TIERS[q.rare.t].power * again * (auto ? 0.6 : 1);
    };
    function wake() {
      if (S.due > 0) gain(Math.floor(seconds(S.due)));
      S.due = 0;
    }
    const mix = a => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    // The pile grows by half, or somebody eats it. Says what is in it now; 0 is gone.
    function dare(t) {
      if (t.done || !t.pot) return 0;
      if (Math.random() < 0.13) t.pot = 0;
      else t.pot *= 1.5;
      return t.pot;
    }
    // One of the three lumps of mud. i: which.
    function dig(t, i) {
      const l = !t.done && t.dug === undefined && t.lumps && t.lumps[i];
      if (!l) return null;
      t.dug = i;
      if (l.what === 'box' && !keepBox('dug')) Object.assign(l, { what: 'flies', k: 1.4 }); // since then another one has come, and there is no room
      if (l.what === 'odd') l.fly = (spawnSpecial('') || {}).uid;
      return l;
    }
    // What it will pay if it goes so well. Whoever is showing it may want to say so before it is over.
    function worth(t, score = 0.5) {
      let k = 0.4 + 0.8 * clamp(+score || 0, 0, 1);
      if (t.q.row.id === 'cane') k = !t.mine ? 0.8 : t.pot ? Math.min(4, t.pot) : 0.15;
      if (t.lumps) k = t.dug === undefined ? 0.8 : t.lumps[t.dug].k;
      return Math.max(1, Math.floor(seconds(t.secs * k * t.power * (t.auto ? 0.6 : 1) + t.extra)));
    }
    function settle(t, score = 0.5) {
      if (!t || t.done) return 0;
      t.done = true;
      const i = open.indexOf(t);
      if (i >= 0) open.splice(i, 1);
      score = clamp(+score || 0, 0, 1);
      const n = worth(t, score);
      gain(n);
      emit('castEnd', { cast: t, n, score, away: away() });
      // some of them do it twice
      if (t.again) later.push({ left: 5, q: t.q, again: t.again, auto: t.auto });
      owe();
      return n;
    }
    const later = [];

    /* ---------- the box ---------- */
    // What the pond makes by day, in the dry, with nobody on anything and a finger on the glass: the least it ever makes.
    let low = 0,
      turn = 0;
    function plain() {
      if (turn === D.turn) return low;
      const was = {},
        peak = S.life.peak;
      for (const k of ['time', 'quiet', 'rain', 'buffs', 'act', 'cheer']) was[k] = S[k];
      try {
        Object.assign(S, { time: 0.3, quiet: 0, rain: { left: 0 }, buffs: {}, act: { left: 0 }, cheer: { left: 0 } });
        recalc();
        low = Math.max(D.income, D.click * 1.2);
      } finally {
        Object.assign(S, was);
      }
      recalc();
      S.life.peak = peak;
      turn = D.turn;
      return low;
    }
    // How lucky a box is goes by how many minutes of the pond's flies you pour in, so it costs the same at every size of pond. And at every
    // hour: a minute is what the pond has made lately, on average, unless it is still growing. So nobody has to wait for a moment when their
    // frogs are asleep to open one, or take off their hats first.
    const minute = () => Math.max(50, 60 * Math.max(plain(), S.run.pace), 0.5 * add('start.flies') * x('start.flies')),
      least = () => Math.ceil(minute() / 6),
      patience = () => Math.min(3, PATIENT * (S.box.dry || 0)) + Math.min(3, KIND * (S.box.kind || 0)) + add('box.luck'),
      luck = spent => Math.log2(1 + Math.max(0, spent) / minute()) + patience();
    // The odds of each tier, for so many flies. These are the real ones, and the page shows them.
    function odds(spent) {
      const l = Math.min(1e3, luck(spent)),
        by = X.TIERS.map(q => l * Math.log(q.grow)),
        top = Math.max(...by), // next to the largest, or else somebody with a great many flies would have nothing but infinities in here
        w = X.TIERS.map((q, i) => (i || S.life.boxes ? q.weight * Math.exp(by[i] - top) : 0)), // the very first one is always at least rare
        all = w.reduce((a, b) => a + b, 0);
      return w.map(v => v / all);
    }
    // how: you had it (tap), it is in the reeds (stuck), somebody dug it up (dug), or nobody was looking (away). One that is on its way always
    // has a place, whatever else turns up in the meantime, so none is ever lost.
    function keepBox(how) {
      const other = S.box.afloat > 0,
        mine = how === 'stuck' || (other && how !== 'dug');
      if (!mine && S.box.have + (other ? 1 : 0) >= D.boxRoom) return false;
      if (mine) S.box.afloat = 0;
      S.box.have++;
      if (how === 'stuck' || how === 'away') S.box.reeds = (S.box.reeds || 0) + 1; // of those that wait, how many are still in the reeds
      emit('boxKept', { how, have: S.box.have });
      return true;
    }
    // One of them is brought out of the reeds.
    function fetchBox() {
      if (!(S.box.reeds > 0)) return false;
      S.box.reeds--;
      return true;
    }
    // Which one it is, if these are the odds. Never one that cannot be.
    function draw(o) {
      let v = Math.random();
      const t = o.findIndex(q => q > 0 && (v -= q) < 0);
      return t < 0 ? o.reduce((m, q, i) => (q > o[m] ? i : m), 0) : t;
    }
    function kindFor() {
      const list = X.TOADS.filter(q => S.met[q.id]);
      return (list.length ? pick(list) : X.TOADS[0]).id;
    }
    function openBox(spent) {
      spent = Math.floor(spent);
      if (S.box.have < 1 || full() || !(spent >= least())) return null;
      const o = odds(spent),
        l = luck(spent);
      if (!pay(spent)) return null;
      const t = draw(o);
      S.box.have--;
      S.box.reeds = Math.min(S.box.reeds || 0, S.box.have);
      S.life.boxes = (S.life.boxes || 0) + 1;
      S.box.dry = t >= 3 ? 0 : (S.box.dry || 0) + 1;
      S.box.kind = 0;
      const r = join(make(t, kindFor()));
      emit('opened', { rare: r, spent, odds: o, luck: l });
      return r;
    }

    /* ---------- the rares ---------- */
    function make(t, k) {
      const r = { u: 0, k, w: '', t, e: [pick(X.ELEMENTS).id], n: {}, l: rollLook(t), g: 0, m: '', v: 0, z: 0, p: [] };
      while (Object.keys(r.n).length < X.TIERS[t].knacks) r.n[pick(X.KNACKS).id] = 1 + (Math.random() < 0.12 * t ? 1 : 0);
      r.m = called(r);
      return r;
    }
    function called(r) {
      const C = X.CALLED,
        a = pick(C.first),
        look = shown(r.l),
        b = pick([r.e[0], ...LOCI.filter(k => look[k].k > 0.6).map(k => k + '.' + look[k].id), ...Object.keys(r.n), 'any'].flatMap(k => C[k] || []));
      const m = (a + ' ' + b).slice(0, 34);
      return S.rares.some(q => q.m === m) && Math.random() < 0.95 ? called(r) : m;
    }
    function join(r) {
      r.u = S.uid++;
      S.rares.push(r);
      if (r.t > (S.life.tier || 0)) S.life.tier = r.t;
      touch();
      return r;
    }
    // Let one go. It puts in a word for you with whoever loses the boxes.
    function release(u) {
      const r = of(u);
      if (!r || S.me === u) return false;
      unlead(u);
      S.rares = S.rares.filter(q => q !== r);
      S.box.kind = (S.box.kind || 0) + 1 + r.t;
      S.life.freed = (S.life.freed || 0) + 1;
      emit('released', { rare: r });
      return true;
    }
    function rename(u, m) {
      const r = of(u);
      if (r) r.m = String(m).trim().slice(0, 34) || r.m;
    }

    /* ---------- eggs ---------- */
    const lasts = t => X.EGG.secs[0] + X.EGG.secs[1] * t;
    // What two of them could have, before they have it: the odds of each tier, the kinds, the abilities, what it costs and how long it takes.
    function match(a, b) {
      if (!a || !b || a === b) return null;
      const hi = Math.max(a.t, b.t),
        lo = Math.min(a.t, b.t),
        up = hi > 4 ? 0 : (a.k === b.k ? 0.3 : 0.22) * (hi === 4 ? 0.5 : 1) * (hi - lo > 1 ? 0.6 : 1) * x('egg.luck'),
        tiers = X.TIERS.map(() => 0);
      tiers[Math.min(5, hi + 1)] += Math.min(0.9, up);
      const rest = 1 - tiers[Math.min(5, hi + 1)];
      if (hi > 4) tiers[hi] = 0;
      tiers[hi] += rest * (hi === lo ? 0.75 : 0.6);
      tiers[Math.max(0, hi === lo ? hi - 1 : lo + Math.floor((hi - lo) / 2))] += rest * (hi === lo ? 0.25 : 0.4);
      const blends = {};
      for (const [p, q] of [[a, b], [b, a]])
        for (const e of p.e)
          for (const f of q.e) {
            const k = e + '+' + f;
            blends[k] = (blends[k] || 0) + 0.5 / (p.e.length * q.e.length);
          }
      return {
        tiers,
        kinds: a.k === b.k ? [a.k] : [a.k, b.k],
        blends: Object.entries(blends)
          .map(([k, v]) => ({ verb: k.split('+')[0], mod: k.split('+')[1], name: X.BLENDS[k.split('+')[0]][k.split('+')[1]], p: v }))
          .sort((m, n) => n.p - m.p),
        knacks: Object.keys({ ...a.n, ...b.n }).map(k => ({ id: k, lv: a.n[k] && b.n[k] ? Math.min(5, Math.max(a.n[k], b.n[k]) + 1) : a.n[k] || b.n[k], p: a.n[k] && b.n[k] ? 1 : 0.6 })),
        cost: Math.ceil((minute() / 60) * (X.EGG.cost[0] + X.EGG.cost[1] * (a.t + b.t))),
        secs: lasts(hi) / x('egg.speed'),
        why: S.eggs.length >= D.nests ? 'nest' : a.z > 0 || b.z > 0 ? 'rest' : full() ? 'room' : ''
      };
    }
    function young(a, b) {
      const m = match(a, b),
        t = draw(m.tiers),
        [p, q] = Math.random() < 0.5 ? [a, b] : [b, a], // whose legs it has
        other = [q.k, q.w, p.w].filter(k => k && k !== p.k),
        n = {},
        both = k => (a.n[k] && b.n[k] ? 1 : 0),
        most = X.TIERS[t].knacks + 1;
      for (const k of m.knacks) if (Math.random() < k.p) n[k.id] = k.lv;
      if (!Object.keys(n).length || Math.random() < 0.12) n[pick(X.KNACKS.filter(k => !a.n[k.id] && !b.n[k.id])).id] = 1; // something nobody in the family could do
      const keep = Object.entries(n)
          .sort((c, d) => both(d[0]) - both(c[0]) || d[1] - c[1]) // what both of them could do comes first
          .slice(0, most),
        r = { u: 0, k: p.k, w: other.length ? (q.k !== p.k ? q.k : pick(other)) : '', t, e: [pick(p.e), pick(q.e)], n: Object.fromEntries(keep), l: mixLook(p.l, q.l, t), g: 1 + Math.max(a.g || 0, b.g || 0), m: '', v: 0, z: 0, p: [a.m, b.m] };
      r.m = called(r);
      return r;
    }
    function lay(ua, ub) {
      const a = of(ua),
        b = of(ub),
        m = match(a, b);
      if (!m || m.why || !pay(m.cost)) return null;
      const secs = lasts(Math.max(a.t, b.t)),
        e = { u: S.uid++, c: young(a, b), a: { k: a.k, l: a.l, e: a.e }, b: { k: b.k, l: b.l, e: b.e }, secs, left: secs, warm: 0, s: 1 + Math.floor(Math.random() * 99999) };
      a.z = b.z = X.EGG.rest;
      S.eggs.push(e);
      S.life.laid = (S.life.laid || 0) + 1;
      emit('laid', { egg: e, a, b });
      return e;
    }
    // Sitting on it helps, a little: three seconds for every tap, up to a third of the time.
    function warm(u) {
      const e = S.eggs.find(q => q.u === u);
      if (!e || e.left <= 0 || e.warm >= e.secs / 3) return false;
      e.warm += 3;
      older(e, 3);
      S.quiet = 0;
      return true;
    }
    // However it gets there, it says when it is ready.
    function older(e, secs) {
      if (e.left > 0 && !(e.left = Math.max(0, e.left - secs))) emit('ripe', { egg: e });
    }
    function hatchEgg(u) {
      const e = S.eggs.find(q => q.u === u);
      if (!e || e.left > 0 || full()) return null;
      S.eggs = S.eggs.filter(q => q !== e);
      const r = join(e.c);
      S.life.hatched = (S.life.hatched || 0) + 1;
      emit('hatched', { rare: r, egg: e });
      return r;
    }

    /* ---------- time ---------- */
    const LATELY = 600; // how long the pond remembers what it used to make, in seconds
    let beat = 0;
    // off: how much more the pond makes than usual, if nobody is there
    function tick(dt, off = 1) {
      const loud = !away(),
        B = S.box;
      if (B.afloat > 0 && (B.afloat -= dt) <= 0) keepBox('stuck'); // in the reeds. It will wait
      if (open.length)
        for (const t of open.slice())
          if (!t.done && (t.left -= dt) <= 0) {
            t.mine = false; // whoever was showing it has gone home
            settle(t, 0.5);
          }
      if (later.length)
        for (const q of later.slice())
          if ((q.left -= dt) <= 0) {
            later.splice(later.indexOf(q), 1);
            begin(q.q, { auto: q.auto, again: q.again });
          }
      // None of the rest can be seen from one picture to the next, so it is enough to look at it four times a second.
      if ((beat += dt) < 0.25) return;
      dt = beat;
      beat = 0;
      S.run.pace += (D.income * off - S.run.pace) * (1 - Math.exp(-dt / LATELY));
      if (!B.on && (S.life.metas || S.run.made >= 2e5)) {
        B.on = 1; // somebody has lost one
        B.next = 30;
      }
      if (B.on && !(B.afloat > 0) && B.have < D.boxRoom && (B.next -= dt * x('box.rate')) <= 0) {
        B.next = X.LOST * (0.5 + Math.random());
        if (loud) {
          B.afloat = 80;
          emit('box', { first: !S.life.boxes });
        } else keepBox('away');
      }
      for (const e of S.eggs) older(e, dt * x('egg.speed'));
      for (const r of S.rares) if (r.z > 0) r.z = Math.max(0, r.z - dt);
      for (const k in S.cool)
        if ((S.cool[k] -= dt * quick()) <= 0) {
          delete S.cool[k];
          if (there(k)) emit('abilityReady', k);
        }
      for (const id of kindsLed()) {
        const c = calls(id);
        if (!c) continue;
        const a = (S.acc['call.' + id] || 0) + (c / 60) * dt,
          w = Math.floor(a),
          had = S.free[id] || 0;
        S.acc['call.' + id] = a - w;
        if (!w) continue;
        S.free[id] = Math.min(had + w, Math.max(had, enough(id) - bought(id)));
        if (loud && S.free[id] > had) emit('recruit', { kind: id, n: S.free[id] - had, by: (led().find(r => r.k === id) || led().find(r => r.w === id)).u });
      }
      const told = (S.run.ready = S.run.ready || {}),
        grown = (S.run.grown = S.run.grown || {});
      for (const q of X.ABILITIES) {
        const n = mass(q.id);
        if (n >= X.GROWN && !grown[q.id]) {
          grown[q.id] = 1;
          emit('grown', { kind: q.id, first: !(S.life.grown = S.life.grown || {})[q.id] });
          S.life.grown[q.id] = 1;
        }
        if (n >= need(q.id) && !told[q.id]) {
          told[q.id] = 1;
          emit('army', { kind: q.id, n });
        }
      }
      // A kind that is grown up does its trick now and then, small, without being asked, and also when nobody is looking.
      for (trick -= dt; trick <= 0; trick += 45 + Math.random() * 40) {
        const list = X.ABILITIES.filter(q => mass(q.id) >= X.GROWN && !S.giga[q.id] && q.id !== 'clawed');
        if (!list.length) continue;
        const q = pick(list),
          n = Math.max(1, Math.floor(seconds(4) * off));
        gain(n);
        if (loud) emit('trick', { kind: q.id, n });
      }
      // And whoever has the instinct for it uses the others by themselves, one at a time, at a good moment if there is one.
      if (add('auto.power') && S.auto.power !== 0 && !(loud && open.length))
        for (const q of abilities())
          if (!q.left && (!q.best || q.now || Math.random() < 0.02 * dt)) {
            cast(q.key, { auto: true });
            if (loud) break;
          }
    }
    // A new life. The rares, the eggs and the boxes stay; the giga frogs were made of toads, and toads do not.
    function meta() {
      const keep = Object.entries(S.giga)
        .sort((a, b) => b[1].lv - a[1].lv || X.TOADS.findIndex(q => q.id === b[0]) - X.TOADS.findIndex(q => q.id === a[0]))
        .slice(0, add('giga.keep'));
      S.giga = Object.fromEntries(keep.map(([k]) => [k, { n: X.NEED * X.WORTH, m: X.NEED, o: 0, k: 0, lv: 1 }]));
      S.cool = {};
      if (S.box.afloat > 0) keepBox('stuck'); // you were not looking. It has got as far as the reeds
      for (const t of open) t.done = true; // nobody is paid in this life for something that was done in the last one
      S.box.afloat = 0;
      S.box.in = 0; // whatever has been poured into one that is still shut was flies, and flies do not
      open.length = later.length = 0;
      last = null;
      owe();
    }

    return {
      first, then, tick, meta, wake,
      of, led, active, mass, need, ready, calls, now, leads, strength, full, room: ROOM,
      lead, unlead, merge, recruit,
      abilities, cast, settle, worth, dare, dig, open,
      minute, least, luck, patience, odds, keepBox, fetchBox, openBox,
      match, lay, warm, hatchEgg, release, rename,
      make, join, called,
      would
    };
  }

  /* ---------- a save that has been through something ---------- */
  // Whatever it says in there, what comes out of here can be played: everybody has a kind, genes and a number of their own, nobody is in two
  // places, and nothing is less than nothing. Nobody is thrown out for having something wrong with them.
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    num = (v, a, b, or = a) => (typeof v === 'number' && v === v ? clamp(v, a, b) : or),
    whole = (v, a, b, or) => Math.floor(num(v, a, b, or)),
    list = v => (Array.isArray(v) ? v : []),
    table = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
    LOTS = 1e300;
  function mendLook(l) {
    l = table(l);
    l.z = [0, 1].map(i => num(list(l.z)[i], 0, 1, 0.5));
    l.s = whole(l.s, 1, 99999);
    for (const k of LOCI) l[k] = [0, 1].map(i => (X.GENOME[k].some(q => q[0] === list(l[k])[i]) ? l[k][i] : usual(k)));
    return l;
  }
  // The kind, what is in its blood and what it looks like. An egg remembers no more than that of its parents.
  function mendBody(r) {
    r = table(r);
    if (!has(AB, r.k)) r.k = 'common';
    r.e = list(r.e)
      .filter(e => has(EL, e))
      .slice(0, 2);
    if (!r.e.length) r.e = [X.ELEMENTS[0].id];
    r.l = mendLook(r.l);
    return r;
  }
  function mendRare(r) {
    r = mendBody(r);
    r.u = whole(r.u, 0, 1e15);
    if (r.w === r.k || !has(AB, r.w)) r.w = '';
    r.t = whole(r.t, 0, X.TIERS.length - 1);
    r.n = table(r.n);
    for (const k in r.n) {
      if (has(KN, k)) r.n[k] = whole(r.n[k], 1, 5);
      else delete r.n[k];
    }
    r.g = whole(r.g, 0, 1e6);
    r.v = whole(r.v, 0, 5);
    r.z = num(r.z, 0, X.EGG.rest);
    r.p = list(r.p).filter(q => typeof q === 'string');
    if (typeof r.m !== 'string' || !r.m.trim()) r.m = pick(X.CALLED.first) + ' ' + pick(X.CALLED.any);
    return r;
  }
  function mendEgg(e) {
    e.u = whole(e.u, 0, 1e15);
    e.c = mendRare(e.c);
    e.a = mendBody(e.a);
    e.b = mendBody(e.b);
    e.secs = num(e.secs, 1, 1e4, 200);
    e.left = num(e.left, 0, e.secs);
    e.warm = num(e.warm, 0, e.secs);
    e.s = whole(e.s, 1, 99999);
    return e;
  }
  function mend(S) {
    const there = a => list(a).filter(q => q && typeof q === 'object');
    S.rares = there(S.rares).map(mendRare);
    S.eggs = there(S.eggs).map(mendEgg);
    const all = [...S.rares, ...S.eggs],
      seen = new Set();
    S.uid = 1 + all.reduce((m, q) => Math.max(m, q.u), whole(S.uid, 1, 1e15) - 1);
    for (const q of all) {
      if (!q.u || seen.has(q.u)) q.u = S.uid++;
      seen.add(q.u);
    }
    if (!S.rares.some(r => r.u === S.me)) S.me = 0;
    const kinds = new Set();
    S.lead = list(S.lead).filter(u => {
      const r = S.rares.find(r => r.u === u);
      return r && u !== S.me && !kinds.has(r.k) && kinds.add(r.k); // the second one of a kind stands down
    });
    S.box = { on: 0, have: 0, next: 30, afloat: 0, dry: 0, kind: 0, ...table(S.box) };
    for (const k in S.box) S.box[k] = num(S.box[k], 0, { have: 99, afloat: 80, next: 1e4 }[k] || LOTS);
    S.giga = table(S.giga);
    for (const k in S.giga) {
      const q = table(S.giga[k]);
      if (!has(AB, k)) delete S.giga[k];
      else S.giga[k] = { ...q, n: num(q.n, 0, LOTS), m: num(q.m, 0, LOTS), o: whole(q.o, 0, LOTS), k: whole(q.k, 0, 999), lv: whole(q.lv, 1, 999) };
    }
    S.cool = table(S.cool);
    for (const k in S.cool) if (!((S.cool[k] = num(S.cool[k], 0, 1e3)) > 0)) delete S.cool[k];
    S.toads = table(S.toads);
    S.free = table(S.free);
    for (const t of [S.toads, S.free]) for (const k in t) t[k] = whole(t[k], 0, LOTS);
    for (const k of ['boxes', 'hatched', 'laid', 'gigas', 'casts', 'freed', 'tier']) if (has(S.life, k)) S.life[k] = whole(S.life[k], 0, LOTS);
    for (const k of ['giga', 'grown', 'seen']) if (has(S.life, k)) S.life[k] = table(S.life[k]);
    S.run.pace = num(S.run.pace, 0, LOTS);
    S.due = num(S.due, 0, 900);
    return S;
  }

  TE.rares = { rules, mend, rollLook, mixLook, shown, words };
})(typeof window !== 'undefined' ? window : globalThis);
