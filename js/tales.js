/* Toadal Eclipse: what the narrator says about boxes, rares, eggs, armies, giga frogs and what all of them can do. wire(g) is called by main.js.
   Nearly every line is said once ever: whatever happens for the second time happens without words. He waits until what there is to see has been
   seen and the card has been read, and then he says one thing. If its moment has gone by, it is not said, and may come up again another time.
   The jokes about the abilities are in rares.js, next to the abilities (aside, X.ASIDES), because the Guide tells them as well. */
(function (root) {
  'use strict';
  const TE = (root.TE = root.TE || {});
  const V = TE.scene,
    X = TE.data;
  let g, S, D, R;

  /* ---------- what he says ---------- */
  // m: what somebody is called (the first time all of it, and after that only the first name), k: a kind, n: how many
  const SAY = {
    box: 'Something is floating on the water. It has a lid.',
    tap: 'You could tap it, and find out.',
    tap1: 'You could tap one, and find out.',
    box2: 'Another box. Somebody is careless.',
    stuck: 'The box has got stuck in the reeds. It will wait.',
    dug: 'There was a box under the mud. Somebody was careless a long time ago.',
    noroom: 'There is no room for another box. The next ones will go to somebody else.',
    one: m => `There is only one ${m}.`,
    where: 'You will find it under Rares.',
    lead: (m, k) => `${m} is in charge of the ${k} now. They have all gone the same colour, to be on the safe side.`,
    leadNone: (m, k) => `${m} is in charge of the ${k} now. There are none. It is going very well.`,
    leadTwo: (m, k) => `${m} is in charge of two kinds at once. The ${k} are only taking half of it seriously.`,
    recruit: (m, k) => `Another ${k} has turned up. Nobody paid for it. It has heard about ${m}.`,
    egg: 'There is an egg. They have both gone to lie down.',
    sit: 'It takes a few minutes. Fewer, if you tap it. That is you sitting on it.',
    ripe: 'The egg is moving. Somebody would like to come out.',
    hatched: 'It has the legs of one of them, and the opinions of both.',
    second: 'Two of them can be in charge now. They need not agree.',
    odd: 'It has something that neither of its parents has. They are looking at each other.',
    army: (n, k) => `There are ${n} ${k}. They have been talking. They would like to become one.`,
    armies: 'Several kinds have had the same idea at the same time. They would each like to become one.',
    twice: 'It catches half as much again as all of them did together. A new one costs what the very first one did.',
    climb: 'The others have climbed on. It is larger than it was.',
    auto: 'That went off by itself. You were just about to.',
    me: 'There has only ever been one of you. That used to be a figure of speech.',
    stays: 'Somebody very large has followed you here. It got smaller on the way.',
    // the golden ones. goal: said once, some time after the next one has turned up in the sky, and only then
    goal: n => `A hundred golden toads could become one. You have ${n}.`,
    gold: n => `There are ${n} golden toads. They have been talking. They would like to become one.`,
    goldWhere: 'The button for that is in the shop, above the other toads.',
    goldMore: n => `There are ${n} golden toads again. They would like to climb on.`,
    gilded: 'There were a hundred golden toads, and now there is one. This time that is good news.',
    gildedStays: 'It is staying. In this life, and in all the others.',
    all: 'That is everything there is to be seen in a frog. They have noticed you looking.',
    blends: 'That is all thirty-six. Somebody ought to write them down. Somebody has.',
    // while you were out. If you have never seen a box he does not call it one
    lid1: 'Something has got stuck in the reeds while you were out. It has a lid.',
    lids: n => `${n} things have got stuck in the reeds while you were out. They have lids.`,
    away1: 'A box came while you were out. It is stuck in the reeds.',
    away: n => `${n} boxes came while you were out. They are stuck in the reeds.`,
    awayRipe: 'Somebody has been knocking on the inside of the egg. They have been very patient.',
    awayArmy: (n, k) => `While you were out ${n} ${k} have been talking. They would like to become one.`
  };
  // How rare it is, the first time that you see one of those. The very first one that you have is only introduced by name.
  const TIER = [
    'Unusual. Gerald says that he is as well, not that anybody has asked.',
    'Rare. It has looked round the pond, and is trying not to compare.',
    'Very rare. It has not mentioned it yet. It is going to.',
    'Legendary. Gerald says that they were at school together.',
    'It is impossible. It has sat down anyway.',
    'Nobody has ever heard of one of these. Several of them are already saying that they have.'
  ];
  // A few more armies, and nobody mentions it any more.
  const MORE = [
    (n, k) => `${n} ${k}. They have stopped saying I.`,
    (n, k) => `${n} ${k}. They are standing very close together.`,
    (n, k) => `${n} ${k}. There is going to be a vote.`
  ];
  // You have let somebody go.
  const GONE = [
    m => `${m} did not look back. Frogs can see behind themselves anyway.`,
    m => `${m} has gone to see the world. It is mostly reeds.`,
    m => `${m} has left a note. It says ribbit.`,
    m => `${m} took the good lily pad.`
  ];
  // The first time that there are a hundred of a kind. They do something of their own accord now and then, and nobody has asked them to.
  const HUNDRED = {
    common: 'A hundred common toads. They have started doing things at the same time.',
    peeper: 'A hundred peepers. They have worked out a harmony, and they are going to use it.',
    redeye: 'A hundred tree frogs. If one of them looks at a fly, they all do.',
    bullfrog: 'A hundred bullfrogs. There is a slight breeze whenever they breathe in.',
    dart: 'A hundred dart frogs. Whatever one of them has, the next one gets.',
    surinam: 'A hundred Surinam toads. There is always somebody on the way out.',
    wood: 'A hundred wood frogs. One of them is always a little bit thawed.',
    cane: 'A hundred cane toads. Two more, and somebody ought to tell Australia.',
    spadefoot: 'A hundred spadefoots, all asleep. They turn over at the same time.',
    glass: 'A hundred glass frogs. You counted twice, and got two different numbers.',
    flying: 'A hundred flying frogs. They have asked about a runway.',
    purple: 'A hundred purple frogs. It is quite crowded down there. They still do not want visitors.',
    goliath: 'A hundred goliath frogs. They have moved the view.',
    clawed: 'A hundred clawed frogs. They all answer to the same name.'
  };
  // The first time that all of them have become one.
  const GIGA = {
    common: n => `There were ${n} toads, and now there is one. It says that it is still Gerald, mostly.`,
    peeper: () => 'They are one peeper now. It is the size of a shed. It is taking a breath.',
    redeye: () => 'They are one tree frog now. It has opened its eyes, and you could read by them.',
    bullfrog: () => 'There is only one bullfrog now. Nobody is asking him where the others went.',
    dart: () => 'It is one dart frog now. There is nowhere in the pond that is not next to it.',
    surinam: () => 'It is one Surinam toad. There is a great deal of room on her back. Do not think about it.',
    wood: () => 'It is one wood frog, frozen solid. Somebody has skated on it.',
    cane: () => 'It is only the one cane toad now. It does not feel like fewer.',
    spadefoot: () => 'It is one spadefoot now, fast asleep. When it snores, the weather looks round.',
    glass: () => 'It is one glass frog. You can see its lunch from here. It was a large lunch.',
    flying: () => 'It is one flying frog now. Everybody has asked where it is going to land.',
    purple: n => `It has come up, all ${n} of it. It would still rather that nobody looked.`,
    goliath: () => 'You thought that was a hill. So did the hill.',
    clawed: n => `There were ${n} copies of her. The one that is left says that she is the original.`
  };

  /* ---------- when he says it ---------- */
  const low = t => (/^Surinam/.test(t) ? t : t[0].toLowerCase() + t.slice(1)),
    many = id => low(X.TOAD[id].many),
    one = id => low(X.TOAD[id].name),
    // What somebody is called for short. Maud in Two Cardigans is Maud, but The Boss is The Boss.
    TITLE = /^(the|a|an|sir|lady|lord|dame|king|queen|prince|princess|mr|mrs|ms|miss|dr|old|little|big|saint|st)\.?$/i,
    nick = m => (TITLE.test(m.split(' ')[0]) ? m : m.split(' ')[0]),
    count = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || TE.fmt(n),
    OURS = 'r.', // so that nothing in here has the same name as something in text.js
    said = id => !!S.flags['b_' + OURS + id]; // as TE.main.once() writes it down
  const list = []; // what he means to say, the most important first
  let rest = 0, // he has only just said something
    beat = 0;
  // o.p: how important, as for the narrator. o.wait: how long after everything has gone quiet. o.long: how long it is still worth saying, not
  // counting the time in which nobody could have heard it.
  // o.off: nobody needs to hear it any more, if this is true. id: '' if it may be said more than once.
  function soon(id, text, o = {}) {
    if (id && (said(id) || list.some(q => q.id === id))) return;
    list.push({ id, text, p: o.p || 3, wait: o.wait || 0.6, long: o.long || 90, off: o.off, cue: o.cue, tag: o.tag });
    list.sort((a, b) => b.p - a.p);
    if (list.length > 7) list.pop();
  }
  // While one of these is on nobody is listening. Whatever else is on, he can be heard over it, but not for the first few seconds.
  const LOUD = ['pond', 'box', 'nest', 'giants', 'acts', 'glass', 'gild'],
    busy = () => LOUD.some(k => V.stage[k] && V.stage[k]()) || !!(TE.finale && TE.finale.on);
  let patience = 0;
  function step(dt) {
    if (rest > 0) rest -= dt;
    if (!list.length || (beat += dt) < 0.2) return;
    const by = beat,
      deaf = busy();
    beat = 0;
    patience = deaf ? 0 : V.taken() ? patience + by : 9;
    const ok = patience > 5;
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i];
      if ((q.long -= deaf ? 0 : by) < 0 || (q.off && q.off())) list.splice(i, 1);
      else if (ok && q.wait > 0) q.wait -= by;
    }
    if (!ok || rest > 0) return;
    const i = list.findIndex(q => q.wait <= 0 && (q.p >= 3 || performance.now() - TE.ui.spoke() > 9000)); // a remark waits for a gap
    if (i < 0) return;
    const q = list[i],
      t = typeof q.text === 'function' ? q.text() : q.text;
    if (!t) return void list.splice(i, 1);
    if (!TE.main.voice(t, { p: q.p, keep: 1, cue: q.cue, tag: q.tag, until: q.off })) return; // somebody is calling, and nobody speaks. In a moment, perhaps
    if (q.id) TE.main.once(OURS + q.id);
    list.splice(i, 1);
    rest = 1.5 + t.length * 0.05;
  }

  /* ---------- what has happened ---------- */
  let gone = null, // while you are out: what happened meanwhile
    lately = -1e9, // when he last said something about a hundred of them
    ready = []; // the kinds that have only just had the idea

  function boxes() {
    g.on('box', p => {
      if (!p.first) return soon('box2', SAY.box2, { p: 2, long: 40, off: () => !(S.box.afloat > 0) });
      soon('box', SAY.box, { p: 5, wait: 1, long: 60, off: () => !(S.box.afloat > 0) });
      soon('tap', SAY.tap, { p: 3, wait: 26, long: 80, off: () => !(S.box.afloat > 0) });
    }).on('boxKept', p => {
      if (gone) return void (p.how === 'away' && gone.boxes++);
      if (p.how === 'stuck') soon('stuck', SAY.stuck, { p: 3, wait: 1 });
      if (p.how === 'dug') soon('dug', SAY.dug, { p: 3, wait: 1 });
      if (p.have >= D.boxRoom) soon('noroom', SAY.noroom, { p: 2, wait: 20, off: () => S.box.have < D.boxRoom });
    });
  }

  function rares() {
    const met = r => {
      const t = r.t;
      if (S.life.seen && S.life.seen['t.' + t] === 1) soon('tier' + t, TIER[t], { p: 4 });
      if (TE.album && TE.album.full()) soon('all', SAY.all, { p: 4, wait: 3 });
      if (r.e.length > 1 && TE.album && TE.album.blends() === 36) soon('blends', SAY.blends, { p: 4, wait: 4 });
    };
    g.on('opened', p => {
      const r = p.rare;
      if (S.life.boxes > 1) return met(r);
      TE.main.once(OURS + 'tier' + r.t); // one thing at a time
      soon('one', () => SAY.one(r.m) + (S.lead.includes(r.u) || !R.of(r.u) ? '' : ' ' + SAY.where), { p: 5 });
    })
      .on('lead', p => {
        const r = p.rare,
          off = () => !S.lead.includes(r.u);
        if (r.w && said('lead')) soon('lead2', () => SAY.leadTwo(nick(r.m), many(r.w)), { p: 3, wait: 1, off });
        soon('lead', () => (R.mass(r.k) || S.giga[r.k] ? SAY.lead : SAY.leadNone)(nick(r.m), many(r.k)), { p: 4, wait: 1, off });
      })
      .on('recruit', p => {
        const r = p.by && R.of(p.by);
        if (r && !gone) soon('recruit', () => SAY.recruit(nick(r.m), one(p.kind)), { p: 3, wait: 1, long: 30 });
      })
      .on('released', p => {
        const i = GONE.findIndex((_, i) => !said('gone' + i));
        if (i >= 0) soon('gone' + i, GONE[i](nick(p.rare.m)), { p: 3, long: 20 });
      });

    // An egg. nest.js says when it can be seen (nested); without it there is only the moment when it was laid.
    const egg = () => {
      soon('egg', SAY.egg, { p: 4, off: () => !S.eggs.length });
      soon('sit', SAY.sit, { p: 3, wait: 12, long: 200, off: () => !S.eggs.some(e => e.left > 0 && !e.warm) });
    };
    g.on('laid', () => V.after(9, egg))
      .on('nested', egg)
      .on('ripe', () => {
        if (gone) return void gone.ripe++;
        soon('ripe', SAY.ripe, { p: 4, off: () => !S.eggs.some(e => !e.left) });
      })
      .on('hatched', p => {
        const r = p.rare,
          fresh = TE.rares.signs(r.l).some(q => {
            const [k, id] = q.key.split('.'); // 'c.blue': did either of them have it?
            return ![p.egg.a.l, p.egg.b.l].some(l => l[k].includes(id));
          });
        if (fresh && said('hatched')) soon('odd', SAY.odd, { p: 3 });
        soon('hatched', SAY.hatched, { p: 4 });
        soon('second', () => (S.lead.length < 2 && D.leadSlots > 1 ? SAY.second : ''), { p: 3, wait: 6 }); // your first egg opens another place
        met(r);
      });
  }

  function armies() {
    // A hundred. In a pond where there are a hundred of nearly everybody already, one of them is mentioned, and the others when they do something.
    const hundred = id => {
      if (said('100.' + id) || V.t - lately < 240 || !HUNDRED[id]) return;
      lately = V.t;
      soon('100.' + id, HUNDRED[id], { p: 2, wait: 2, long: 60, off: () => !R.mass(id) });
    };
    g.on('grown', p => p.first && !gone && hundred(p.kind)).on('trick', p => hundred(p.kind));

    // Five hundred.
    const talk = () => {
      const l = ready.filter(id => R.mass(id) >= R.need(id)),
        id = l[l.length - 1];
      ready = [];
      if (!id) return;
      const n = TE.fmt(R.mass(id)),
        off = () => R.mass(id) < R.need(id);
      if (!said('army')) {
        if (l.length > 1) return soon('army', SAY.armies, { p: 4 });
        return soon('army', () => SAY.army(TE.fmt(R.mass(id)), many(id)), { p: 4, off });
      }
      const i = MORE.findIndex((_, i) => !said('army' + i));
      if (i >= 0) soon('army' + i, MORE[i](n, many(id)), { p: 2, off });
    };
    g.on('army', p => {
      if (gone) return void (gone.army = p);
      if (!ready.length) V.after(1.4, talk);
      ready.push(p.kind);
    }).on('giga', p => {
      if (p.lv === 1 && GIGA[p.kind]) soon('1.' + p.kind, GIGA[p.kind](TE.fmt(p.n)), { p: 5, long: 60, off: () => !S.giga[p.kind] });
      soon('twice', SAY.twice, { p: 4, wait: 5 });
      if (p.lv > 1) soon('climb', SAY.climb, { p: 3 });
    });
  }

  function abilities() {
    g.on('castEnd', p => {
      const t = p.cast;
      if (gone || p.away || t.away) return;
      if (t.auto) return soon('auto', SAY.auto, { p: 2, long: 20 });
      const id = t.verb ? t.verb + '+' + t.mod : t.copy ? 'clawed' : t.q.row.id,
        a = t.verb ? X.ASIDES[t.verb][t.mod] : (X.ABILITY[id] || t.q.row).aside;
      if (a) soon('a.' + id, a, { p: 3, wait: 1.6, long: 30 });
    });
  }

  // What there is to do once the Moon has been eaten, and what comes of it.
  function golden() {
    const many = () => count(S.golden).toLowerCase(),
      done = () => !S.golden || !!S.gild.lv || S.golden >= g.goldNeed(),
      goal = wait => done() || soon('goal', () => SAY.goal(many()), { p: 4, wait, off: done });
    g.on('arrives', () => goal(11))
      .on('gildable', p => {
        const off = () => S.gild.lv !== p.lv;
        soon('gold' + p.lv, () => (p.lv ? SAY.goldMore : SAY.gold)(TE.fmt(S.golden)), { p: 4, wait: 2.5, long: 240, off, tag: 'gold' });
        if (!p.lv) soon('goldWhere', SAY.goldWhere, { p: 3, wait: 4, long: 240, off });
      })
      .on('gilded', p => {
        rest = 0; // whatever he was saying about them is no longer so
        if (p.lv > 1) return soon('climb', SAY.climb, { p: 3, cue: 1, tag: 'gold' });
        soon('gilded', SAY.gilded, { p: 5, long: 60, cue: 1, tag: 'gold' });
        soon('gildedStays', SAY.gildedStays, { p: 4, wait: 5 });
      });
    if (S.life.eclipses && !S.flags.moonless && !S.flags.ending) goal(20); // whoever has not been told, for some reason or other
  }

  // While you are out all of it happens at once, and he tells you afterwards, when you have read how long you were gone.
  function out() {
    const away = g.away;
    g.away = secs => {
      gone = { boxes: 0, ripe: 0, army: null };
      let r;
      try {
        r = away(secs);
      } finally {
        const q = gone;
        gone = null;
        if (secs > 60) back(q);
      }
      return r;
    };
  }
  function back({ boxes, ripe, army }) {
    if (army && R.mass(army.kind) >= R.need(army.kind)) {
      const off = () => R.mass(army.kind) < R.need(army.kind);
      soon('army', () => SAY.awayArmy(TE.fmt(R.mass(army.kind)), many(army.kind)), { p: 4, wait: 1.5, off });
    }
    if (ripe) soon('ripe2', SAY.awayRipe, { p: 3, wait: 1.5, off: () => !S.eggs.some(e => !e.left) });
    // The first few times. After that you know where to look.
    const i = [0, 1, 2].find(i => !said('away' + i)),
      never = !S.life.boxes && !said('box'),
      [one, more] = never ? [SAY.lid1, SAY.lids] : [SAY.away1, SAY.away];
    if (boxes && i !== undefined) soon('away' + i, boxes > 1 ? more(count(boxes)) : one, { p: 3, wait: 1.5, off: () => !S.box.have });
    if (boxes && never) soon('tap', boxes > 1 ? SAY.tap1 : SAY.tap, { p: 3, wait: 12, long: 120, off: () => S.life.boxes > 0 });
  }

  function wire(game) {
    g = game;
    S = g.state;
    D = g.derived;
    R = g.rares;
    boxes();
    rares();
    armies();
    abilities();
    golden();
    out();
    g.on('hatch', () => {
      if (S.me) soon('me', SAY.me, { p: 3, wait: 9 });
      if (Object.keys(S.giga).length) soon('stays', SAY.stays, { p: 3, wait: 6 });
    }).on('meta', () => (list.length = ready.length = 0));
  }
  V.join('step', dt => g && step(dt));
  // Is he still going to say this, or not done with it?
  const owes = id => list.some(q => q.id === id) || TE.ui.telling(SAY[id]);
  // The lines are for whoever wants to read all of it (tools/check.js does).
  TE.tales = { wire, owes, SAY, TIER, MORE, GONE, HUNDRED, GIGA };
})(typeof window !== 'undefined' ? window : globalThis);
