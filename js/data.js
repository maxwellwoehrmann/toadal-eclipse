/* Toadal Eclipse: everything in the game, as tables.
   fx is a list of effects: x(key, n) multiplies, p(key, n) adds. The rules that read them are in core.js.
   need says when a thing appears: ['toad', id, count], ['caught', n], ['metas', n] and so on; see met() in core.js.
   The numbers were tuned with tools/bot.js, so run that after changing any of them.
   The facts were checked against museums, journals and AmphibiaWeb. If you add one, make sure it is true. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const x = (k, v) => [k, 'x', v],
    p = (k, v) => [k, '+', v];
  const K = 1e3,
    M = 1e6,
    B = 1e9,
    T = 1e12,
    Qa = 1e15,
    Qi = 1e18,
    Sx = 1e21,
    Sp = 1e24;

  const X = {
    DAY: 420,
    MILESTONES: [10, 25, 50, 100, 150, 200, 250, 300],
    META_AT: 3e9,
    BROOD: 1.5, // the Surinam toad catches nothing that could be doubled: every crowd of her has half as many young again
    ALONE: { full: 3600, slow: 0.1 }, // the young while nobody is there: for so many seconds as many as ever, and then so much of it (the owner, 31 December). Or after a night nine toads in ten would be hers. Her card says it (ui.js), and so does her rule below
    BURP_AT: 15,
    FILL: 65, // seconds of eating until you are full
    ROOM: 5, // how many flies fit on one long lick
    LICK1: 0.6, // what the first of them is worth, next to a tap; each one after it is worth a tenth more than the last
    LICKUP: 1.1,
    SHARE: 0.01, // of what the pond makes in a second, in every catch of yours, until you eat with the family
    MIDGES: 14, // what all the midges of one evening are worth between them, in seconds of flies
    MIDGES_ALL: 6, // and a little more if you get nearly all of them
    PAST: [6, 12], // all nine of a fly-past, and all nine on one lick
    // What is given is so many seconds of flies (core.js, gift), but never more than this share of what the life has eaten so far, or least flies. After so many lives (from)
    // it is so much more with every life, up to most of it, and after the first Moon it is moon times as much.
    GIFT: { share: 0.5, least: 20, from: 5, more: 0.1, most: 2, moon: 3 },
    // What turns up for whoever is there. secs: what it is worth. caught, toads, after: not before so many flies, toads and seconds. first, every: until the first one, and
    // from one to the next, in seconds of the clock it goes by. The page shows them, tools/bot.js takes them, and both go by core.js.
    PASTS: { caught: 150, first: 100, every: [170, 260] },
    BETS: { secs: 8, caught: 400, toads: 10, every: [150, 210] },
    WALL: { secs: 45, caught: 250, after: 420, first: 20, every: [300, 620] },
    PARCEL: { secs: 120, least: 25, caught: 60, after: 210 },
    FIRST: { gold: 105, caught: 30, rain: 290, wet: 38 }, // the first golden fly and the first rain, if they have not come by themselves
    DUSK: 60, // flies of your own until the midges have heard of you
    OVER: 5, // seconds that everything lies on its back when you have burped
    SPAWN: { k: 5, pow: 0.15 },
    SPAWN_EACH: 0.015,
    MARK_BONUS: 1.26,
    SETTLED: 3,
    MOON_FLIES: 6.12e27,
    // What a golden toad is worth: so much of all flies. A hundred can become one giga golden frog, which is worth half as much again as they were together and
    // stays for good. How many of them come with what is in X.MEALS: it is a hundred when the Sun is gone.
    GOLD: { each: 0.05, need: 100, worth: 1.5 },
    WISH: 1e26, // a hundred septillion flies (names.js)
    STRETCH: { start: 0.1, ratio: 1.25, cost: 25, grow: 2.09, bonus: 0.032 }
  };

  // What some of these were, for ponds that were there before (core.js, createGame): what the first spawn took and how much of it there was (at, k), and for a life that has
  // begun how much dearer every stretch was than the one before, and what its toads caught. They have been made slower since, because everybody who was there before them helps more.
  X.BEFORE = {
    name: 'Old habits',
    at: 8e8,
    k: 10,
    grow: 1.92,
    fx: Object.entries({ wood: 2700 / 1900, cane: 4100 / 2800, spadefoot: 2e4 / 1.2e4, glass: 1.8e5 / 9e4, flying: 1.4e6 / 4.6e5, purple: 4.7e6 / 1.5e6, clawed: 2.1e7 / 7e6 }).map(([id, k]) => ['toad.' + id, 'x', k])
  };

  // How many flies a life has to have eaten before there is any spawn.
  X.eggsAt = S => (S.terms ? X.META_AT : X.BEFORE.at);

  // A line through some points, both ways in powers of ten; past the last one it goes on as before.
  const along = (points, v) => {
    let i = 0;
    while (i < points.length - 2 && v > points[i + 1][0]) i++;
    const [[a, b], [c, d]] = [points[i], points[i + 1]];
    return b + ((v - a) / (c - a)) * (d - b);
  };
  // After the Moon there are nine more (X.MEALS), and each of them has to come round first: it takes so many seconds (secs). By then flies grow by noughts and not by
  // numbers, so everything is counted from what the last one took, in noughts. pull: how many more it takes to pull this one, when it has only just turned up; when it has
  // come round, no more than least. leg: how many more the last stretch on the way to it costs than the first. That goes down in the same time, so the way there opens one
  // stretch after the other, and whoever has more flies is there sooner. After that both go on getting easier, a good deal more slowly (slow) and up to a point (most), for
  // whoever had a stroke of luck last time. gap: how long the sky is empty before the next one turns up.
  // Measured with workshop/kit/moons.js: from the first Moon to the last of them it takes ten to fourteen hours.
  X.ORBIT = {
    legs: [
      { secs: 5400, pull: 24, leg: 22 },
      { secs: 5100, pull: 16, leg: 12 },
      { secs: 5400, pull: 16, leg: 12 },
      { secs: 5400, pull: 16, leg: 12 },
      { secs: 7800, pull: 16, leg: 12 },
      { secs: 9600, pull: 16, leg: 12 },
      { secs: 10600, pull: 16, leg: 12 },
      { secs: 12800, pull: 22, leg: 12 },
      { secs: 12000, pull: 16, leg: 8 }
    ],
    least: 0.6,
    back: 3, // where you have been before, the last stretch costs so many noughts less than what the last one took
    slow: 0.25,
    most: 0.4,
    gap: 24
  };
  // Past the Moon a stretch gets you less far. leg: it is as many of them from one planet to the next as from here to so many times as far. And when the planets are gone
  // there are two legs more, as far as this, while the Sun and the Earth come round.
  X.WAY = { leg: 14, on: [5e16, 4.4e26] };
  // What a gene costs: what it says in its row up to 150 spawn, which is as far as anybody gets before the first Moon, and a good deal more after that,
  // or all of them would be bought within two lives of eating her.
  X.DEAR = [[150, 150], [300, 4000], [1000, 40000], [2000, 2e5], [6000, 2.5e6], [30000, 3e7], [150000, 1.5e8], [1200000, 5e8], [1e7, 1.5e10], [1e9, 5e13]].map(p => p.map(Math.log10));
  X.dear = c => (c <= 150 ? c : Math.pow(10, along(X.DEAR, Math.log10(c))));

  /* ---------- the toads ---------- */
  X.TOADS = [
    {
      id: 'common',
      name: 'Common toad',
      many: 'Common toads',
      latin: 'Bufo bufo',
      cost: 12,
      grow: 1.15,
      rate: 0.2,
      rule: 'Sits. Waits. Eats. No tricks.',
      hello: 'This is Gerald. He was already on his way.',
      fact: 'A toad mostly sees food only when it moves. A fly sitting still right in front of it usually gets no reaction at all.',
      more: 'Toads flick their tongues at over three and a half metres a second. A 2022 study in Britain found more than fifty of them up trees, one of them three metres up. They have not said what they were doing there.'
    },
    {
      id: 'peeper',
      name: 'Spring peeper',
      many: 'Spring peepers',
      latin: 'Pseudacris crucifer',
      cost: 110,
      grow: 1.15,
      rate: 1,
      rule: 'Every peeper makes all the peepers 1% better. They will not stop telling you.',
      hello: 'It is the size of a paper clip. It is very loud.',
      fact: 'One male, about three centimetres long, is as loud from half a metre away as a motorcycle seven and a half metres off.',
      more: 'A big chorus heard from a long way away sounds like sleigh bells. They are said to sing in trios, started by whoever has the deepest voice.'
    },
    {
      id: 'redeye',
      name: 'Red-eyed tree frog',
      many: 'Red-eyed tree frogs',
      latin: 'Agalychnis callidryas',
      cost: 950,
      grow: 1.15,
      rate: 5,
      rule: 'Catches three times as much at night.',
      hello: 'She opens her eyes. You wish she had done it more slowly.',
      fact: 'Its unhatched eggs can tell a snake from rain. Shaken by a snake, they hatch up to 30 per cent early and leave.',
      more: 'Asleep it is a plain green lump. Disturbed, it shows red eyes, orange feet and blue sides all at once. Rival males settle things by shaking the branch.'
    },
    {
      id: 'bullfrog',
      name: 'Bullfrog',
      many: 'Bullfrogs',
      latin: 'Lithobates catesbeianus',
      cost: 8500,
      grow: 1.15,
      rate: 24,
      rule: 'Eats anything. 8% better for every kind of odd fly in your field guide.',
      hello: 'He looks at you as if deciding something.',
      fact: 'It eats almost anything that fits in its mouth: insects, mice, birds, snakes, turtles, other frogs, even small alligators.',
      more: 'You can tell a male by his eardrums, which are bigger than his eyes. Hers are the same size as her eyes.'
    },
    {
      id: 'dart',
      name: 'Dart frog',
      many: 'Dart frogs',
      latin: 'Dendrobates tinctorius',
      cost: 75 * K,
      grow: 1.15,
      rate: 112,
      rule: 'You are what you eat. 4% better for every odd fly the pond has eaten in this life.',
      hello: 'Very blue. Very calm. Taps one toe.',
      fact: 'Raised on fruit flies, it has no poison at all. In the wild the poison comes from what it eats, such as ants and mites.',
      more: 'It taps its toes when it hunts, faster when the food is in reach. The spots are different on every frog. Fathers carry the tadpoles on their backs to very small pools in plants.'
    },
    {
      id: 'surinam',
      name: 'Surinam toad',
      many: 'Surinam toads',
      latin: 'Pipa pipa',
      cost: 800 * K,
      grow: 1.16,
      rate: 0,
      rule: 'No tongue. Catches nothing. Once a minute a common toad climbs out of her back. After you have been away for an hour, a tenth as often.',
      hello: 'She floats in. There is something about her back.',
      fact: 'Her eggs sink into the skin of her back. Three or four months later, finished toadlets push their way out.',
      more: 'She lays sixty to a hundred. The parents somersault through the water together and the eggs land on her back at the top of each loop.'
    },
    {
      id: 'wood',
      name: 'Wood frog',
      many: 'Wood frogs',
      latin: 'Lithobates sylvaticus',
      cost: 9 * M,
      grow: 1.15,
      rate: 1900,
      rule: 'Keeps its catch in the ice, then thaws and pays double. Tap the ice to thaw it early.',
      hello: 'He is frozen solid. He says it is fine.',
      fact: 'In Alaska, wood frogs stayed frozen for 193 days on average, down to −18 °C, with no heartbeat. All eighteen of the frogs being followed survived.',
      more: 'When it thaws, the heart starts first, then the brain, then the legs. Nobody yet understands what starts the heart.'
    },
    {
      id: 'cane',
      name: 'Cane toad',
      many: 'Cane toads',
      latin: 'Rhinella marina',
      cost: 120 * M,
      grow: 1.17,
      rate: 2800,
      rule: 'Multiplies by itself, for free: up to five more for every one you buy.',
      hello: 'You only bought the one.',
      fact: 'In 1935, 102 of them were taken to Australia to eat beetles. They hardly touched the beetles. They have never stopped spreading.',
      more: 'The ones at the front have longer legs. They eat dog food. Small ones wave a toe to bring even smaller ones close enough to eat.'
    },
    {
      id: 'spadefoot',
      name: 'Spadefoot',
      many: 'Spadefoots',
      latin: 'Scaphiopus couchii',
      cost: 3 * B,
      grow: 1.15,
      rate: 1.2e4,
      rule: 'Asleep in the mud. Thunder wakes it: fourteen times as much for as long as the rain lasts.',
      hello: 'There is a new lump of mud. The mud is snoring.',
      fact: 'It spends most of the year underground. What calls it up seems to be not the wet but the low rumble of the storm.',
      more: 'One enormous meal can last it a year. Its young go from egg to toad in as little as eight days, before the puddle dries. A cousin of his smells of peanut butter.'
    },
    {
      id: 'glass',
      name: 'Glass frog',
      many: 'Glass frogs',
      latin: 'Hyalinobatrachium',
      cost: 200 * B,
      grow: 1.15,
      rate: 9e4,
      rule: 'Fades while you leave things alone. After three minutes without a tap, six times as much.',
      hello: 'You can see what it had for lunch. It was a fly.',
      fact: 'Asleep, it packs about 89 per cent of its red blood cells into its liver and turns two to three times more see-through.',
      more: 'How it avoids blood clots is not known. Rival males do push-ups on all fours. Fathers sit up with the eggs.'
    },
    {
      id: 'flying',
      name: 'Flying frog',
      many: 'Flying frogs',
      latin: 'Rhacophorus nigropalmatus',
      cost: 50 * T,
      grow: 1.15,
      rate: 4.6e5,
      rule: 'Glides down from the tip of your tongue. 25% better for every landmark you have passed in this life.',
      hello: 'It arrives from above, with a slap.',
      fact: 'It jumps from a high branch, spreads four enormous webbed feet, and glides, sometimes fifteen metres or more.',
      more: 'Alfred Russel Wallace was handed one in Sarawak in 1855 by a man who had watched it come down from a tall tree as if it flew.'
    },
    {
      id: 'purple',
      name: 'Purple frog',
      many: 'Purple frogs',
      latin: 'Nasikabatrachus sahyadrensis',
      cost: 10 * Qa,
      grow: 1.15,
      rate: 1.5e6,
      rule: 'Catches ten times as much while you are away, three times as much at night, and nothing by day.',
      hello: 'Something was here while you were out. It has left a hole.',
      fact: 'It lives underground and comes up for about two weeks a year. Science only gave it a name in 2003.',
      more: 'It clucks like a hen. Its closest living relatives are in the Seychelles, across an ocean from India.'
    },
    {
      id: 'goliath',
      name: 'Goliath frog',
      many: 'Goliath frogs',
      latin: 'Conraua goliath',
      cost: 5 * Qi,
      grow: 1.16,
      rate: 8e6,
      rule: 'Moves the rocks. Every one makes all the other toads 2% better.',
      hello: 'You thought that was a hill.',
      fact: 'The largest frog on Earth builds its own nursery ponds, shifting stones of up to two kilos: over half its own weight.',
      more: 'It has no croak to speak of. It opens its mouth and sings one very high note, like a kettle, for up to a minute and a half.'
    },
    {
      id: 'clawed',
      name: 'Clawed frog',
      many: 'Clawed frogs',
      latin: 'Xenopus laevis',
      cost: 3 * Sx,
      grow: 1.18,
      rate: 7e6,
      rule: 'Has been cloned. Has been to space. Every one you buy counts as one more of every other toad.',
      hello: 'She takes off the helmet, looks around, and puts it back on.',
      fact: 'John Gurdon was growing cloned tadpoles from its cells in 1962, more than thirty years before Dolly the sheep.',
      more: 'It has no tongue and stuffs food in with both hands. In 1992 it flew on the space shuttle. For thirty years it was also the best pregnancy test there was.'
    }
  ];
  // Not for sale in the ordinary way.
  X.AXOLOTL = {
    id: 'axolotl',
    name: 'Axolotl',
    many: 'Axolotls',
    latin: 'Ambystoma mexicanum',
    cost: 5 * M,
    grow: 10,
    bonus: 0.13,
    rate: 40,
    need: ['metas', 1],
    rule: 'Not a frog. Never metamorphoses, so it stays with you from life to life. Each one makes all flies 13% better.',
    hello: 'It smiles at you. You smile back. Neither of you mentions it.',
    fact: 'It never metamorphoses. It keeps its gills, stays in the water, and grows old as an enormous tadpole.',
    more: 'It can grow back a whole leg. In Aztec legend the god Xolotl turned himself into one to avoid something he did not want to do.'
  };

  /* ---------- upgrades ---------- */
  X.UPGRADES = [];
  const PRICE = [28, 120, 1800, 80000, 1.2e8, 1.8e11],
    AT = [1, 10, 25, 50, 100, 150];
  function line(id, list) {
    const i = X.TOADS.findIndex(t => t.id === id),
      c = X.TOADS[i].cost * (i > 6 ? 1.57 : 1);
    list.forEach(([name, fx, does, joke], i) =>
      X.UPGRADES.push({ id: id + '.' + (i + 1), who: id, tier: i + 1, name, need: ['toad', id, AT[i]], cost: c * PRICE[i], fx, does, joke })
    );
  }
  const by = (id, n) => [x('toad.' + id, n)];

  X.UPGRADES.push(
    {
      id: 'reflex1',
      who: 'you',
      tier: 1,
      name: 'Reflex',
      need: ['caught', 5],
      cost: 10,
      fx: [p('reflex', 1 / 3)],
      does: 'Your tongue catches a fly by itself every 3 seconds.',
      joke: 'Something in your neck has ideas.',
      feel: 0.9
    },
    {
      id: 'spit1',
      who: 'you',
      tier: 1,
      name: 'Better spit',
      need: ['caught', 10], // when you can pay for Reflex, and not after it, or the shop shuts up behind the first thing you buy and opens again
      cost: 60,
      fx: [x('click', 2)],
      does: 'Your own catches are worth twice as much.',
      joke: 'Runny when it lands. Thicker than honey when it leaves.'
    },
    {
      id: 'aim1',
      who: 'you',
      tier: 1,
      name: 'Close enough',
      need: ['caught', 25],
      cost: 140,
      fx: [p('radius', 16), p('swarm', 3)],
      does: 'You can tap further from a fly and still catch it, for good. More flies come.',
      joke: 'It counts.',
      keep: 1,
      feel: 0.1
    },
    {
      id: 'hold',
      who: 'you',
      tier: 2,
      name: 'Hold and sweep',
      need: ['caught', 40],
      cost: 300,
      fx: [p('sweep', 1)],
      does: 'Hold, and your tongue stays out. Flies stick to it, up to five, and each is worth more than the last. You keep this for good.',
      keep: 1,
      joke: 'Your wrist sends its regards.',
      feel: 0.4
    },
    {
      id: 'reflex2',
      who: 'you',
      tier: 2,
      name: "Flies, Dan'l, flies",
      need: [
        ['up', 'reflex1'],
        ['made', 400]
      ],
      cost: 1200,
      fx: [p('reflex', 0.4)],
      does: 'Your tongue catches by itself more than twice as often.',
      joke: 'Somebody only has to say it and you are over the counter.'
    },
    {
      id: 'eyes',
      who: 'you',
      tier: 2,
      name: 'Swallow with your eyes',
      need: ['made', 1500],
      cost: 4000,
      fx: [x('click', 2)],
      does: 'Your own catches are worth twice as much.',
      joke: 'You push the fly down with your eyeballs. This is normal.'
    },
    {
      id: 'still',
      who: 'you',
      tier: 2,
      name: 'Look again',
      need: ['settled', 5],
      cost: 9000,
      fx: [p('settled', 3)],
      does: 'Flies that are sitting still are worth twice as much.',
      joke: 'You are the only toad in history to have thought of it.',
      feel: 0.15
    },
    {
      id: 'bounce1',
      who: 'you',
      tier: 2,
      name: 'Off the wing',
      need: ['made', 9000],
      cost: 25 * K,
      fx: [p('bounce', 1)],
      does: 'Your tongue bounces on to one more fly, and has room for two more when you hold.',
      joke: 'The second fly had just started to relax.',
      feel: 0.3
    },
    {
      id: 'share1',
      who: 'you',
      tier: 3,
      name: 'Eat with the family',
      need: ['made', 30 * K],
      cost: 80 * K,
      fx: [p('share', 0.02)],
      does: 'Your catches start with 2% of what the toads make in a second. A bounce adds a fifth of that.',
      joke: 'Everyone chews at once. It is a sound.'
    },
    {
      id: 'bar',
      who: 'you',
      tier: 3,
      keys: 1, // no use to anybody without a keyboard (core.js, upOpen)
      name: 'Space programme',
      need: ['made', 6 * B],
      cost: 15 * B, // about half an hour in: hammering on it is too easy for the first few lives
      fx: [p('bar', 1)],
      does: 'The space bar catches the nearest fly. Hold it and it goes on catching. You keep this for good.',
      keep: 1,
      joke: 'It has one button. It is a wide one.',
      feel: 0.15
    },
    {
      id: 'streak1',
      who: 'you',
      tier: 3,
      name: 'Finish your plate',
      need: ['made', 120 * K],
      cost: 300 * K,
      fx: [p('streak.cap', 15)],
      does: 'Each catch in a row adds 1%. Streaks can go 15% higher.',
      joke: 'There are toads elsewhere with no flies at all.'
    },
    {
      id: 'blink',
      who: 'you',
      tier: 3,
      name: 'Quicker than a blink',
      need: ['made', M],
      cost: 3 * M,
      fx: [x('hand', 1.5)],
      does: 'Your own catches are worth 50% more.',
      joke: 'Five times quicker. Somebody timed it.'
    },
    {
      id: 'bounce2',
      who: 'you',
      tier: 3,
      name: 'Two-cushion shot',
      need: ['made', 15 * M],
      cost: 45 * M,
      fx: [p('bounce', 1)],
      does: 'Your tongue bounces on to one more fly, and has room for two more when you hold.',
      joke: 'Off the wing, off the wing, down the hatch.'
    },
    {
      id: 'reflex3',
      who: 'you',
      tier: 4,
      name: 'Eating in your sleep',
      need: ['made', 200 * M],
      cost: 600 * M,
      fx: [p('reflex', 1.3)],
      does: 'Your tongue catches two flies a second by itself.',
      joke: 'You wake up full.'
    },
    {
      id: 'heart',
      who: 'you',
      tier: 4,
      name: 'Swallow with feeling',
      need: ['made', 5 * B],
      cost: 15 * B,
      fx: [p('crit', 0.08)],
      does: '8% of your catches count five times.',
      joke: 'It bumps your heart on the way past. That is a real thing that toads do.'
    },
    {
      id: 'share2',
      who: 'you',
      tier: 4,
      name: 'Head of the table',
      need: ['made', 200 * B],
      cost: 600 * B,
      fx: [p('share', 0.02)],
      does: 'Your catches start with 2% more of what the toads make in a second.',
      joke: 'You carve.'
    },
    {
      id: 'bounce3',
      who: 'you',
      tier: 5,
      name: 'Nobody saw it',
      need: ['made', 40 * T],
      cost: 120 * T,
      fx: [p('bounce', 2)],
      does: 'Your tongue bounces on to two more flies, and has room for four more when you hold.',
      joke: 'It still happened.'
    },
    {
      id: 'aim2',
      who: 'you',
      tier: 5,
      name: 'Look behind you',
      need: ['made', 5 * Qa],
      cost: 15 * Qa,
      fx: [p('radius', 20), x('sweep.speed', 1.6)],
      does: 'You catch flies from further off, and sweep faster.',
      joke: 'You can see nearly all the way round. It has never helped socially.'
    },
    {
      id: 'share3',
      who: 'you',
      tier: 5,
      name: 'Eating for four hundred',
      need: ['made', Qi],
      cost: 3 * Qi,
      fx: [p('share', 0.025)],
      does: 'Your catches start with 2.5% more of what the toads make in a second.',
      joke: 'The doctor used the word clutch.'
    },
    {
      id: 'tesla',
      who: 'you',
      tier: 6,
      name: 'Sixteen tesla',
      need: ['made', 5 * Sx],
      cost: 15 * Sx,
      fx: [x('all', 2)],
      does: 'All flies doubled. Everybody floats a bit.',
      joke: 'A man floated a frog in a magnet and won a silly prize. Ten years later he won the serious one.'
    },

    {
      id: 'croak1',
      who: 'croak',
      tier: 1,
      name: 'The Big Croak',
      need: ['total', 12],
      cost: 3500,
      fx: [p('croak', 1)],
      does: 'Everybody croaks and every tongue goes off at once. Tap the button on the water, or press C. You keep this for good.',
      keep: 1,
      joke: 'There are finally enough of you to be a nuisance.',
      feel: 0.5
    },
    {
      id: 'croak2',
      who: 'croak',
      tier: 2,
      name: 'From the belly',
      need: [
        ['up', 'croak1'],
        ['croaks', 4]
      ],
      cost: 700 * K,
      fx: [x('croak.power', 1.6)],
      does: 'The Big Croak catches 60% more.',
      joke: 'You have been croaking from the throat like an amateur.'
    },
    {
      id: 'croak3',
      who: 'croak',
      tier: 3,
      name: 'Breathe through your skin',
      need: [
        ['up', 'croak2'],
        ['croaks', 15]
      ],
      cost: 4 * B,
      fx: [x('croak.speed', 1.3)],
      does: 'The Big Croak is ready 30% more often.',
      joke: 'You have always been able to. It is a bit damp.'
    },
    {
      id: 'croak4',
      who: 'croak',
      tier: 4,
      name: 'It sounds like thunder',
      need: [
        ['up', 'croak3'],
        ['toad', 'spadefoot', 1]
      ],
      cost: 900 * B,
      fx: [p('croak.thaw', 1), p('croak.wake', 12)],
      does: 'The Big Croak thaws your wood frogs and wakes the spadefoots for 12 seconds.',
      joke: 'They come up dressed for a storm. Nobody owns up.',
      feel: 0.2
    },

    {
      id: 'light',
      who: 'pond',
      tier: 1,
      name: 'The porch light',
      need: ['made', 2500],
      cost: 7000,
      fx: [p('swarm', 4), x('special.rate', 1.2)],
      does: 'More flies about, and odd ones come by more often.',
      joke: 'The people in the house never found out who left it on.'
    },
    {
      id: 'cow',
      who: 'cow',
      tier: 1,
      name: 'A cow',
      need: ['made', 60 * K],
      cost: 180 * K,
      fx: [x('all', 1.25), p('swarm', 5)],
      does: 'All flies +25%. She stands on the far bank.',
      joke: 'She came with flies.',
      feel: 0.3
    },
    {
      id: 'pads',
      who: 'pond',
      tier: 2,
      name: 'Bigger lily pads',
      need: ['total', 80],
      cost: 9 * M,
      fx: [x('pond', 1.3)],
      does: 'All your toads catch 30% more.',
      joke: 'Elbow room. Not that you have elbows. You do have elbows.'
    },
    // royal: not for sale. They stand in the pond like a cow or a lamp, but they come when the frogs want a king (X.ROYALS).
    { id: 'log', who: 'pond', tier: 3, name: 'King Log', royal: 1, cost: 0, fx: [x('all', 1.4), x('off.rate', 2)] },
    { id: 'stork', who: 'pond', tier: 3, name: 'King Stork', royal: 1, cost: 0, fx: [x('all', 1.75), p('stork', 1)] },
    {
      id: 'cow2',
      who: 'cow',
      tier: 2,
      name: 'Another cow',
      need: [
        ['up', 'cow'],
        ['made', 2 * B]
      ],
      cost: 6 * B,
      fx: [x('all', 1.35), p('swarm', 5)],
      does: 'All flies +35%.',
      joke: 'The first one was lonely. The flies were not.'
    },
    {
      id: 'sandwich',
      who: 'pond',
      tier: 4,
      name: 'A dropped sandwich',
      need: [
        ['kinds', 8],
        ['made', 100 * B]
      ],
      cost: 300 * B,
      fx: [x('special.rate', 1.2), x('special.stay', 1.3)],
      does: 'Odd flies come more often and stay longer.',
      joke: 'Egg.'
    },
    {
      id: 'cow3',
      who: 'cow',
      tier: 3,
      name: 'A herd',
      need: [
        ['up', 'cow2'],
        ['made', 100 * T]
      ],
      cost: 300 * T,
      fx: [x('all', 1.5), p('swarm', 6)],
      does: 'All flies +50%.',
      joke: 'You have lost control of the cow situation.'
    }
  );
  line('common', [
    ['Sit up straight', by('common', 2), 'Common toads catch twice as much.', 'They had been slouching.'],
    ['Warts and all', by('common', 2), 'Common toads catch twice as much.', 'You cannot catch them from a toad. People ask.'],
    ['A knot of toads', by('common', 2), 'Common toads catch twice as much.', 'That is the real word for a group of toads. Nobody tied it.'],
    ['Up a tree', by('common', 2.5), 'Common toads catch two and a half times as much.', 'Three metres up. Would not say why.'],
    ['Toad crossing', by('common', 3), 'Common toads catch three times as much.', 'There is a sign now. A volunteer holds a bucket.'],
    ['Same pond every spring', by('common', 4), 'Common toads catch four times as much.', 'They walk past other ponds to get to it.']
  ]);
  line('peeper', [
    ['Sing louder', by('peeper', 2), 'Peepers catch twice as much.', 'As loud as a motorcycle. Smaller than its key.'],
    [
      'Sing in threes',
      [x('chorus.power', 2)],
      'Peepers help each other twice as much.',
      'The one with the deepest voice starts. They have discussed it.'
    ],
    ['Noise complaint', by('peeper', 2), 'Peepers catch twice as much.', 'Filed by another frog.'],
    [
      'Sleigh bells',
      [x('chorus.power', 2)],
      'Peepers help each other twice as much.',
      'That is what it sounds like, if you are far enough away. You are not.'
    ],
    ['Wall of sound', by('peeper', 4), 'Peepers catch four times as much.', 'It has a door. The door is also sound.'],
    ['Encore', [x('chorus.power', 3)], 'Peepers help each other three times as much.', 'Nobody asked.']
  ]);
  line('redeye', [
    ['Eyes shut', by('redeye', 2), 'Tree frogs catch twice as much.', 'A leaf.'],
    ['Eyes open', [x('redeye.night', 1.5)], 'Tree frogs catch 50% more at night.', 'Not a leaf.'],
    ['Suction toes', by('redeye', 2), 'Tree frogs catch twice as much.', 'Can hang upside down. Does.'],
    ['Hatch early', by('redeye', 2.5), 'Tree frogs catch two and a half times as much.', 'The eggs can feel a snake coming, and leave.'],
    ['Shake the branch', [x('redeye.night', 2)], 'Tree frogs catch twice as much at night.', 'It is how they argue. It is all they do up there.'],
    ['Red-eye flight', by('redeye', 4), 'Tree frogs catch four times as much.', 'Window seat.']
  ]);
  line('bullfrog', [
    ['Open wide', by('bullfrog', 2), 'Bullfrogs catch twice as much.', 'Wider.'],
    ['Jug-o-rum', by('bullfrog', 2), 'Bullfrogs catch twice as much.', 'It is the only thing they say. Nobody has brought them any.'],
    ['Will eat that', [x('bull.power', 2)], 'Every kind of odd fly counts double for bullfrogs.', 'And that. And whatever that was.'],
    ['Enormous ears', by('bullfrog', 2.5), 'Bullfrogs catch two and a half times as much.', 'Bigger than his eyes. He heard you say it.'],
    ['An army of frogs', by('bullfrog', 3), 'Bullfrogs catch three times as much.', 'An army marches on its stomach. This one is mostly stomach.'],
    ['Small alligator', by('bullfrog', 5), 'Bullfrogs catch five times as much.', 'Was one.']
  ]);
  line('dart', [
    ['Please do not lick', by('dart', 2), 'Dart frogs catch twice as much.', 'Good advice in general.'],
    [
      'Varied diet',
      [x('toxic.power', 1.75)],
      'Dart frogs gain 75% more from every odd fly eaten.',
      'On fruit flies alone they are perfectly harmless. Do not tell them.'
    ],
    ['Blue means no', by('dart', 2), 'Dart frogs catch twice as much.', 'It is a clear and simple system.'],
    ['Tap tap tap', by('dart', 2.5), 'Dart frogs catch two and a half times as much.', 'One toe, faster and faster. Lunch can hear it.'],
    [
      'Piggyback',
      by('dart', 3),
      'Dart frogs catch three times as much.',
      'He carries the tadpoles to the pool on his back. They ask if they are nearly there.'
    ],
    ['Acquired taste', [x('toxic.power', 2.5)], 'Dart frogs gain two and a half times as much from every odd fly eaten.', 'Acquired once.']
  ]);
  line('surinam', [
    ['Room for one more', [x('birth.rate', 1.5)], 'Surinam toads give 50% more common toads.', 'On her back. In her back.'],
    ['Do not think about it', [x('birth.rate', 1.5)], 'Surinam toads give 50% more common toads.', 'You are thinking about it.'],
    ['Family resemblance', by('common', 3), 'Common toads catch three times as much.', 'There is none. She has checked.'],
    ['A hundred at a time', [x('birth.rate', 1.5)], 'Surinam toads give 50% more common toads.', 'She has stopped using names.'],
    ['They grow up so fast', [x('pond', 1.25)], 'All your toads catch 25% more.', 'Out of her back.'],
    ['Empty nest', [x('toad.peeper', 4), x('toad.redeye', 4)], 'Spring peepers and red-eyed tree frogs catch four times as much.', 'They have moved into the holes.']
  ]);
  line('wood', [
    ['Mostly sugar', by('wood', 2), 'Wood frogs catch twice as much.', 'It stops the ice getting anywhere important.'],
    ['Frozen assets', [x('thaw.power', 1.5)], 'Every thaw pays 50% more.', 'The bank would not take them.'],
    ['Heart, brain, legs', by('wood', 2), 'Wood frogs catch twice as much.', 'They come back on in that order. For a moment he is only love.'],
    [
      '193 days',
      [x('ice.time', 2), x('thaw.power', 1.25)],
      'Thaws come half as often, and pay two and a half times as much.',
      'He did not go once. All winter. He would like you to know that.'
    ],
    ['Spring forward', by('wood', 3.5), 'Wood frogs catch three and a half times as much.', 'First to the pond every year, still slightly crunchy.'],
    ['Room temperature', [x('thaw.power', 2)], 'Every thaw pays twice as much.', 'Controversial.']
  ]);
  line('cane', [
    ['Beetles, you said', by('cane', 2), 'Cane toads catch twice as much.', 'They looked at the beetles. They looked at everything else.'],
    ['Longer legs', [x('cane.rate', 1.5)], 'Cane toads multiply 50% faster.', 'The ones at the front are better at being at the front.'],
    ['Somebody left the dog food out', by('cane', 2), 'Cane toads catch twice as much.', 'The dog has decided to say nothing.'],
    ['Come and look at my toe', by('cane', 2.5), 'Cane toads catch two and a half times as much.', 'It is a nice toe. Do not go and look at it.'],
    [
      '102',
      [x('cane.cap', 2), x('cane.rate', 1.5)],
      'Twice as many cane toads fit in the pond, and they multiply 50% faster.',
      'That was all there were. A hundred and two.'
    ],
    ['It is their pond now', by('cane', 5), 'Cane toads catch five times as much.', 'You may stay.']
  ]);
  line('spadefoot', [
    ['Dig down', by('spadefoot', 2), 'Spadefoots catch twice as much.', 'Backwards. Bottom first.'],
    ['Ear to the ground', [x('rain.rate', 1.5)], 'It rains 50% more often.', 'They hear thunder through the mud and get dressed.'],
    ['His cousin smells of peanut butter', by('spadefoot', 2), 'Spadefoots catch twice as much.', 'It is true. It is not an invitation.'],
    ['One big lunch a year', [x('spade.rain', 1.8)], 'Spadefoots catch 80% more in the rain.', 'He has been thinking about the menu since March.'],
    ['Eight-day childhood', by('spadefoot', 3.5), 'Spadefoots catch three and a half times as much.', 'Egg on Monday. Mortgage by Tuesday week.'],
    ['Wet season', [x('rain.len', 1.7)], 'Rain lasts 70% longer.', 'They have not slept in days. They are thrilled.']
  ]);
  line('glass', [
    ['Nothing to hide', by('glass', 2), 'Glass frogs catch twice as much.', 'It is all just there.'],
    [
      'Hide the red bits',
      [x('glass.power', 1.5)],
      'Left alone, glass frogs gain 50% more.',
      'The blood goes in the liver. The rest of him goes away.'
    ],
    ['Push-ups', by('glass', 2), 'Glass frogs catch twice as much.', 'All four legs. You can see the muscles. You can see everything.'],
    ['Heart on display', by('glass', 2.5), 'Glass frogs catch two and a half times as much.', 'It is going quite fast. He likes you.'],
    ['Clear conscience', [x('glass.speed', 2)], 'Glass frogs fade twice as quickly.', 'You can see that too.'],
    ['Double glazing', by('glass', 5), 'Glass frogs catch five times as much.', 'Warmer in winter.']
  ]);
  line('flying', [
    ['Spread the toes', by('flying', 2), 'Flying frogs catch twice as much.', 'Every foot is a small umbrella.'],
    [
      'Fifteen metres, tree to tree',
      [x('glide.power', 1.5)],
      'Flying frogs gain 50% more from every landmark.',
      'Technically falling. Beautifully falling.'
    ],
    ['Soft landing', by('flying', 2), 'Flying frogs catch twice as much.', 'On the cow.'],
    ['Frequent flyer', [x('glide.power', 1.75)], 'Flying frogs gain 75% more from every landmark.', 'He has the card.'],
    [
      'Foam nest',
      by('flying', 3.5),
      'Flying frogs catch three and a half times as much.',
      'She whips it up with her back legs. It is lighter than anything you have ever made.'
    ],
    ['Holding pattern', by('flying', 5), 'Flying frogs catch five times as much.', 'Over the cow.']
  ]);
  line('purple', [
    ['Do not look', by('purple', 2), 'Purple frogs catch twice as much.', 'Seriously.'],
    ['Two weeks a year', by('purple', 2), 'Purple frogs catch twice as much.', 'The rest is private.'],
    ['Clucks like a hen', by('purple', 2), 'Purple frogs catch twice as much.', 'The hen has asked for this to stop.'],
    [
      'Relatives in the Seychelles',
      by('purple', 2.5),
      'Purple frogs catch two and a half times as much.',
      'They used to be next door. Then the door was India.'
    ],
    ['Discovered in 2003', by('purple', 3.5), 'Purple frogs catch three and a half times as much.', 'By science. He had known for some time.'],
    ['Bigger hole', by('purple', 5), 'Purple frogs catch five times as much.', 'No further questions.']
  ]);
  line('goliath', [
    ['Move that rock', by('goliath', 2), 'Goliath frogs catch twice as much.', 'He builds the pond himself.'],
    [
      'Move the bigger rock',
      [x('goliath.power', 1.5)],
      'Goliath frogs help the others 50% more.',
      'It was fine where it was. He knows that.'
    ],
    ['The weight of a small cat', by('goliath', 2), 'Goliath frogs catch twice as much.', 'The cat would like it known that she is big-boned.'],
    [
      'Sings like a kettle',
      [x('goliath.power', 1.5)],
      'Goliath frogs help the others 50% more.',
      'A minute and a half on one note. Nobody has had the heart.'
    ],
    ['Landscape gardening', by('goliath', 3.5), 'Goliath frogs catch three and a half times as much.', 'He is not taking questions about the rocks.'],
    ['Planning permission', [x('goliath.power', 2)], 'Goliath frogs help the others twice as much.', 'He stood in the office until they said yes.']
  ]);
  line('clawed', [
    ['Hands are fine', by('clawed', 2), 'Clawed frogs catch twice as much.', 'No tongue. She uses both hands. She is doing better than you.'],
    ['Before the sheep', by('clawed', 2), 'Clawed frogs catch twice as much.', 'Thirty years before. Nobody named her.'],
    ['Copy of a copy', [x('clone.power', 2)], 'Every clawed frog you buy counts as two more of every other toad.', 'The second one is a little blurry.'],
    [
      'Flew on the shuttle',
      by('clawed', 3),
      'Clawed frogs catch three times as much.',
      'She has seen the Moon from up there. She says it looks filling.'
    ],
    [
      'Copy of a copy of a copy',
      [x('clone.power', 2)],
      'Every clawed frog you buy counts as four more of every other toad.',
      'This one is mostly enthusiasm.'
    ],
    ['She can also tell if you are pregnant', by('clawed', 6), 'Clawed frogs catch six times as much.', 'Ask a chemist from 1950.']
  ]);

  // Whoever has been here longest helps everybody, and two who came one after the other help each other most, or nobody would buy a peeper after the first hour. These lie
  // between the six above and go on after them, so that there is something new for each kind whenever the flies have become some fifty times as many (workshop/kit/fair.js
  // says how long nobody hears anything).
  const OLD = [[75, 3e6], [125, 4.7e9], [175, 9e12], [225, 4.5e14]];
  const old = (id, from, list) => {
    const two = [['peeper', 'redeye'], ['bullfrog', 'dart'], ['wood', 'cane']].find(q => q.includes(id)) || [],
      [a, b] = two.map(q => X.TOADS.find(t => t.id === q).many),
      does = a ? `${a} and ${b.toLowerCase()} catch 50% more, and all your toads 10%.` : 'All your toads catch 10% more.';
    list.forEach(([name, joke], i) => {
      const [n, k] = OLD[from + i];
      X.UPGRADES.push({ id: id + '.' + (i + 7), who: id, tier: i + 7, name, need: ['toad', id, n], cost: X.TOADS.find(t => t.id === id).cost * k, fx: [x('pond', 1.1), ...two.map(q => x('toad.' + q, 1.5))], does, joke });
    });
  };
  old('common', 1, [
    ['A good turnout', 'Nobody had anything else on.'],
    ['Regulars', 'Same lily pad, same time, same fly.'],
    ['Not that common', 'They have counted. They are.']
  ]);
  old('peeper', 0, [
    ['Second verse', 'Same as the first.'],
    ['Sound check', 'One, two. They cannot count to three.'],
    ['By popular demand', 'The demand was theirs.'],
    ['Number one in the hedge', 'The hedge has no other station.']
  ]);
  old('redeye', 0, [
    ['Firm handshake', 'It takes a while to get the hand back.'],
    ['Gold eyelids', 'So that she can watch you while she is asleep.'],
    ['Up all night', 'Somebody has to be. She was anyway.'],
    ['Not a leaf after all', 'The other leaves had begun to wonder.']
  ]);
  old('bullfrog', 0, [
    ['Room for pudding', 'There was a pudding here a minute ago.'],
    ['Second helpings', 'He has not finished the first. He is planning ahead.'],
    ['A word with the heron', 'It was a short word. The heron has moved.'],
    ['The big lily pad', 'Nobody gave it to him. Nobody asked.']
  ]);
  old('dart', 0, [
    ['Smallest in the room', 'Everybody else has gone to another room.'],
    ['Warning label', 'It lists everything.'],
    ['Handle with gloves', 'Then throw away the gloves. Then move house.'],
    ['Perfectly harmless', 'Since the fruit flies. He would rather you kept it to yourself.']
  ]);
  old('surinam', 0, [
    ['Open plan', 'Everybody can hear everybody. It is a back.'],
    ['Head count', 'She gets a different number every time.']
  ]);
  old('wood', 0, [
    ['Defrost setting', 'He prefers the window sill.'],
    ['Warm hands', 'Cold heart. It starts again in a minute.']
  ]);
  old('cane', 0, [['Right of way', 'They were crossing anyway.']]);
  old('spadefoot', 0, [['Good drainage', 'He chose the plot himself.']]);

  /* ---------- the way up. fly: where the one with the bent wing is waiting. plaque: true, all of it ---------- */
  X.MARKS = [
    {
      id: 'eyebrow',
      m: 0.12,
      name: 'Your own eyebrow',
      fx: [],
      does: 'You keep the feeling.',
      say: 'You have licked your own eyebrow. You do not have eyebrows.',
      fly: '',
      plaque: 'You swallow with your eyes. They sink into your head and push. Every toad does it, and nobody mentions it.'
    },
    {
      id: 'daisy',
      m: 0.3,
      name: 'A daisy',
      fx: [p('click', 1)],
      does: 'Every catch is worth 1 more, for good.',
      say: 'You can lick the daisy. The fly has gone.',
      fly: 'It is sitting on a daisy, 30 cm away. It is cleaning its face.',
      plaque: "A real toad's tongue reaches about two centimetres past its lips. Yours was already unusual."
    },
    {
      id: 'gnome',
      m: 1,
      name: 'The garden gnome',
      fx: [x('special.rate', 1.1)],
      does: 'Odd flies come 10% more often, for good.',
      say: 'You have licked the gnome. He has seen worse.',
      fly: "It is on the gnome's hat.",
      plaque: "A frog's tongue is about ten times softer than a person's."
    },
    {
      id: 'cattail',
      m: 2.5,
      name: 'The tallest bulrush',
      fx: [x('hand', 1.15)],
      does: 'Your own catches are worth 15% more, for good.',
      say: 'Taller than anyone who has ever trodden on you.',
      fly: 'It is on the very top of the bulrush, going round and round.',
      plaque: 'In the war they stuffed life jackets with bulrush fluff. A bulrush never mentions it.'
    },
    {
      id: 'giraffe',
      m: 5.5,
      name: 'A giraffe',
      fx: [x('pond', 1.2)],
      does: 'All your toads catch 20% more, for good.',
      say: 'You and the giraffe look at each other. The giraffe looks away first.',
      fly: 'It is on a giraffe. You do not know where it found a giraffe.',
      plaque: "A giraffe's tongue is about half a metre long, and it has been quite proud of that."
    },
    {
      id: 'oak',
      m: 25,
      name: 'The old oak',
      fx: [x('pond', 1.25)],
      does: 'All your toads catch 25% more, for good.',
      say: 'There is a squirrel up here. It is having a difficult morning.',
      fly: 'It is at the top of the old oak, being looked at by a squirrel.',
      plaque:
        'In Yasothon, Thailand, there is a museum shaped like a toad, five storeys high, built for the Toad King who went to war with the sky and won.'
    },
    {
      id: 'redwood',
      m: 116,
      name: 'The tallest tree in the world',
      fx: [x('buff.time', 1.25)],
      does: 'What odd flies do lasts 25% longer, for good.',
      say: 'You have licked the tallest living thing. Its name is Hyperion. It did not notice.',
      fly: 'It is on the tallest tree in the world. It went by the scenic route.',
      plaque: 'The people who know where Hyperion stands have been asked not to say. You did not ask. You licked.'
    },
    {
      id: 'eiffel',
      m: 330,
      name: 'The Eiffel Tower',
      fx: [x('hand', 1.15)],
      does: 'Your own catches are worth 15% more, for good.',
      say: 'Nobody in the restaurant looks up. They have heard about Paris.',
      fly: 'It is on the Eiffel Tower. It has sent a postcard.',
      plaque: 'Aristophanes put a chorus of frogs on stage in 405 BC. They sang brekekekex koax koax. It won first prize.'
    },
    {
      id: 'cloud',
      m: 1000,
      name: 'A cloud',
      fx: [x('rain.rate', 1.25)],
      does: 'It rains 25% more often, for good.',
      say: 'Clouds are damp. You approve.',
      fly: 'It is sitting on a cloud. You did not think that would work.',
      plaque:
        'People have reported frogs falling from the sky since ancient times. The Library of Congress says a tornado could do it. Nobody has asked the frogs.'
    },
    {
      id: 'andes',
      m: 5400,
      name: 'The highest toad on Earth',
      fx: [x('pond', 1.35)],
      does: 'All your toads catch 35% more, for good.',
      say: 'Somebody already lives here. She nods. You nod.',
      fly: 'It is by a very cold pond in Peru, bothering a toad.',
      plaque: 'The highest-living amphibians on Earth are in ponds beside melting glaciers in Peru, at 5,400 metres. One of the three is a toad.'
    },
    {
      id: 'plane',
      m: 10700,
      name: 'An airliner',
      fx: [x('special.stay', 1.25)],
      does: 'Odd flies stay 25% longer, for good.',
      say: 'The passenger in 14A has seen you. The passenger in 14A is not going to say anything.',
      fly: 'It is on the window of an airliner. On the inside. It has an aisle seat.',
      plaque: 'The highest insect ever caught by an aeroplane was a termite, at 5,790 metres. It was not a stowaway. It was just up there.'
    },
    {
      id: 'jump',
      m: 41400,
      name: 'The highest anyone has ever jumped from',
      fx: [x('all', 1.25)],
      does: 'All flies +25%, for good.',
      say: 'A man let go here on purpose, in 2014. You find that you respect it.',
      fly: 'It is where the sky goes black, looking down.',
      plaque: 'Alan Eustace jumped from 41.4 kilometres in October 2014. He had a parachute. Most frogs do not.'
    },
    {
      id: 'space80',
      m: 80000,
      name: 'Space, says NASA',
      fx: [x('all', 1.2)],
      does: 'All flies +20%, for good.',
      say: 'NASA says this is space.',
      fly: 'It is in space, according to some people.',
      plaque:
        'In 2013 NASA launched a probe to the Moon, and a camera caught a frog thrown into the air by the blast. "The condition of the frog, however, is uncertain."'
    },
    {
      id: 'space',
      m: 1e5,
      name: 'Space, says everybody else',
      fx: [x('all', 1.3)],
      does: 'All flies +30%, for good.',
      say: 'Everybody else says this is. It looks about the same.',
      fly: 'It has moved up twenty kilometres, to avoid an argument.',
      plaque: 'The first animals ever to go to space and come back were flies. February 1947, on a captured rocket. They were fine.'
    },
    {
      id: 'station',
      m: 4e5,
      name: 'The space station',
      fx: [x('special.power', 1.2)],
      does: 'Odd flies pay 20% more, for good.',
      say: 'An astronaut has logged this as weather.',
      fly: 'It is on the solar panel of the space station. It is warm there.',
      plaque: 'In 1990 six tree frogs spent eight days on the Mir space station. Floating, they stretched out their arms and legs like parachutists.'
    },
    {
      id: 'moonwide',
      m: 3474800,
      name: 'As long as the Moon is wide',
      fx: [x('all', 1.35)],
      does: 'All flies +35%, for good.',
      say: 'You were only measuring. The Moon has noticed.',
      fly: 'It is just hanging there, in the dark, waiting for you to catch up.',
      plaque:
        'In 1970 two bullfrogs went into orbit in a satellite built just for them. It was called the Orbiting Frog Otolith. They did not come home.'
    },
    {
      id: 'earth',
      m: 12742000,
      name: 'As long as the Earth is wide',
      fx: [x('pond', 1.5)],
      does: 'All your toads catch 50% more, for good.',
      say: 'You have to be careful where you yawn.',
      fly: 'It had a rest on a mirror ball that somebody put in orbit. It looked at itself for a while, and went on.',
      plaque:
        'On the way up you passed a satellite that is just a ball covered in mirrors. It carries a plaque by Carl Sagan and should stay up for eight million years.'
    },
    {
      id: 'geo',
      m: 35786000,
      name: 'The television satellites',
      fx: [x('all', 1.5)],
      does: 'All flies +50%, for good.',
      say: 'Half a continent has lost the football.',
      fly: 'It is walking across a television satellite. In four countries there is a fly on the news.',
      plaque: 'Frogs have laid eggs in space. The space shuttle, 1992. They hatched, and the tadpoles were very nearly normal.'
    },
    {
      id: 'round',
      m: 40075000,
      name: 'Once round the world',
      fx: [x('croak.power', 1.25)],
      does: 'The Big Croak catches 25% more, for good.',
      say: 'You have licked the back of your own head. It was the long way round.',
      fly: 'It went round the world once, to see if you would follow.',
      plaque: "At the speed of a real toad's tongue, one lick of the Moon would take nearly seven years, there and back."
    },
    {
      id: 'half',
      m: 192200000,
      name: 'Halfway',
      fx: [x('all', 1.5)],
      does: 'All flies +50%, for good.',
      say: 'There is nothing here. You may keep it.',
      fly: 'It is halfway. It has stopped to rest its bad wing.',
      plaque: 'Flies went round the Moon before people did. September 1968, on a Soviet spacecraft, with two tortoises.'
    },
    {
      id: 'moon',
      m: 384400000,
      name: 'The Moon',
      fx: [],
      does: '',
      say: '',
      fly: 'It is on the Moon. There is nowhere else to go.',
      plaque:
        "In January 2019 a spacecraft landed on the far side of the Moon with a small tin of living things. Cotton seeds. Potato seeds. Fly eggs. It was called Chang'e, after the goddess who flew to the Moon and became a toad."
    }
  ];
  // Between the Moon and the last of the planets: two on every leg. They are like X.MARKS, and what they do is for good. Nobody hears of them before the first Moon.
  // m: how far away it has been, at some time or other. plaque: true, all of it.
  X.FAR = [
    {
      id: 'webb',
      m: 1.5e9,
      name: 'The big telescope',
      fx: [x('special.rate', 1.15)],
      does: 'Odd flies come 15% more often, for good.',
      say: 'It was looking for the beginning of time. It has found your tongue.',
      plaque: 'The Webb telescope sees warmth. It could make out a bumblebee as far away as the Moon. Nobody has tried it on a toad.'
    },
    {
      id: 'eros',
      m: 2.67e10,
      name: 'A rock called Eros',
      fx: [x('pond', 1.3)],
      does: 'All your toads catch 30% more, for good.',
      say: 'It is shaped like a potato. It is called after the god of love.',
      plaque: 'The first spacecraft ever to go round an asteroid got to Eros on Valentine’s Day 2000. A year later it landed on it, which it had not been built to do.'
    },
    {
      id: 'redcar',
      m: 6.2e10,
      name: 'Somebody’s car',
      fx: [x('hand', 1.5)],
      does: 'Your own catches are worth 50% more, for good.',
      say: 'You have licked the windscreen. He has not put the wipers on.',
      plaque: 'In February 2018 a new rocket needed something heavy to carry, and took a red sports car. There is a dummy in a spacesuit at the wheel. It goes round the Sun about every year and a half.'
    },
    {
      id: 'otter',
      m: 8e10,
      name: 'A heap of gravel',
      fx: [x('all', 1.25)],
      does: 'All flies +25%, for good.',
      say: 'It looks like an otter. It tastes like a drive.',
      plaque: 'The asteroid Itokawa is half a kilometre long, a loose heap of rubble, and shaped like a sea otter. In 2010 a Japanese spacecraft brought some of it home: about 1,500 grains.'
    },
    {
      id: 'parasol',
      m: 1.43e11,
      name: 'A machine with a parasol',
      fx: [x('croak.power', 1.4)],
      does: 'The Big Croak catches 40% more, for good.',
      say: 'It is the fastest thing there is. You had to lick ahead of it.',
      plaque: 'The Parker probe has been closer to the Sun than anything else we have made, at 690,000 kilometres an hour. Behind its shield it is about as warm as a nice day.'
    },
    {
      id: 'vesta',
      m: 1.71e11,
      name: 'Vesta',
      fx: [x('giga.power', 1.3)],
      does: 'Giga frogs catch 30% more, for good.',
      say: 'You have licked a mountain. It took a while to get to the top.',
      plaque: 'Vesta is the brightest asteroid, and on a very dark night you can see it without a telescope. The mountain at its south pole is more than twice as high as Everest.'
    },
    {
      id: 'ceres',
      m: 2.6e11,
      name: 'Ceres',
      fx: [x('spawn', 1.25)],
      does: 'You lay 25% more spawn, for good.',
      say: 'It used to be a planet. It does not like to talk about it.',
      plaque: 'Ceres was found on the first of January 1801 and was a planet for about fifty years. Then they kept finding more of them. It is salty.'
    },
    {
      id: 'teapot',
      m: 3.5e11,
      name: 'A teapot',
      fx: [x('all', 1.3)],
      does: 'All flies +30%, for good.',
      say: 'So there is one. It is still warm.',
      plaque: 'In 1952 Bertrand Russell wrote that nobody could prove there was no china teapot going round the Sun between the Earth and Mars. He did not think that there was one.'
    },
    {
      id: 'hour',
      m: 1.0793e12,
      name: 'An hour away, by light',
      fx: [x('power.speed', 1.25)],
      does: 'Abilities are ready 25% sooner, for good.',
      say: 'The radio out here is an hour behind. You know who wins.',
      plaque: 'That light takes its time was found out in 1676, by somebody who kept looking at a moon of Jupiter. It was late.'
    },
    {
      id: 'chiron',
      m: 1.35e12,
      name: 'Chiron',
      fx: [x('special.power', 1.4)],
      does: 'Odd flies pay 40% more, for good.',
      say: 'It is not sure what it is. You said that you know the feeling.',
      plaque: 'Chiron was found in 1977 and put down as an asteroid. Then it grew a tail. It is officially both an asteroid and a comet, with a number for each.'
    },
    {
      id: 'ringlet',
      m: 2.1e12,
      name: 'A rock with rings',
      fx: [x('pond', 1.5)],
      does: 'All your toads catch 50% more, for good.',
      say: 'It saw them on Saturn. It thought, why not.',
      plaque: 'Chariklo is only 250 kilometres across, and it has two rings. Until 2013 everybody was sure that rings were something for planets.'
    },
    {
      id: 'snowball',
      m: 2.5e12,
      name: 'The largest snowball there is',
      fx: [x('all', 1.35)],
      does: 'All flies +35%, for good.',
      say: 'Your tongue is stuck to it. Give it a minute.',
      plaque: 'The largest comet anybody has found is more than 100 kilometres across. It has been on its way in for over a million years and will come no nearer than Saturn, in 2031.'
    },
    {
      id: 'bench',
      m: 3.6e12,
      name: 'A bench',
      fx: [x('hand', 2)],
      does: 'Your own catches count double, for good.',
      say: 'It has a view of nothing in particular. The paint is wet.',
      plaque: 'From here the Sun is nearly six hundred times fainter than at home. That is about as much light as you would want to read by.'
    },
    {
      id: 'halley',
      m: 4.2e12,
      name: 'Halley’s Comet',
      fx: [x('all', 1.5)],
      does: 'All flies +50%, for good.',
      say: 'You are thirty years early. It does not mind the company.',
      plaque: 'The last picture of Halley’s Comet was taken in 2003, more than four thousand million kilometres out. It has turned round since then. It will be here in 2061.'
    }
  ];
  // After the Moon. No perks, only distance. The planets and the Sun are not here: those are eaten (X.MEALS).
  X.BEYOND = [
    { id: 'pluto', m: 5.9e12, name: 'Pluto', say: 'It says it is a planet. You have no strong feelings.' },
    { id: 'ly', m: 9.4607e15, name: 'A light-year', say: 'Light took a year to get here. You took a stretch.' },
    { id: 'proxima', m: 4.02e16, name: 'The next star', say: 'It is a red dwarf. It tastes of pennies.' },
    { id: 'galaxy', m: 9.4607e20, name: 'As long as the galaxy is wide', say: 'There were a hundred billion stars in it. There are fewer now.' },
    { id: 'andromeda', m: 2.4e22, name: 'Andromeda', say: 'It was coming here anyway.' },
    { id: 'edge', m: 4.4e26, name: 'The edge of everything we can see', say: 'There is a fly on it.' }
  ];

  /* ---------- odd flies: real names, taken literally. Two words, a true fly. One word, an impostor. That is a real rule. ---------- */
  X.SPECIALS = [
    {
      id: 'gold',
      name: 'Golden fly',
      weight: 10,
      secs: 40,
      catches: 15,
      text: 'A good helping of everything, at once.',
      joke: 'The Egyptians wore them as jewellery. Not this one.'
    },
    {
      id: 'fruit',
      name: 'Fruit fly',
      weight: 8,
      catches: 40,
      need: ['total', 1],
      text: 'Forty catches in one.',
      joke: 'It came with the strawberry. You do not remember a strawberry.'
    },
    {
      id: 'horse',
      tag: 'toads ×2',
      name: 'Horse fly',
      weight: 8,
      buff: 'horse',
      time: 25,
      need: ['total', 3],
      text: 'Your toads catch twice as fast for 25 seconds.',
      joke: 'One horsepower.'
    },
    {
      id: 'house',
      tag: 'a free toad',
      name: 'House fly',
      weight: 5,
      does: 'toad',
      need: ['total', 6],
      text: 'Somebody was living in it. Your best kind of toad gets one more, free.',
      joke: 'Two up, two down, six legs.'
    },
    {
      id: 'butter',
      tag: 'a quarter off',
      name: 'Butterfly',
      weight: 5,
      buff: 'butter',
      time: 25,
      need: ['made', 5000],
      text: 'Everything costs a quarter less for 25 seconds. It is all a bit slippery.',
      joke: 'An impostor. Salted.'
    },
    {
      id: 'fire',
      tag: 'your tongue ×7',
      name: 'Firefly',
      weight: 7,
      buff: 'fire',
      time: 14,
      need: ['made', 20 * K],
      text: 'Your own catches are worth seven times as much for 14 seconds.',
      joke: 'An impostor. It is a beetle. It has left its light on.'
    },
    {
      id: 'dragon',
      name: 'Dragonfly',
      weight: 6,
      does: 'hoard',
      stay: 3.4,
      need: ['made', 100 * K],
      text: 'Fills up with flies while it hovers, and pays three times what is in it. Wait as long as you dare.',
      joke: 'An impostor. It catches 95 per cent of what it chases. Do not tell the others.'
    },
    {
      id: 'robber',
      name: 'Robber fly',
      weight: 5,
      secs: 55,
      stay: 0.7,
      need: ['made', 400 * K],
      text: 'A large bag of flies. In a hurry.',
      joke: 'Some of them dress as bees. This one did not think it through.'
    },
    {
      id: 'dance',
      tag: 'toads ×1.5',
      name: 'Dance fly',
      weight: 5,
      buff: 'dance',
      time: 20,
      need: ['toad', 'peeper', 10],
      text: 'Streaks never run out and all toads catch 50% more, for 20 seconds.',
      joke: 'The males bring a present wrapped in silk. Sometimes there is nothing in it.'
    },
    {
      id: 'may',
      name: 'Mayfly',
      weight: 5,
      does: 'maybe',
      secs: 150,
      stay: 0.42,
      need: ['made', 2 * M],
      text: 'Gone almost at once. It may be worth a fortune. It may not.',
      joke: 'An impostor. Some of them get less than five minutes. It is not wasting them on you.'
    },
    {
      id: 'soldier',
      name: 'Soldier fly',
      weight: 5,
      hp: 3,
      secs: 75,
      need: ['made', 8 * M],
      text: 'Takes three licks. Worth it.',
      joke: 'He will tell you about the war. It was with a window.'
    },
    {
      id: 'bot',
      tag: '8 a second',
      name: 'Bot fly',
      weight: 5,
      buff: 'bot',
      time: 20,
      need: ['up', 'reflex2'],
      text: 'Catches eight flies a second for you, for 20 seconds.',
      joke: 'Do not look up the real one.'
    },
    {
      id: 'time',
      name: 'Time fly',
      weight: 4,
      does: 'warp',
      secs: 150,
      need: ['metas', 1],
      text: 'Brings the flies the pond would have caught later. It still catches them later.',
      joke: 'Not a real insect. The field guide is standing firm.'
    },
    {
      id: 'crane',
      tag: 'a free stretch',
      name: 'Crane fly',
      weight: 3,
      does: 'lift',
      need: ['metas', 1],
      text: 'Lifts your tongue by one whole stretch, free.',
      joke: 'It will need to see a permit.'
    },
    {
      id: 'stone',
      name: 'Stonefly',
      weight: 3,
      hp: 8,
      secs: 210,
      stay: 1.7,
      need: ['metas', 2],
      text: 'Takes eight licks. There are a great many flies inside.',
      joke: 'An impostor. It is not happy about flying either.'
    },
    {
      id: 'lord',
      name: 'Lord of the flies',
      weight: 1.5,
      hp: 20,
      secs: 600,
      stay: 2,
      need: ['metas', 3],
      text: 'Takes twenty licks. Nobody brings more flies than he does.',
      joke: 'In the old books he is called Beelzebub. He prefers Keith.'
    }
  ];
  X.BUFFS = [
    { id: 'horse', name: 'Horsepower: toads ×2', fly: 'horse', fx: [x('pond', 2)] },
    { id: 'butter', name: 'Slippery: prices −25%', fly: 'butter', fx: [x('cost', 0.75)] },
    { id: 'fire', name: 'Hot tongue: ×7', fly: 'fire', fx: [x('hand', 7)] },
    { id: 'dance', name: 'Dancing: toads ×1.5', fly: 'dance', fx: [x('pond', 1.5)] },
    { id: 'bot', name: 'Robot help: 8 a second', fly: 'bot', fx: [p('reflex', 8)] },
    { id: 'awake', name: 'Spadefoots awake', fly: 'fly', fx: [] }
  ];

  /* ---------- two odd flies that belong together ---------- */
  // Eat one within twelve seconds of the other, and they make a third thing. That pays something on top of what each of them pays:
  // secs of everything, or so many seconds longer of what they do already (of), or a free stretch (lift).
  // Every kind of odd fly is in one of these at least, so whatever Susan is keeping, there is somebody for it.
  X.TOGETHER = 12;
  X.PAIRS = [
    { id: 'onfire', a: 'house', b: 'fire', name: 'Like a house on fire', secs: 25, joke: 'They hit it off at once.' },
    { id: 'toast', a: 'butter', b: 'fire', name: 'Toast', longer: 12, of: ['butter'], joke: 'Butter side down.' },
    { id: 'dragon', a: 'dragon', b: 'fire', name: 'An actual dragon', longer: 8, of: ['fire'], joke: 'It did try to tell you.' },
    { id: 'heist', a: 'robber', b: 'gold', name: 'A heist', secs: 45, joke: 'Nobody move, he said. Nobody had been going to.' },
    { id: 'fingers', a: 'butter', b: 'robber', name: 'Butterfingers', secs: 35, joke: 'He has dropped the bag.' },
    { id: 'dressage', a: 'horse', b: 'dance', name: 'Dressage', longer: 12, of: ['horse', 'dance'], joke: 'Nobody has told the horse why.' },
    { id: 'robot', a: 'bot', b: 'dance', name: 'The robot', longer: 12, of: ['bot', 'dance'], joke: 'It is the only one it knows.' },
    { id: 'cavalry', a: 'horse', b: 'soldier', name: 'The cavalry', longer: 15, of: ['horse'], joke: 'Late, and over the wrong hill.' },
    { id: 'george', a: 'soldier', b: 'dragon', name: 'St George', secs: 40, joke: 'The dragon had only come about the pond.' },
    { id: 'contains', a: 'may', b: 'fruit', name: 'May contain fruit', secs: 40, joke: 'And traces of fly.' },
    { id: 'arrow', a: 'time', b: 'fruit', name: 'Time flies like an arrow', secs: 40, joke: 'Fruit flies like a banana.' },
    { id: 'extension', a: 'house', b: 'crane', name: 'An extension', lift: 1, joke: 'They had said six weeks.' },
    { id: 'henge', a: 'stone', b: 'crane', name: 'Stonehenge', secs: 75, joke: 'So that is how they did it.' },
    { id: 'philosopher', a: 'gold', b: 'stone', name: "The philosopher's stone", secs: 60, joke: 'In America they call it something else.' },
    { id: 'lords', a: 'house', b: 'lord', name: 'The House of Lords', secs: 120, joke: 'Nobody woke up.' },
    { id: 'lordofdance', a: 'lord', b: 'dance', name: 'Lord of the Dance', secs: 120, joke: 'He did not move his arms.' }
  ];

  /* ---------- the Gene Pool ---------- */
  // at: where the egg sits, from: which eggs it touches (any one of them opens it), love: how much the test bot wants it
  X.GENES = [
    {
      id: 'memory',
      name: 'You remember this',
      cost: 1,
      at: [0, 0],
      fx: [p('start.common', 4), p('start.flies', 60)],
      does: 'Begin each life with 4 more common toads and some flies.',
      joke: 'You have been a tadpole before. It gets easier.',
      love: 9
    },
    {
      id: 'bones',
      name: 'Good bones',
      cost: 3,
      max: 6,
      grow: 3.2,
      at: [-1, 1],
      from: ['memory'],
      fx: [x('pond', 1.5)],
      does: 'All your toads catch 50% more.',
      joke: 'Knees especially.',
      love: 3
    },
    {
      id: 'lunch',
      name: 'A long memory for lunch',
      cost: 3,
      max: 6,
      grow: 3.2,
      at: [1, 1],
      from: ['memory'],
      fx: [x('hand', 1.2)],
      does: 'Your own catches are worth 20% more.',
      joke: 'You could draw every fly.',
      love: 2
    },
    {
      id: 'toadbuy',
      name: 'Instinct: company',
      cost: 9,
      at: [0, 1],
      from: ['memory'],
      fx: [p('auto.toads', 1)],
      does: 'Buys toads for you whenever one costs less than a fifth of your flies. You can switch it off at the top of the shop.',
      joke: 'You did not invite them. You did not not invite them.',
      love: 5
    },
    {
      id: 'bodies',
      name: 'Somebody else',
      cost: 7,
      at: [0, -1],
      from: ['memory'],
      fx: [p('bodies', 1)],
      does: 'Choose what to be when you hatch.',
      joke: 'You have always felt a bit peeper.',
      love: 6
    },
    {
      id: 'lily',
      name: 'Hand-me-down lily pads',
      cost: 12,
      max: 3,
      grow: 4,
      at: [-2, 1],
      from: ['bones'],
      fx: [p('start.common', 8)],
      does: 'Begin with 8 more common toads.',
      joke: 'Gently used. One is mostly hole.',
      love: 2
    },
    {
      id: 'coldstone',
      name: 'Cold stone',
      cost: 9,
      max: 4,
      grow: 2.5,
      at: [-2, 2],
      from: ['bones'],
      fx: [p('off.hours', 12)],
      does: 'The pond keeps going 12 hours longer while you are away.',
      joke: 'A toad slept under one for thirty-one days and nights. The witches were counting.',
      love: 1.4
    },
    {
      id: 'kaeru',
      name: 'Kaeru',
      cost: 18,
      max: 4,
      grow: 3,
      at: [-3, 2],
      from: ['coldstone', 'lily'],
      fx: [p('off.rate', 0.25)],
      does: 'The pond catches 25% more than usual while you are away.',
      joke: 'In Japanese, frog and to return are the same word. You did. So did the flies.',
      love: 1.2
    },
    {
      id: 'born',
      name: 'Big family',
      cost: 44,
      max: 3,
      grow: 5,
      at: [-3, 1],
      from: ['lily'],
      fx: [x('birth.rate', 2.5), x('cane.cap', 1.5)],
      does: 'Surinam toads give 2.5× as many common toads. 50% more cane toads fit in the pond.',
      joke: 'She is fine. She says she is fine.',
      love: 1.2
    },
    {
      id: 'rock',
      name: 'Family discount',
      cost: 29,
      max: 4,
      grow: 4,
      at: [-1, 2],
      from: ['bones'],
      fx: [x('cost.toad', 0.5)],
      does: 'Toads are half price.',
      joke: 'They all say they know somebody.',
      love: 2
    },
    {
      id: 'wrist',
      name: 'Born with the wrist',
      cost: 6,
      at: [2, 1],
      from: ['lunch'],
      fx: [p('sweep', 1), x('sweep.speed', 1.4), p('radius', 12), p('swarm', 4)],
      does: 'You sweep faster and reach wider, from the start. More flies come.',
      joke: 'Your mother swept.',
      love: 3
    },
    {
      id: 'fork',
      name: 'Slightly forked',
      cost: 21,
      max: 4,
      grow: 4.5,
      at: [2, 2],
      from: ['wrist', 'rhythm'],
      fx: [p('bounce', 1), x('bounce.share', 1.5)],
      does: 'Your tongue bounces on to one more fly, and each bounce is worth 50% more.',
      joke: 'There was a snake in the family. We do not discuss it.',
      love: 2
    },
    {
      id: 'rhythm',
      name: 'Rhythm',
      cost: 12,
      max: 4,
      grow: 3,
      at: [1, 2],
      from: ['lunch'],
      fx: [p('streak.cap', 15), p('streak.time', 0.3)],
      does: 'Streaks build 15 catches longer and forgive you a little more.',
      joke: 'Lick on the two and the four.',
      love: 1.5
    },
    {
      id: 'table',
      name: 'Good table manners',
      cost: 59,
      max: 5,
      grow: 4,
      at: [3, 2],
      from: ['fork'],
      fx: [p('share', 0.008)],
      does: 'Your catches start with 0.8% more of what the toads make in a second.',
      joke: 'Elbows off the lily.',
      love: 2
    },
    {
      id: 'elastic',
      name: 'Elastic',
      cost: 22,
      max: 5,
      grow: 6,
      at: [0, 2],
      from: ['toadbuy', 'rock', 'rhythm'],
      fx: [p('stretch.len', 0.008)],
      does: 'Every stretch is a little longer.',
      joke: 'Hold still.',
      love: 3
    },
    {
      id: 'stretchbuy',
      name: 'Instinct: longing',
      cost: 59,
      at: [0, 4],
      from: ['upbuy'],
      fx: [p('auto.stretch', 1)],
      does: 'Stretches for you whenever it costs less than a third of your flies. You can switch it off at the top of the shop.',
      joke: 'It wakes you up sometimes. It is pointing at the sky.',
      love: 4
    },
    {
      id: 'upbuy',
      name: 'Instinct: self-improvement',
      cost: 21,
      at: [0, 3],
      from: ['elastic'],
      fx: [p('auto.up', 1)],
      does: 'Buys improvements for you whenever one costs less than half of your flies. You can switch it off at the top of the shop.',
      joke: 'You have been reading.',
      love: 4
    },
    {
      id: 'eggs',
      name: 'More eggs',
      cost: 37,
      max: 6,
      grow: 4,
      at: [-1, 3],
      from: ['elastic', 'rock'],
      fx: [x('spawn', 1.25)],
      does: 'Lay 25% more spawn.',
      joke: 'Nobody has counted. There is a man who would like to.',
      love: 3
    },
    {
      id: 'springy',
      name: 'Springy',
      cost: 74,
      max: 5,
      grow: 5,
      at: [1, 3],
      from: ['elastic', 'rhythm'],
      fx: [p('stretch.power', 0.006)],
      does: 'Every stretch makes all your flies worth a little more.',
      joke: 'Boing is not a word you use lightly.',
      love: 3
    },
    {
      id: 'hat1',
      name: 'A hat',
      cost: 9,
      at: [-1, -1],
      from: ['memory'],
      fx: [p('hat.slots', 1)],
      does: 'You may wear a hat. Here is a leaf.',
      joke: 'It changes how you stand.',
      love: 5,
      hat: 'leaf'
    },
    {
      id: 'ponds',
      name: 'Itchy feet',
      cost: 9,
      at: [1, -1],
      from: ['memory'],
      fx: [p('ponds', 1)],
      does: 'Choose where to hatch.',
      joke: 'There are other ponds. They are all slightly wrong.',
      love: 5
    },
    {
      id: 'hat2',
      name: 'A hat on a hat',
      cost: 220,
      at: [-2, -1],
      from: ['hat1'],
      fx: [p('hat.slots', 1)],
      does: 'You may wear a hat on your hat.',
      joke: 'People said it was too much. People were wrong.',
      love: 4
    },
    {
      id: 'hat3',
      name: 'A hat on a hat on a hat',
      cost: 5900,
      at: [-3, -1],
      from: ['hat2'],
      fx: [p('hat.slots', 1)],
      does: 'You may wear three hats at once.',
      joke: 'You have to look up to see how it is going.',
      love: 3
    },
    {
      id: 'hat4',
      name: 'This is getting silly',
      cost: 130000,
      at: [-3, -2],
      from: ['hat3'],
      fx: [p('hat.slots', 1)],
      does: 'You may wear four hats at once.',
      joke: 'Aircraft have been informed.',
      love: 3
    },
    {
      id: 'luck',
      name: 'Interesting smell',
      cost: 13,
      max: 4,
      grow: 3.2,
      at: [2, -1],
      from: ['ponds'],
      fx: [x('special.rate', 1.12)],
      does: 'Odd flies come by 12% more often.',
      joke: 'It is you. You are the smell.',
      love: 1.6
    },
    {
      id: 'linger',
      name: 'Pleasant company',
      cost: 18,
      max: 3,
      grow: 4,
      at: [3, -1],
      from: ['luck'],
      fx: [x('special.stay', 1.25), x('buff.time', 1.2)],
      does: 'Odd flies stay longer, and so do their effects.',
      joke: 'They came for the smell. They stayed for the smell.',
      love: 1.3
    },
    {
      id: 'sweet',
      name: 'Sweet tooth',
      cost: 88,
      max: 4,
      grow: 4,
      at: [3, -2],
      from: ['luck', 'linger'],
      fx: [x('special.power', 1.15)],
      does: 'Odd flies pay 15% more.',
      joke: 'Toads have no teeth. It is a hunger of the soul.',
      love: 1.5
    },
    {
      id: 'night',
      name: 'Night person',
      cost: 26,
      max: 3,
      grow: 4,
      at: [0, -2],
      from: ['bodies'],
      fx: [x('night.power', 1.4), x('night.len', 1.1)],
      does: 'Nights are 10% longer, and the extra your toads catch at night grows by 40%.',
      joke: 'You are not a person either.',
      love: 1.5
    },
    {
      id: 'uncle',
      name: "Heaven's uncle",
      cost: 32,
      max: 3,
      grow: 4,
      at: [1, -2],
      from: ['bodies', 'ponds'],
      fx: [x('rain.rate', 1.2), x('rain.power', 1.25)],
      does: 'It rains 20% more often, and the extra your toads catch in the rain grows by 25%.',
      joke: 'In Vietnam the toad is the uncle of Heaven. He went up there once and complained.',
      love: 1.5
    },
    {
      id: 'croakbuy',
      name: 'Instinct: opinions',
      cost: 51,
      at: [-1, -2],
      from: ['bodies', 'hat1'],
      fx: [p('auto.croak', 1), p('croak', 1)],
      does: 'The Big Croak happens by itself whenever it is ready, from the start.',
      joke: 'You have a lot to say and most of it is one word.',
      love: 3
    },
    {
      id: 'loud',
      name: 'Brekekekex',
      cost: 66,
      max: 4,
      grow: 3.5,
      at: [-2, -2],
      from: ['croakbuy'],
      fx: [x('croak.power', 1.15), x('croak.speed', 1.05)],
      does: 'The Big Croak catches 15% more, and is ready 5% more often.',
      joke: 'Koax koax.',
      love: 1.6
    },
    {
      id: 'head',
      name: 'Head start',
      cost: 130,
      max: 4,
      grow: 6,
      at: [1, 4],
      from: ['springy', 'stretchbuy'],
      fx: [p('start.stretch', 4), x('start.flies', 40)],
      does: 'Begin with 4 free stretches and more flies.',
      joke: 'You come out of the egg licking.',
      love: 3
    },
    {
      id: 'ancestors',
      name: 'Ancestors',
      cost: 220,
      max: 5,
      grow: 6,
      at: [-1, 4],
      from: ['eggs', 'upbuy'],
      fx: [p('spawn.each', 0.006)],
      does: 'Every spawn you have ever laid is worth more.',
      joke: 'Two hundred million years of sitting very still.',
      love: 4
    },
    {
      id: 'gills',
      name: 'Keep the gills',
      cost: 88,
      max: 3,
      grow: 8,
      at: [2, 3],
      from: ['springy', 'fork'],
      fx: [x('axolotl.power', 1.5)],
      does: 'Your axolotls help 50% more. No axolotls, no help.',
      joke: 'She says you can borrow them.',
      love: 2
    },
    {
      id: 'jewel',
      name: 'A jewel in the head',
      cost: 440,
      max: 4,
      grow: 7,
      at: [2, 4],
      from: ['head', 'gills'],
      fx: [x('all', 1.7)],
      does: 'All flies 70% better.',
      joke: "Shakespeare said you had one. It turns out to be a fish's tooth. You are keeping it.",
      love: 4
    },
    {
      id: 'moonlust',
      name: 'You keep looking at it',
      cost: 2200,
      max: 4,
      grow: 8,
      at: [0, 5],
      from: ['ancestors', 'head', 'stretchbuy'],
      fx: [x('all', 2)],
      does: 'All flies doubled.',
      joke: 'It keeps looking at you.',
      love: 4
    },
    // for whoever has eaten the Moon, and is still hungry. after: nobody sees them before that
    {
      id: 'gilt',
      name: 'Gold leaf',
      cost: 5200,
      max: 6,
      grow: 6,
      at: [-1, 5],
      from: ['moonlust', 'ancestors'],
      after: 1,
      fx: [p('gold.each', 0.05)],
      does: 'Each of your golden toads makes all flies count 5% more on top.',
      joke: 'It is very thin. So are they.',
      love: 4
    },
    {
      id: 'palate',
      name: 'An open palate',
      cost: 7800,
      max: 6,
      grow: 7,
      at: [1, 5],
      from: ['moonlust', 'head'],
      after: 1,
      fx: [p('meal.all', 0.25)],
      does: 'All flies count 25% more for each large thing you have eaten out of the sky.',
      joke: 'You would not call yourself a fussy eater. Nobody would.',
      love: 5
    },
    {
      id: 'pull',
      name: 'Your own gravity',
      cost: 16000,
      max: 5,
      grow: 7,
      at: [0, 6],
      from: ['moonlust'],
      after: 1,
      fx: [x('moon.light', 0.1)],
      does: 'Whatever you are going to pull out of the sky next takes a tenth of the flies.',
      joke: 'Small things have started going round you. One of them is a duck.',
      love: 4
    },
    {
      id: 'comeround',
      name: 'Come here often',
      cost: 26000,
      max: 3,
      grow: 8,
      at: [-1, 6],
      from: ['pull', 'gilt'],
      after: 1,
      fx: [x('orbit.speed', 1.2)],
      does: 'Planets come round 20% faster.',
      joke: 'You have a face that things drift towards.',
      love: 4
    },
    {
      id: 'wayback',
      name: 'It knows the way',
      cost: 12000,
      max: 6,
      grow: 6,
      at: [1, 6],
      from: ['pull', 'palate'],
      after: 1,
      fx: [p('meal.stretch', 1)],
      does: 'Begin each life with 1 free stretch for each large thing you have eaten out of the sky.',
      joke: 'Your tongue has been to Neptune. It is not going to start again at the daisies.',
      love: 3
    },
    // boxes, and abilities
    {
      id: 'boxes',
      name: 'Lost property',
      cost: 8,
      max: 3,
      grow: 3.2,
      at: [1, 0],
      from: ['memory'],
      fx: [x('box.rate', 1.15), p('box.room', 1)],
      does: 'Boxes float by 15% more often, and there is room for one more of them to wait.',
      joke: 'Somebody upstream is very careless.',
      love: 1.6
    },
    {
      id: 'shake',
      name: 'A good shake',
      cost: 16,
      max: 4,
      grow: 3.2,
      at: [2, 0],
      from: ['boxes'],
      fx: [p('box.luck', Math.log2(1.2))],
      does: 'Boxes are as lucky as if you had poured in 20% more.',
      joke: 'You hold it to your ear first. You do not have that kind of ear.',
      love: 1.3
    },
    {
      id: 'naps',
      name: 'Short naps',
      cost: 34,
      max: 4,
      grow: 3.5,
      at: [3, 0],
      from: ['shake', 'linger'],
      fx: [x('power.speed', 1.1)],
      does: 'Abilities are ready 10% more often.',
      joke: 'Twenty minutes, and nobody needs to know.',
      love: 1.6
    },
    {
      id: 'timing',
      name: 'Instinct: timing',
      cost: 66,
      at: [3, 1],
      from: ['naps', 'wrist'],
      fx: [p('auto.power', 1)],
      does: 'Uses your abilities for you, at a good moment if there is one. They pay 40% less. You can switch it off next to them.',
      joke: 'You meant to do that.',
      love: 2
    },
    // eggs, and whoever is in charge
    {
      id: 'warm',
      name: 'A warm seat',
      cost: 7,
      max: 4,
      grow: 3,
      at: [-1, 0],
      from: ['memory'],
      fx: [x('egg.speed', 1.2)],
      does: 'The eggs of your rares are ready 20% faster.',
      joke: 'You come from a long line of people who sat on things.',
      love: 1.2
    },
    {
      id: 'nests',
      name: 'Another nest',
      cost: 38,
      max: 2,
      grow: 8,
      at: [-2, 0],
      from: ['warm'],
      fx: [p('nests', 1)],
      does: 'Your rares can have one more egg at a time.',
      joke: 'The same view. Slightly damper.',
      love: 1.3
    },
    {
      id: 'seats',
      name: 'Middle management',
      cost: 240,
      max: 2,
      grow: 14,
      at: [-3, 0],
      from: ['nests'],
      fx: [p('lead.slots', 1)],
      does: 'One more of your rares can be in charge at the same time.',
      joke: 'There is a committee now. It has met, to agree on when to meet.',
      love: 3
    },
    // armies, and what becomes of them
    {
      id: 'calls',
      name: 'Your pond needs you',
      cost: 42,
      max: 4,
      grow: 3.5,
      at: [-2, 3],
      from: ['coldstone', 'eggs'],
      fx: [x('call.speed', 1.2)],
      does: 'Recruits for whoever is in charge turn up 20% faster.',
      joke: 'The finger follows them round the room.',
      love: 1.5
    },
    {
      id: 'quorum',
      name: 'A quorum',
      cost: 96,
      max: 2,
      grow: 7,
      at: [-3, 3],
      from: ['calls', 'kaeru'],
      fx: [x('giga.need', 0.8)],
      does: 'It takes a fifth fewer of a kind to become one giga frog.',
      joke: 'The rest can send a note.',
      love: 1.7
    },
    {
      id: 'stays',
      name: 'An old friend',
      cost: 320,
      at: [-3, 4],
      from: ['quorum'],
      fx: [p('giga.keep', 1)],
      does: 'When you start again, one of your giga frogs comes with you, as a smaller one.',
      joke: 'It has shrunk. It says that it has not.',
      love: 2
    }
  ];

  /* ---------- bodies: what to be ---------- */
  X.BODIES = [
    { id: 'you', name: 'Yourself', rule: 'All flies +25%, for being comfortable.', fx: [x('all', 1.25)] },
    {
      id: 'peeper',
      name: 'Spring peeper',
      rule: 'Peepers catch 10× as much, and your streaks build 150 longer.',
      say: 'You are three centimetres long. They can hear you in the next village.',
      fx: [x('toad.peeper', 10), p('streak.cap', 150)]
    },
    {
      id: 'redeye',
      name: 'Red-eyed tree frog',
      rule: 'It is always night, and night helps your toads by 75% instead of 25%. Red-eyed tree frogs catch 4×.',
      say: 'You open your eyes. Somebody drops something.',
      fx: [x('always.night', 2), x('toad.redeye', 4), x('night.power', 3)]
    },
    {
      id: 'bullfrog',
      name: 'Bullfrog',
      rule: 'Your own catches are worth 3×. Feeding you makes everything cost 25% more.',
      say: 'Everything looks like food. You are right about most of it.',
      fx: [x('hand', 3), x('cost', 1.25)]
    },
    {
      id: 'dart',
      name: 'Dart frog',
      rule: 'Your reflex catches 6 more flies a second, and every odd fly counts double for the dart frogs.',
      say: 'Everybody has moved over, to give you room. Quite a lot of room.',
      fx: [p('reflex', 6), x('toxic.power', 2)]
    },
    {
      id: 'surinam',
      name: 'Surinam toad',
      rule: 'No tongue, so no catching. Tap a toad to cheer it on instead: 3× for ten seconds. Surinam toads give common toads three times as often.',
      say: 'You have no tongue. The flies have heard, and have come to look.',
      fx: [x('no.tongue', 0), p('cheer', 3), x('birth.rate', 3)]
    },
    {
      id: 'wood',
      name: 'Wood frog',
      rule: 'Every thaw pays double, and the pond catches 50% more while you are away.',
      say: 'You cannot feel your legs. You did not expect to.',
      fx: [x('thaw.power', 2), p('off.rate', 0.5)]
    },
    {
      id: 'cane',
      name: 'Cane toad',
      rule: 'Cane toads catch 8× as much, cost half as much, multiply twice as fast, and fill the pond three times as full.',
      say: 'There is only one of you. Give it a minute.',
      fx: [x('toad.cane', 8), x('cane.cap', 3), x('cane.rate', 2), x('cost.cane', 0.5)]
    },
    {
      id: 'spadefoot',
      name: 'Spadefoot',
      rule: 'It rains twice as often, and rain helps your toads by 125% instead of 50%.',
      say: 'You were asleep for the first part.',
      fx: [x('rain.rate', 2), x('rain.power', 2.5)]
    },
    {
      id: 'glass',
      name: 'Glass frog',
      rule: 'Odd flies cannot see you. Twice as many, staying twice as long.',
      say: 'You can see your own heart. It seems keen.',
      fx: [x('special.rate', 2), x('special.stay', 2)]
    },
    {
      id: 'flying',
      name: 'Flying frog',
      rule: 'Stretches cost a fifth as much. The one to be if you want to see further.',
      say: 'You were aiming for the other lily pad.',
      fx: [x('cost.stretch', 0.2)]
    },
    {
      id: 'purple',
      name: 'Purple frog',
      rule: 'Purple frogs also come up while you are here: ten times as much, once you have touched nothing for ten seconds.',
      say: 'You would rather nobody looked.',
      fx: [p('purple.shy', 1)]
    },
    {
      id: 'goliath',
      name: 'Goliath frog',
      rule: 'Toads cost a tenth as much. You carry them in yourself.',
      say: 'The lily pad has asked to be replaced.',
      fx: [x('cost.toad', 0.1)]
    },
    {
      id: 'clawed',
      name: 'Clawed frog',
      rule: 'Lay 50% more spawn. Some of it is copies. The tongue is borrowed.',
      say: 'You have hands. You wave. Everybody looks behind them.',
      fx: [x('spawn', 1.5)]
    }
  ];

  /* ---------- hats ---------- */
  X.HATS = [
    {
      id: 'leaf',
      name: 'A leaf',
      from: 'You had it on you.',
      does: 'Odd flies stay a third longer.',
      fx: [x('special.stay', 1.33)],
      joke: 'Practically invisible, apart from the toad.'
    },
    {
      id: 'party',
      name: 'Party hat',
      does: 'The Big Croak is ready 50% more often.',
      fx: [x('croak.speed', 1.5)],
      joke: 'Happy birthday, again.'
    },
    {
      id: 'cone',
      name: 'Traffic cone',
      does: 'Toads cost a quarter as much.',
      fx: [x('cost.toad', 0.25)],
      joke: 'Traffic now goes round you. This is respect.'
    },
    {
      id: 'golf',
      name: 'Golf ball',
      does: 'Odd flies come by 40% more often.',
      fx: [x('special.rate', 1.4)],
      joke: 'It landed there. You have decided it was on purpose.'
    },
    { id: 'toucan', name: 'A toucan', does: 'It rains twice as often.', fx: [x('rain.rate', 2)], joke: 'It is not a hat. It has been told.' },
    {
      id: 'cowboy',
      name: 'Ten-gallon hat',
      does: 'Your own catches are worth twice as much.',
      fx: [x('hand', 2)],
      joke: 'Holds nothing like ten gallons. You checked.'
    },
    {
      id: 'crown',
      name: 'A crown',
      does: 'Your catches start with 3% more of what the toads make in a second.',
      fx: [p('share', 0.03)],
      joke: 'It was on the bank one morning. You have not asked whose.'
    },
    {
      id: 'bobble',
      name: 'Bobble hat',
      does: 'Thaws pay 50% more, and the pond catches 25% more while you are away.',
      fx: [x('thaw.power', 1.5), p('off.rate', 0.25)],
      joke: 'Knitted by someone who had only been told about heads.'
    },
    {
      id: 'raincloud',
      name: 'A very small cloud',
      does: 'Stretches cost a fifth as much.',
      fx: [x('cost.stretch', 0.2)],
      joke: 'It followed you down.'
    },
    {
      id: 'mushroom',
      name: 'Fly agaric',
      from: 'Build a streak of 500',
      does: 'More flies about, and streaks climb faster.',
      fx: [p('swarm', 8), p('streak.step', 0.005)],
      joke: 'People used to put them in milk to kill flies. You are cutting out the milk.'
    },
    {
      id: 'snail',
      name: 'A snail',
      from: 'Leave the pond alone for ten minutes',
      does: 'All your toads catch 60% more. Your own catches are worth 60% less.',
      fx: [x('pond', 1.6), x('hand', 0.4)],
      joke: 'He is in no hurry. You are his bus.'
    },
    {
      id: 'boot',
      name: 'Wellington boot',
      from: 'Find what is on the wall five times',
      does: 'Lay 20% more spawn. You do not have to wear it.',
      fx: [x('spawn', 1.2)],
      joke: 'Left. The search continues.'
    },
    {
      id: 'toad',
      name: 'A smaller toad',
      from: 'Pet 100 toads',
      does: 'All flies +30%.',
      fx: [x('all', 1.3)],
      joke: 'He is wearing a hat too, but you would need to get closer.'
    },
    {
      id: 'pot',
      name: 'Flowerpot',
      from: 'Come back after six hours away',
      does: 'All flies +15%. No conditions.',
      fx: [x('all', 1.15)],
      joke: 'It is a flowerpot. It suits you.'
    },
    {
      id: 'propeller',
      name: 'Propeller beanie',
      from: 'Catch 250 flies yourself',
      free: 1, // it takes up no room: it sits on top of whatever else you are wearing
      does: 'The more flies you get, the faster it spins. It needs no room, and fits on top of any other hat.',
      fx: [],
      say: 'There is a propeller on your head now. The more flies you get, the faster it spins.',
      joke: 'You are quite sure that it does not fly.'
    },
    {
      id: 'top',
      name: 'Top hat',
      from: 'Catch one of every kind of odd fly',
      does: 'All flies +40%.',
      fx: [x('all', 1.4)],
      joke: 'Now you are a toad of means.'
    },
    {
      id: 'bowl',
      name: 'Goldfish bowl',
      from: 'Lick the Moon',
      does: 'All flies doubled.',
      fx: [x('all', 2)],
      joke: 'For the vacuum. The goldfish was very understanding.'
    },
    { id: 'fly', name: 'The fly', from: 'Lick the Moon, then do nothing', does: 'Nothing.', fx: [], joke: 'It is allowed.' }
  ];

  /* ---------- ponds ---------- */
  X.PONDS = [
    {
      id: 'garden',
      name: 'The garden pond',
      rule: 'Home. Nothing odd about it apart from the cow.',
      fx: [],
      stars: [
        { m: 25, does: 'All flies +10%', fx: [x('all', 1.1)] },
        { m: 1000, hat: 'party', does: 'The party hat' },
        { m: 4e5, does: 'All flies +40%', fx: [x('all', 1.4)] }
      ]
    },
    {
      id: 'drain',
      name: 'The storm drain',
      rule: 'It is always night, so your toads catch 25% more. Your own catches are worth only half as much.',
      fx: [x('always.night', 2), x('hand', 0.5)],
      say: 'You can see a circle of sky about this big.',
      stars: [
        { m: 25, hat: 'cone', does: 'The traffic cone' },
        { m: 5400, does: 'Night helps your toads 50% more', fx: [x('night.power', 1.5)] },
        { m: 4e5, does: 'All flies +40%', fx: [x('all', 1.4)] }
      ]
    },
    {
      id: 'golf',
      name: 'The seventh hole',
      rule: 'Odd flies come twice as often. Stretches cost four times as much.',
      fx: [x('special.rate', 2), x('cost.stretch', 4)],
      say: 'It is a very quiet pond. Then somebody shouts fore.',
      stars: [
        { m: 25, hat: 'golf', does: 'The golf ball' },
        { m: 5400, does: 'Odd flies pay 20% more', fx: [x('special.power', 1.2)] },
        { m: 4e5, does: 'All flies +40%', fx: [x('all', 1.4)] }
      ]
    },
    {
      id: 'forest',
      name: 'The rainforest',
      rule: 'It always rains, so your toads catch 50% more. Toads cost six times as much.',
      fx: [x('always.rain', 2), x('cost.toad', 6)],
      say: 'Everything here is somebody.',
      stars: [
        { m: 116, hat: 'toucan', does: 'The toucan' },
        { m: 10700, does: 'Rain helps your toads 50% more', fx: [x('rain.power', 1.5)] },
        { m: 3474800, does: 'All flies +50%', fx: [x('all', 1.5)] }
      ]
    },
    {
      id: 'desert',
      name: 'The desert',
      rule: 'It never rains. Your own catches are worth 5×, but your toads catch only a third as much.',
      fx: [x('never.rain', 2), x('hand', 5), x('pond', 0.33)],
      say: 'It is less a pond than a rumour of one.',
      stars: [
        { m: 116, hat: 'cowboy', does: 'The ten-gallon hat' },
        { m: 10700, does: 'Your own catches are worth 30% more', fx: [x('hand', 1.3)] },
        { m: 3474800, does: 'All flies +50%', fx: [x('all', 1.5)] }
      ]
    },
    {
      id: 'moat',
      name: 'The castle moat',
      rule: 'Streaks never run out and build 150 longer. Your toads catch only half as much.',
      fx: [p('streak.time', 9999), p('streak.cap', 150), x('pond', 0.5)],
      say: 'There is a princess. She is holding you slightly too tightly.',
      stars: [
        { m: 330, hat: 'crown', does: 'The crown' },
        { m: 41400, does: 'Streaks build 30 longer', fx: [p('streak.cap', 30)] },
        { m: 3474800, does: 'All flies +50%', fx: [x('all', 1.5)] }
      ]
    },
    {
      id: 'frozen',
      name: 'The frozen lake',
      rule: 'Everything freezes. Your toads catch 35% less and keep it in the ice, and it pays double at the thaw. Only wood frogs know how to get more out of it.',
      fx: [x('all.ice', 2), x('pond', 0.65)],
      say: 'It is so quiet you can hear somebody not having a heartbeat.',
      stars: [
        { m: 330, hat: 'bobble', does: 'The bobble hat' },
        { m: 41400, does: 'Wood frogs get 25% more out of every thaw', fx: [x('thaw.power', 1.25)] },
        { m: 3474800, does: 'All flies +50%', fx: [x('all', 1.5)] }
      ]
    },
    {
      id: 'tarn',
      name: 'The mountain',
      rule: 'You start ten stretches up. The air is thin: all flies are worth a fifth.',
      fx: [p('start.stretch', 10), x('all', 0.2)],
      say: 'You can see your old pond from here. It is very small. There is a cow.',
      stars: [
        { m: 1000, hat: 'raincloud', does: 'A very small cloud' },
        { m: 1e5, does: 'Stretches cost 25% less', fx: [x('cost.stretch', 0.75)] },
        { m: 12742000, does: 'All flies +75%', fx: [x('all', 1.75)] }
      ]
    }
  ];

  /* ---------- the Moon takes measures, once your tongue is longer than it is wide. They all help. ---------- */
  X.ACTS = [
    { id: 'cloud', time: 30, does: 'rain', fx: [], say: 'The Moon has gone behind a cloud. The cloud has started to rain.' },
    { id: 'rock', time: 12, does: 'rock', fx: [], say: 'The Moon has thrown a rock at you. It is our rock now.' },
    {
      id: 'off',
      time: 45,
      does: 'dark',
      fx: [x('pond', 1.5)],
      say: 'The Moon has switched itself off. It thinks you cannot see it. You can hear it thinking.'
    },
    {
      id: 'back',
      time: 30,
      does: 'croak',
      fx: [x('croak.speed', 3)],
      say: 'The Moon has turned its back. There is a label on this side. It says DO NOT LICK.'
    },
    {
      id: 'lamp',
      time: 60,
      does: '',
      fx: [x('all', 2), p('swarm', 16)],
      say: 'The Moon is a lamp now. It says it has always been a lamp. Flies love a lamp.'
    }
  ];
  /* ---------- what there is to eat up there ----------
     One after the other, the nearest first, then the Sun, and then what you are sitting on. What has been eaten is gone for this galaxy, in every life, and what it does
     (fx, does) stays for good. the: as it is called in the middle of a sentence. m: how far away it is just then; they all go round, and each of these is somewhere
     between its nearest and its furthest. gold: so many golden
     toads come with it. eyes: whose eyes it has (things/planets.js). come: what is said when it turns up. touch, eaten: when you touch it, and when it is gone.
     taps: what is said when you lick it before you can pull it, one after the other. act: what it tries once your tongue is long enough to be noticed: how, and what
     is said. The facts are true. */
  X.MEALS = [
    {
      id: 'moon',
      name: 'The Moon',
      the: 'the Moon',
      m: 384400000,
      gold: 10,
      fx: [x('all', 3)],
      tag: 'all flies ×3',
      does: 'All flies count three times as much. There are tides in you now.',
      touch: 'You are touching the Moon.'
    },
    {
      id: 'venus',
      name: 'Venus',
      the: 'Venus',
      m: 4.14e10,
      gold: 10,
      fx: [x('cost.toad', 0.1)],
      tag: 'toads cost a tenth',
      does: 'Toads cost a tenth as much. Everybody wants to sit next to somebody.',
      come: 'There is a gap where the Moon was. Venus has come to look at it. She thinks you did it for her.',
      touch: 'You are touching Venus. She says you might have rung first.',
      eaten: 'It is very warm in there now. Everybody in the pond is holding hands.',
      taps: [
        'Venus has seen you looking.',
        'She says she is free tomorrow. A day there lasts longer than a year, so there is no hurry.',
        'It is 464 degrees up there. She calls it cosy.',
        'She has drawn a cloud across. She does that for everybody.'
      ],
      act: { id: 'cloud', say: 'Venus has gone behind her clouds. She has left a gap to look through. It has started to rain.' }
    },
    {
      id: 'mars',
      name: 'Mars',
      the: 'Mars',
      m: 1.01e11,
      gold: 10,
      fx: [x('hand', 5)],
      tag: 'your own catches ×5',
      does: 'Your own catches are worth five times as much. You hit things harder now.',
      come: 'Mars wants to know what happened to Venus. It is asking quite loudly.',
      touch: 'You are touching Mars. It has asked you to step outside.',
      eaten: 'It argued all the way down.',
      taps: [
        'Mars is not angry. It is just red.',
        'It has two moons with it. It says they are bodyguards. They are about as big as a town.',
        'There are robots on it. They have been told not to get involved.',
        'It says to say that to its face. You have not said anything.'
      ],
      act: { id: 'rock', say: 'Mars has thrown a rock at you. It has nothing but rocks. It is our rock now.' }
    },
    {
      id: 'mercury',
      name: 'Mercury',
      the: 'Mercury',
      m: 2.07e11,
      gold: 10,
      fx: [x('croak.speed', 2), x('power.speed', 2)],
      tag: 'the Croak and abilities twice as often',
      does: 'The Big Croak and every ability are ready twice as often. You are in a bit of a hurry these days.',
      come: 'Mercury is here. It cannot stay long.',
      touch: 'You are touching Mercury. It keeps looking at the time.',
      eaten: 'That was quick. It would have wanted it that way.',
      taps: [
        'Mercury has already left. Mercury has already come back.',
        "A year there takes 88 days. It is always somebody's birthday.",
        'It says it will be with you in a moment. It has been a moment.',
        'It is the smallest of them. It would rather you did not go on about it.'
      ],
      act: { id: 'back', say: 'Mercury has turned round to see who is behind it. Nobody is behind it.' }
    },
    {
      id: 'jupiter',
      name: 'Jupiter',
      the: 'Jupiter',
      m: 7.5e11,
      gold: 10,
      fx: [x('giga.power', 3)],
      tag: 'giga frogs ×3',
      does: 'Giga frogs catch three times as much. It turns out that large is a state of mind.',
      come: 'Jupiter has arrived. It took a while, because there is a lot of it.',
      touch: 'You are touching Jupiter. There is nothing to hold on to. It is all weather.',
      eaten: 'You have to sit down for a moment. You were sitting down.',
      taps: [
        'Jupiter is heavier than all the other planets put together. It has mentioned it.',
        'That is not a spot. It is a storm, and it is wider than the Earth. Do not stare at it.',
        'It has more than ninety moons. It does not know all their names.',
        'It has asked whether you know who it is.'
      ],
      act: { id: 'cloud', say: 'Jupiter has sent you some weather. It has plenty.' }
    },
    {
      id: 'saturn',
      name: 'Saturn',
      the: 'Saturn',
      m: 1.6e12,
      gold: 10,
      fx: [x('spawn', 3)],
      tag: 'spawn ×3',
      does: 'You lay three times as much spawn. It used to be the god of sowing, and it still likes to help.',
      come: 'Saturn is here. Please mind the rings.',
      touch: 'You are touching Saturn. It has closed its eyes.',
      eaten: 'The rings went down sideways.',
      taps: [
        'Saturn would rather you did not touch the rings.',
        'The rings are nearly all ice. It says they are antique.',
        'It is lighter than water. It would float in your pond, if you had the room.',
        'It has raised an eyebrow. It is a very old eyebrow.'
      ],
      act: { id: 'lamp', say: 'Saturn has put the good lamp on. It says that one ought to make an effort. Flies love a lamp.' }
    },
    {
      id: 'uranus',
      name: 'Uranus',
      the: 'Uranus',
      m: 3e12,
      gold: 10,
      fx: [x('special.rate', 2), x('special.power', 3)],
      tag: 'odd flies ×2, and they pay ×3',
      does: 'Odd flies come twice as often and pay three times as much. You smell interesting.',
      come: 'Uranus has rolled in. It is lying on its side. It says that it is fine.',
      touch: 'You are touching Uranus. It has not moved.',
      eaten: 'It did not get up for that either.',
      taps: [
        'Uranus is lying down. It has been lying down for about four billion years.',
        'Its clouds smell of rotten eggs. Nobody has told it.',
        'A winter there lasts twenty-one years. It is having a lie-in.',
        'It has asked for five more minutes.'
      ],
      act: { id: 'back', say: 'Uranus has rolled over. This is the other side of it. It is the same.' }
    },
    {
      id: 'neptune',
      name: 'Neptune',
      the: 'Neptune',
      m: 4.6e12,
      gold: 10,
      fx: [x('pond', 5)],
      tag: 'all your toads ×5',
      does: 'All your toads catch five times as much. They have never felt so at home.',
      come: 'Neptune has come all this way. It did not expect anybody to be in.',
      touch: 'You are touching Neptune. It has not been touched before. It is trying to be normal about it.',
      eaten: 'It said thank you. That makes it worse.',
      taps: [
        'Neptune is surprised that anybody came.',
        'The wind there goes at two thousand kilometres an hour. It has nobody to tell.',
        'It has only been round once since anybody noticed it was there.',
        'It has written you a poem. It is about distance.'
      ],
      act: { id: 'off', say: 'Neptune has turned the light off, so as not to be in the way.' }
    },
    {
      id: 'sun',
      name: 'The Sun',
      the: 'the Sun',
      m: 1.496e11,
      gold: 20,
      fx: [x('all', 10)],
      tag: 'all flies ×10',
      does: 'All flies count ten times as much. You are what people mean by daylight.',
      come: 'The planets have run out. The Sun has come over to see what the matter is.',
      touch: 'You are touching the Sun. It is hot. It is exactly as hot as you would think.',
      eaten: 'It is dark now. It is going to stay dark. You are quite warm.',
      taps: [
        'Do not look straight at it. It is looking straight at you.',
        'It is a very large ball of gas. It says that you can talk.',
        'It has been up since before there were mornings.',
        'It was never far away. It is only heavy.'
      ],
      act: { id: 'lamp', say: 'The Sun has turned itself up. It thought you looked cold.' }
    },
    {
      id: 'earth',
      name: 'The Earth',
      the: 'the Earth',
      m: 0.1,
      gold: 0,
      fx: [x('all', 50)],
      tag: 'all flies ×50',
      does: 'All flies count fifty times as much. You have everything you need in there.',
      come: 'There is nothing left up there. You look down.',
      touch: 'You are touching the Earth. You have been touching it the whole time.',
      eaten: '',
      taps: ['You are sitting on it.', 'Everybody you know is on it.', 'It has never done anything to you.', 'The cow has stopped chewing.'],
      act: null
    }
  ];
  // Eat the Earth, and there is another one, further in. There it takes so many times as many flies to pull the Moon down, for every time that you have been through.
  X.DEEPER = 2e31;

  /* ---------- the king and the queen ----------
     Near the end of every life the frogs want a king. Three offer themselves, and you choose one. A little later it is the queen's turn.
     Every kind has one royal gift, whoever of the two brings it, and it lasts until the life is over. A couple of the same kind adds
     half of all flies again. RIPE: they come when a new life would pay this much of all the spawn you ever laid, so it is late in every
     life, however long that one is. first: in the first life it goes by the flies, a tenth of what a metamorphosis takes. after: so many
     seconds for the king to be king in, before anybody asks for a queen. In a very short life she does not come at all.
     tag: the gift in as few words as will go over somebody's head. needs: without this it would be no gift, so they do not offer (suits() in
     core.js). again: what it says if the king is of that kind already, and there cannot be any more of it. croak, odd, meal: what they
     are good at begins at once: the Croak is ready, an odd fly comes within so many seconds, and somebody is eaten. */
  X.RIPE = { first: 0.1, king: 0.07, queen: 0.15, after: 75 };
  X.COUPLE = 1.5;
  X.ROYALS = [
    { id: 'common', title: 'Toad', tag: 'toads +50%', fx: [x('pond', 1.5)], does: 'All your toads catch 50% more.' },
    {
      id: 'peeper',
      title: 'Peeper',
      tag: 'the Croak: twice as often, +50%',
      needs: 'croak',
      croak: 1,
      fx: [x('croak.speed', 2), x('croak.power', 1.5)],
      does: 'The Big Croak is ready twice as often and catches 50% more.'
    },
    {
      id: 'redeye',
      title: 'Red-Eye',
      tag: 'always night, toads +40%',
      fx: [x('always.night', 2), x('pond.night', 1.4)],
      does: 'It stays night, and at night all your toads catch 40% more.'
    },
    { id: 'bullfrog', title: 'Bullfrog', tag: 'your own catches ×2', needs: 'tongue', fx: [x('hand', 2)], does: 'Your own catches are worth twice as much.' },
    { id: 'dart', title: 'Dart Frog', tag: 'odd flies twice as often', odd: 4, fx: [x('special.rate', 2)], does: 'Odd flies come twice as often.' },
    {
      id: 'surinam',
      title: 'Surinam Toad',
      tag: 'somebody new all the time',
      fx: [p('nursery', 0.01), p('nursery.room', 1)], // of every kind, for each one you have bought: so many a second, and room for so many
      does: 'Somebody new joins you all the time, up to one more for every one you have bought.'
    },
    {
      id: 'wood',
      title: 'Wood Frog',
      tag: 'toads +25%, and ×3 while you are away',
      fx: [x('pond', 1.25), x('off.rate', 3)],
      does: 'All your toads catch 25% more, and three times as much while you are away.'
    },
    { id: 'cane', title: 'Cane Toad', tag: 'thirty more of everybody', now: 30, fx: [], does: 'Thirty more of every kind you have, at once.' },
    {
      id: 'spadefoot',
      title: 'Spadefoot',
      tag: 'always drizzling, toads +50%',
      needs: 'rain',
      fx: [x('always.rain', 2)],
      does: 'It never stops drizzling, so all your toads catch 50% more.',
      again: 'It goes on drizzling.'
    },
    {
      id: 'glass',
      title: 'Glass Frog',
      tag: 'what odd flies do lasts ×3',
      odd: 4,
      brings: 'horse', // one whose effect lasts, or there would be nothing to see
      fx: [x('buff.time', 3)],
      does: 'What odd flies do lasts three times as long.'
    },
    { id: 'flying', title: 'Flying Frog', tag: 'stretches cost a tenth', needs: 'stretch', fx: [x('cost.stretch', 0.1)], does: 'Stretches cost a tenth as much.' },
    {
      id: 'purple',
      title: 'Purple Frog',
      tag: 'left alone: toads +75%',
      fx: [x('pond.still', 1.75)],
      does: 'Leave everything alone for ten seconds, and all your toads catch 75% more.'
    },
    { id: 'goliath', title: 'Goliath', tag: 'toads cost a tenth', fx: [x('cost.toad', 0.1)], does: 'Toads cost a tenth as much.' },
    { id: 'clawed', title: 'Clawed Frog', tag: 'spawn +25%', fx: [x('spawn', 1.25)], does: 'Lay 25% more spawn.' },
    {
      id: 'log',
      title: 'Log',
      tag: 'all flies +40%, ×2 while you are away',
      only: 'king',
      up: 'log',
      fx: [],
      does: 'All flies +40%, and the pond catches twice as much while you are away. He does nothing.'
    },
    {
      id: 'stork',
      title: 'Stork',
      tag: 'all flies +75%',
      meal: 25,
      only: 'king',
      up: 'stork',
      fx: [],
      does: 'All flies +75%. Every three minutes or so he eats one of your toads, also while you are away.'
    }
  ];

  const index = a => Object.fromEntries(a.map(q => [q.id, q]));
  X.TOAD = index(X.TOADS);
  X.TOAD.axolotl = X.AXOLOTL;
  X.ROYAL = index(X.ROYALS);
  X.UP = index(X.UPGRADES);
  X.GENE = index(X.GENES);
  X.SPECIAL = index(X.SPECIALS);
  X.BUFF = index(X.BUFFS);
  X.PAIR = index(X.PAIRS);
  X.HAT = index(X.HATS);
  X.BODY = index(X.BODIES);
  X.POND = index(X.PONDS);
  X.MARK = index(X.MARKS.concat(X.FAR, X.BEYOND));
  X.ACT = index(X.ACTS);
  X.MEAL = index(X.MEALS);
  TE.data = X;
})(typeof window !== 'undefined' ? window : globalThis);
