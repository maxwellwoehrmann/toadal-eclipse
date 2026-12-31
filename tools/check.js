/* Checks the rules without a screen: node tools/check.js
   No upgrade may promise something the engine does not do, and nothing may lose a save. */
'use strict';
const fs = require('fs'),
  path = require('path'),
  J = f => path.join(__dirname, '..', 'js', f);
for (const f of ['format', 'data', 'text', 'rares', 'core']) require(J(f + '.js'));
const { TE } = globalThis,
  X = TE.data;
let bad = 0,
  n = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    bad++;
    console.log('  FAIL', m);
  }
};

// 1. Every effect key in the tables is read somewhere, and every key the engine reads exists or has a default.
const src = ['core.js', 'rares.js', 'scene.js', 'ui.js', 'main.js', 'finale.js'].map(f => fs.readFileSync(J(f), 'utf8')).join('\n'),
  uses = k =>
    new RegExp(`\\b(?:x|add)\\('${k.replace('.', '\\.')}'`).test(src) || // read, and not only mentioned
    src.includes(`genes.${k})`) ||
    src.includes(`genes.${k} `) ||
    (/^toad\.|^cost\.|^auto\./.test(k) && (X.TOAD[k.split('.')[1]] || ['toad', 'stretch', 'up', 'toads', 'croak'].includes(k.split('.')[1])));
const rows = [
  ...X.UPGRADES,
  ...X.GENES,
  ...X.HATS,
  ...X.BODIES,
  ...X.MARKS,
  ...X.FAR,
  ...X.BUFFS,
  ...X.ACTS,
  ...X.MEALS,
  ...X.PONDS,
  ...X.ROYALS,
  ...X.PONDS.flatMap(p => p.stars.map((s, i) => ({ id: p.id + ' star ' + (i + 1), ...s })))
];
for (const r of rows)
  for (const [k, op, v] of r.fx || []) {
    ok(uses(k), `${r.id}: nothing reads "${k}"`);
    ok(op === 'x' || op === '+', `${r.id}: op ${op}`);
    ok(typeof v === 'number' && isFinite(v), `${r.id}: value ${v}`);
  }

// 2. Words and numbers agree.
const WORDS = [
  [/two and a half times|2\.5×/, 2.5],
  [/three and a half times/, 3.5],
  [/twice|double|two times/, 2],
  [/three times|triple|3×/, 3],
  [/four times|4×/, 4],
  [/five times|5×/, 5],
  [/six times|6×/, 6]
];
for (const r of rows)
  if (r.does && r.fx && r.fx.length === 1 && r.fx[0][1] === 'x' && r.fx[0][0] !== 'always.rain') {
    const v = r.fx[0][2],
      pct = r.does.match(/(\d+)% (?:more|better|sooner|faster|longer)|\+(\d+)%/),
      less = r.does.match(/(\d+)% less/);
    if (pct) ok(Math.abs(1 + +(pct[1] || pct[2]) / 100 - v) < 0.011, `${r.id}: says "${r.does}" but is ×${v}`);
    else if (less) ok(Math.abs(1 - less[1] / 100 - v) < 0.011, `${r.id}: says "${r.does}" but is ×${v}`);
    else
      for (const [re, w] of WORDS)
        if (re.test(r.does)) {
          ok(Math.abs(w - v) < 0.02, `${r.id}: says "${r.does}" but is ×${v}`);
          break;
        }
  }
for (const list of ['TOADS', 'UPGRADES', 'GENES', 'HATS', 'BODIES', 'PONDS', 'SPECIALS', 'PAIRS', 'MARKS', 'ACH']) {
  const ids = X[list].map(q => q.id);
  ok(new Set(ids).size === ids.length, list + ' has a repeated id');
}
for (const p of X.PONDS) for (const s of p.stars) if (s.hat) ok(X.HAT[s.hat], p.id + ' gives a hat that does not exist: ' + s.hat);
for (const q of X.GENES) for (const f of q.from || []) ok(X.GENE[f], q.id + ' grows from nothing: ' + f);
{
  const seen = new Set(['memory']);
  for (let k = 0; k < 40; k++) for (const q of X.GENES) if ((q.from || []).some(f => seen.has(f))) seen.add(q.id);
  for (const q of X.GENES) ok(seen.has(q.id), q.id + ' can never be reached');
}
{
  const from = new Set(['leaf', 'pot', ...X.PONDS.flatMap(p => p.stars.map(s => s.hat)).filter(Boolean)]);
  for (const h of X.HATS) ok(from.has(h.id) || src.includes(`giveHat('${h.id}')`), 'no way to get the hat ' + h.id);
}
for (const r of rows.concat(X.TOADS, X.SPECIALS, X.PAIRS, X.ACH))
  for (const k of ['name', 'does', 'joke', 'rule', 'fact', 'more', 'say', 'text'])
    if (r[k]) {
      ok(!/[!]/.test(r[k]), `${r.id}.${k} raises its voice: ${r[k]}`);
      ok(!/—/.test(r[k]), `${r.id}.${k} has a long dash`);
    }

// Nobody anywhere raises their voice. Every string in every file, without the comments.
for (const f of fs.readdirSync(J(''))) {
  const t = fs.readFileSync(J(f), 'utf8'),
    said = [];
  for (let i = 0; i < t.length; i++) {
    if (t.startsWith('//', i)) i = t.indexOf('\n', i);
    else if (t.startsWith('/*', i)) i = t.indexOf('*/', i) + 1;
    else if (/[(,=:[!&|?{};+]\s*$/.test(t.slice(Math.max(0, i - 12), i)) && t[i] === '/') {
      // a pattern, which may hold anything
      for (let set = false; ++i < t.length && (set || t[i] !== '/') && t[i] !== '\n'; ) {
        if (t[i] === '\\') i++;
        else if (t[i] === '[') set = true;
        else if (t[i] === ']') set = false;
      }
    } else if (`'"\``.includes(t[i])) {
      const q = t[i],
        from = i;
      while (++i < t.length && t[i] !== q) if (t[i] === '\\') i++;
      said.push(t.slice(from + 1, i).replace(/\$\{[^}]*\}/g, ''));
    }
  }
  for (const s of said) ok(!/[a-z]!(?!=)|^!+$/i.test(s) && !/\w ?— ?\w/.test(s), `${f} raises its voice: ${s.slice(0, 90)}`);
}

// "Half as much again" is half as much more, and nobody who reads it in a hurry thinks so. Improvements say by how much, in per cent.
for (const r of rows.concat(X.TOADS, X.SPECIALS, X.PAIRS))
  for (const k of ['does', 'rule', 'text'])
    if (r[k]) ok(!/\b(?:as (?:much|many|often|fast|long|good|far)|a third|a quarter|half)(?: \w+)? again\b/.test(r[k]), `${r.id}.${k} sounds like a loss: ${r[k]}`);

// Whatever you tap answers: every hat but one, in the right order, with sounds that exist, and without raising its voice.
{
  const read = f => fs.readFileSync(J(f), 'utf8'),
    mine = ['answers.js', 'answers-far.js', 'answers-you.js', 'answers-hats.js'].map(read),
    hats = mine[3].slice(mine[3].indexOf('const HAT = {'), mine[3].indexOf('fly: null')),
    order = mine[0].match(/const ORDER = \[([^\]]+)\]/)[1],
    sounds = new Set(fs.readdirSync(J('')).flatMap(f => [...read(f).matchAll(/^ +(\w+)(?:\(d, t(?:, \w+)?\) \{|: \(d, t)/gm)].map(m => m[1])));
  for (const h of X.HATS) ok(h.id === 'fly' || new RegExp(`\\n    ${h.id}: \\{`).test(hats), `the ${h.id} hat has nothing to say`);
  for (const text of mine) {
    for (const [, id] of text.matchAll(/THINGS\.push\(\{\s+id: '(\w+)'/g)) ok(order.includes(`'${id}'`), id + ' is not in the order of things');
    for (const [, id] of text.matchAll(/\b(?:sfx|sound)\('(\w+)'/g)) ok(sounds.has(id), 'there is no such sound: ' + id);
    for (const [, s] of text.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) if (s.includes(' ')) ok(!/[!—]/.test(s), 'an answer raises its voice: ' + s);
  }
}

// The box: what is on its page is what happens, and nobody loses a fly by looking in.
{
  const g = TE.createGame(null, 1e9),
    R = g.rares,
    S = g.state,
    sum = a => a.reduce((x, y) => x + y, 0);
  S.met.common = S.met.peeper = 1;
  g.gain(1e9);
  g.recalc();
  ok(R.odds(R.least())[0] === 0 && !R.openBox(R.least()), 'the first box is never less than rare, and without a box there is nothing to open');
  S.box.have = 1;
  ok(R.openBox(R.least() - 1) === null && S.box.have === 1, 'a box can be opened with less than the least');
  const f = S.flies,
    r = R.openBox(R.least());
  ok(r && r.t >= 1 && S.flies === f - R.least() && !S.box.have && S.rares.includes(r), 'the first box');
  for (const n of [1, 10, 1e3, 1e5].map(k => k * R.minute())) {
    const a = R.odds(n),
      b = R.odds(n * 2);
    ok(a.length === 6 && Math.abs(sum(a) - 1) < 1e-9 && a[5] === 0, 'the odds add up to all of it, and the rarest never comes out of a box');
    ok(b[0] < a[0] && b[4] > a[4] && b[3] + b[4] > a[3] + a[4], 'twice as many flies, and it is not any luckier');
  }
  // In the reeds, out of the reeds, and never more there than there are.
  Object.assign(S.box, { have: 0, reeds: 0, afloat: 0.5, on: 1, next: 1e9 });
  g.tick(1);
  ok(S.box.have === 1 && S.box.reeds === 1 && !S.box.afloat, 'one that nobody takes gets stuck in the reeds');
  ok(R.fetchBox() && S.box.have === 1 && S.box.reeds === 0 && !R.fetchBox(), 'and can be fetched out of them, once');
  R.keepBox('away');
  S.box.afloat = 9;
  R.keepBox('tap');
  ok(S.box.have === 3 && S.box.reeds === 1 && !R.keepBox('tap'), 'three of them, and there is no room for a fourth');
  for (let i = 0; i < 3; i++) R.openBox(R.least());
  ok(S.box.have === 0 && S.box.reeds === 0, 'there are more boxes in the reeds than there are boxes');
}

// 3. A life, start to finish.
let seed = 1;
Math.random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const fresh = () => {
  const g = TE.createGame(null, 0);
  for (let i = 0; i < 60; i++) g.catchFly('fly', undefined, i % 6 === 0);
  return g;
};
{
  const g = fresh(),
    S = g.state;
  ok(S.flies >= 60, 'sixty catches are at least sixty flies');
  ok(g.buyUp('reflex1'), 'reflex can be bought');
  S.flies = 1e6;
  S.run.made = 1e6;
  ok(g.buyToad('common', 5) && S.toads.common === 5, 'five toads');
  ok(!g.buyToad('clawed'), 'cannot buy a toad you have not met');
  S.flies = 0;
  ok(!g.buyToad('common') && S.flies === 0, 'cannot buy with nothing');
  S.flies = 1e9;
  const m = g.toadMax('common');
  ok(g.toadCost('common', m) <= S.flies && g.toadCost('common', m + 1) > S.flies, 'Most means most');
  ok(g.buyToad('common', m) && S.flies >= 0, 'buying the most never goes below nothing');
  ok(!g.metamorphose(), 'no metamorphosis before there is spawn');
  g.gain(X.META_AT);
  g.recalc();
  const a = g.derived.spawnNow;
  ok(a === X.SPAWN.k, 'the first spawn: ' + a);
  S.axo = 2;
  ok(g.metamorphose() === a && S.spawn === a && S.laid === a, 'spawn is paid');
  ok(S.axo === 2, 'axolotls stay');
  ok(S.flies === 0 && !S.toads.common, 'the pond is empty');
  g.hatch('you', 'garden');
  ok(S.toads.common === 1, 'Gerald is back');
  ok(g.derived.spawnNow === 0, 'nothing is paid twice');
  ok(g.buyGene('memory'), 'a gene');
  g.refund();
  ok(S.spawn === a && !S.genes.memory, 'genes come back in full');
}
{
  const g = fresh(),
    S = g.state;
  S.flies = 1e9;
  for (const id of ['aim1', 'hold']) ok(g.buyUp(id), 'can learn ' + id);
  for (let i = 0; i < 12; i++) g.buyToad('common');
  ok(g.buyUp('croak1'), 'can learn to croak');
  g.gain(2e9);
  g.recalc();
  g.metamorphose();
  g.hatch('you', 'garden');
  g.recalc();
  ok(g.derived.sweep && g.derived.canCroak && g.derived.radius > 34, 'what your tongue has learned stays with you');
  ok(!g.upgradesOpen().some(u => u.keep && S.flags['k_' + u.id]), 'and is not sold to you twice');
}
// The space bar has to be learned, in the middle of the game, and is not sold where there is none.
{
  const g = fresh(),
    S = g.state,
    u = X.UP.bar,
    open = () => g.upgradesOpen().includes(u);
  S.flies = 1e11;
  g.recalc();
  ok(!g.derived.bar && !open() && !g.buyUp('bar'), 'the space bar does nothing to begin with, and is not for sale yet');
  ok(u.cost > 100 * X.UP.blink.cost && u.cost < 1e12, 'it comes long after sweeping, and long before the Moon');
  S.run.made = u.need[1];
  g.noKeys = true;
  ok(!open() && !g.buyUp('bar') && !g.goalCost({ k: 'up', id: 'bar', n: 1 }), 'it is not for sale to somebody with nothing but a screen');
  g.noKeys = false;
  ok(open() && g.buyUp('bar') && g.derived.bar && !open(), 'and it is as soon as there is a keyboard');
  S.up = {};
  g.recalc();
  ok(g.derived.bar && !open(), 'you keep it, like sweeping');
  const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').match(/<canvas id="scene"[^>]*aria-label="([^"]*)"/)[1];
  ok(page.includes(u.name) && page.includes('Enter') && TE.text.SAY.bar.includes('space programme'), 'and the pond says how to do without it');
}
// What some names do.
{
  const g = fresh(),
    S = g.state;
  S.flies = 5;
  const made = S.run.made;
  ok(g.wish('flies') && S.flies === 1e26 && S.run.made === made, 'a wish for flies gives a hundred septillion, and nobody has caught them');
  S.flies = 3e27;
  ok(!g.wish('flies') && S.flies === 3e27, 'and never takes any away');
  ok(g.wish('stretch') && g.derived.reach >= g.moonM() && g.derived.reach < g.moonM() * g.derived.ratio * 1.001, 'a wish for length goes as far as the Moon, and no further');
  ok(S.run.marks === X.MARKS.length - 1 && !S.life.eclipses, 'past everything on the way, and she is still up there');
  ok(!g.wish('stretch') && !g.buyStretch(), 'and there is no more of it');
  ok(g.wish('giga') && X.ABILITIES.every(q => g.rares.mass(q.id) === g.rares.need(q.id)), 'a wish for giants brings five hundred of every kind, and not one more');
  ok(!g.wish('giga') && X.ABILITIES.every(q => g.rares.merge(q.id)) && Object.keys(S.giga).length === X.ABILITIES.length, 'and then each of them can become one');
  ok(g.wish('giga') && X.ABILITIES.every(q => g.rares.mass(q.id) === X.NEED * X.MORE), 'and the next one takes as many as it always does');
  ok(g.wish('warts') && X.ACH.every(a => S.ach[a.id]) && g.derived.warts === X.ACH.length && !g.wish('warts'), 'a wish for looks gives every wart there is, once');
}
// The wish for length, whatever is next: it has an end, and it is still there tomorrow.
for (let c = 0; c <= X.MEALS.length; c++) {
  const g = fresh(),
    S = g.state,
    q = X.MEALS[c],
    who = q ? q.name : 'nobody',
    odd = o => Object.values(o).some(v => (typeof v === 'number' ? !isFinite(v) : v && typeof v === 'object' && odd(v)));
  S.life.eclipses = S.course = c;
  for (const m of X.MEALS.slice(0, c)) S.meals[m.id] = 1;
  if (!q) S.flags.adrift = 1;
  S.toads.common = 50;
  S.flies = 1e30;
  g.recalc();
  if (!q) {
    ok(!g.wish('stretch') && S.run.stretch === 0, 'with nothing under him there is nothing to stretch from, whatever he is called');
    continue;
  }
  const far = X.MEALS[Math.min(c, 7)].m;
  ok(g.wish('stretch') && g.derived.reach >= far && g.derived.reach >= q.m && g.derived.reach < far * 1.5, `a wish for length reaches ${who}, and has an end`);
  ok(!g.wish('stretch'), `and once is enough, for ${who}`);
  for (let i = 0; i < 40; i++) g.tick(0.1);
  ok(!odd(S) && isFinite(g.derived.income) && S.flies < 1e60, `every number is still a number, before ${who}`);
  const h = TE.createGame(JSON.parse(JSON.stringify(S)), 0);
  ok(h.state.run.stretch === S.run.stretch && h.state.flies === S.flies && h.derived.reach === g.derived.reach, `and it is all still there after coming back to ${who}`);
}
// A hundred golden toads become one, and that is the next thing to do once the Moon has been eaten.
{
  const g = fresh(),
    S = g.state,
    D = g.derived,
    R = g.rares,
    { each, need, worth } = X.GOLD,
    near = (a, b) => Math.abs(a / b - 1) < 1e-9,
    asked = [],
    done = [];
  g.on('gildable', p => asked.push(p)).on('gilded', p => done.push(p));
  S.toads.common = 40;
  S.life.metas = 3;
  S.life.caught = 100;
  // the golden toads come out of the sky: ten with the Moon and with every planet, twenty with the Sun, and then there are a hundred
  let eaten = 0;
  while (S.golden < need) {
    ok(!g.gild() && !S.gild.lv, 'not with ' + S.golden);
    for (let i = 0; i < 40 && !g.meal(); i++) g.tick(1);
    S.run.made = g.moonW() * 1.01;
    while (!g.isReady()) S.run.stretch += 5, g.recalc();
    g.eat();
    eaten++;
    for (let i = 0; i < 8; i++) g.tick(0.25);
  }
  ok(eaten === 9 && S.golden === 100 && g.dark(), `the hundredth comes with the Sun: ${eaten}, ${S.golden}`);
  ok(asked.length === 1 && asked[0].n === 100 && asked[0].need === need && asked[0].lv === 0, 'somebody says so, once: ' + JSON.stringify(asked));
  g.recalc();
  ok(near(D.goldenBonus, 1 + need * each), 'and until then each of them is worth the same');
  S.golden += 42; // there may be more of them in a pond from before
  g.recalc();
  const was = D.goldenBonus,
    left = S.golden - need;
  ok(g.goldNeed() === 100 && g.gild() && S.golden === left && S.gild.lv === 1 && S.gild.m === need, 'exactly a hundred of them become one');
  ok(D.goldenBonus > was && near(D.goldenBonus, 1 + each * (left + worth * need)), 'which is worth more than they were');
  ok(done.length === 1 && done[0].n === need && done[0].lv === 1 && done[0].first === true, 'and the pond hears of it');
  ok(g.goldNeed() === 100 && !g.gild() && S.golden === left, 'the next hundred is a hundred');
  for (let i = 0; i < 40; i++) g.tick(0.25);
  ok(asked.length === 1 && S.ach.z3 === 1, 'nobody asks again, and there is a wart for it');
  // whatever there are of them, it is never worth less afterwards
  for (const n of [100, 101, 600, 3000, 1e5]) {
    const h = fresh();
    h.state.golden = n;
    for (let last = h.recalc().goldenBonus; h.gild(); last = h.derived.goldenBonus) ok(h.derived.goldenBonus > last, 'better every time: ' + n);
    ok(h.state.golden < h.goldNeed() && h.state.golden + h.state.gild.m === n, 'and nobody gets lost on the way: ' + n);
  }
  // it stays
  const golden = JSON.stringify([S.golden, S.gild]);
  S.cool = { 'giga.golden': 300 };
  g.gain(1e40);
  g.recalc();
  ok(g.metamorphose() && JSON.stringify([S.golden, S.gild]) === golden && R.abilities().some(q => q.key === 'giga.golden' && !q.left), 'it is there in the next life, and wide awake');
  g.hatch('you', 'garden');
  g.refund();
  ok(JSON.stringify([S.golden, S.gild]) === golden && near(g.recalc().goldenBonus, 1 + each * (left + worth * need)), 'and whoever gives the genes back does not lose it either');
  const again = s => TE.createGame(TE.loadText(TE.saveText(s)), 0);
  ok(JSON.stringify([again(S).state.golden, again(S).state.gild]) === golden, 'it can be put away and taken out again');
  // ponds from before, and ponds that have been through something
  const old = JSON.parse(JSON.stringify(S));
  delete old.gild;
  old.golden = 987;
  const o = again(old),
    heard = [];
  o.on('gildable', p => heard.push(p.n));
  for (let i = 0; i < 40; i++) o.tick(0.25);
  ok(o.state.gild.lv === 0 && o.state.gild.m === 0 && heard.join() === '987' && !o.rares.abilities().some(q => q.kind === 'golden'), 'whoever has hundreds of them already is told soon: ' + heard);
  const next = again(o.state);
  next.on('gildable', p => heard.push(p.n));
  for (let i = 0; i < 9; i++) next.tick(0.25);
  ok(heard.length === 2, 'and again the next time, if they have not been to look');
  next.state.gild.told = 1;
  const last = again(next.state);
  last.on('gildable', p => heard.push(p.n));
  for (let i = 0; i < 9; i++) last.tick(0.25);
  ok(heard.length === 2 && last.gild() && last.state.golden === 887, 'and not once they have');
  last.tick(1);
  last.tick(1);
  ok(heard.length === 3 && heard[2] === 887, 'and there is another hundred of them: ' + heard);
  while (last.gild());
  last.tick(1);
  last.tick(1);
  ok(heard.length === 3 && last.state.golden === 87 && last.state.gild.lv === 9 && last.state.gild.m === 900, 'and in the end there are not');
  for (const gild of [null, 5, 'one', [], { lv: 'x', m: null }, { lv: -3, m: -100 }, { lv: 1 }, { lv: 1.7, m: NaN }, { lv: 2, m: 1 }, { lv: 1e9, m: 1e400 }])
    for (const n of [142, -5, 'many', 12.5]) {
      const h = TE.createGame({ ...JSON.parse(JSON.stringify(S)), gild, golden: n }, 0),
        q = h.state.gild;
      for (let i = 0; i < 9; i++) h.tick(0.25);
      ok(q.lv >= 0 && q.lv === Math.floor(q.lv) && q.m >= q.lv * need && h.state.golden >= 0 && h.state.golden === Math.floor(h.state.golden) && h.derived.goldenBonus >= 1 && isFinite(h.derived.income), 'a damaged one can be played: ' + JSON.stringify([gild, n, q]));
    }
}
// What it can do: all flies count three times for a while, and everybody else is awake again.
{
  const g = fresh(),
    S = g.state,
    D = g.derived,
    R = g.rares,
    one = { n: 1000, m: 500, o: 100, k: 3, lv: 1 },
    woken = [],
    near = (a, b) => Math.abs(a / b - 1) < 1e-9,
    q = () => R.abilities().find(q => q.key === 'giga.golden');
  S.toads.common = 60;
  S.time = 0.3;
  S.life.metas = 3;
  S.giga = { goliath: { ...one }, peeper: { ...one }, clawed: { ...one } };
  g.recalc();
  ok(!q() && !R.cast('giga.golden'), 'there is nobody to ask');
  S.golden = 250;
  g.gild();
  ok(q() && q().lv === 1 && !q().left && q().secs === 600 && R.abilities().length === 4, 'now there is');
  g.on('abilityReady', k => woken.push(k));
  R.cast('giga.goliath');
  R.cast('giga.peeper');
  const [flies, income] = [S.flies, g.recalc().income],
    t = R.cast('giga.golden');
  g.recalc();
  ok(t.done && S.flies === flies && !S.due && !R.open.length, 'it is over at once, and pays nothing by itself');
  ok(near(D.income, income * 3) && S.buffs.spring === 30, 'all flies count three times, for half a minute: ' + D.income / income);
  ok(woken.sort().join() === 'giga.goliath,giga.peeper' && Object.keys(S.cool).join() === 'giga.golden' && S.cool['giga.golden'] === 600, 'everybody else is awake again, and it is not: ' + JSON.stringify(S.cool));
  ok(!R.cast('giga.golden') && q().left === 600, 'so it has to have its rest');
  const c = R.cast('giga.clawed');
  ok(c.copied && c.q.row.id === 'peeper' && c.power === 2 && S.cool['giga.golden'] === 600 && S.buffs.spring === 30, 'the clawed frog does what was done before that');
  const h = TE.createGame(TE.loadText(TE.saveText(S)), 0);
  ok(h.state.cool['giga.golden'] === 600 && h.state.buffs.spring === 30 && !h.rares.cast('giga.golden'), 'also if the page is shut in the meantime');
  S.cool = { 'giga.golden': 600 };
  for (let i = 0; i < 124; i++) g.tick(0.25);
  ok(!S.buffs.spring && near(S.cool['giga.golden'], 569), 'and then it is an ordinary day: ' + S.cool['giga.golden']);
  S.life.secs += 99;
  ok(R.cast('giga.clawed').q.row.id === 'peeper', 'and still not');
  // nobody before it, so there is nothing to be done again
  const f = fresh();
  Object.assign(f.state, { golden: 100, giga: { clawed: { ...one } } });
  f.gild();
  f.rares.cast('giga.golden');
  const alone = f.rares.cast('giga.clawed');
  ok(!alone.copied && alone.q.row.id === 'clawed' && f.state.cool['giga.golden'] === 600 && f.state.buffs.spring === 30, 'it was the first thing anybody has ever done');
  // more of them climb on, and it lasts longer
  g.gild();
  S.cool = {};
  S.buffs = {};
  R.cast('giga.golden');
  g.recalc();
  ok(q().lv === 2 && S.buffs.spring === 40 && near(X.BUFF.spring.fx[0][2], 3) && q().does.includes(' 40 seconds'), 'ten seconds longer');
  // whoever has the instinct uses it as well, after the others
  X.GENES.push((X.GENE.power = { id: 'power', name: '', cost: 1, at: [9, 9], from: ['none'], fx: [['auto.power', '+', 1]], does: '', joke: '' }));
  S.genes.power = 1;
  S.cool = {};
  S.buffs = {};
  const casts = [];
  g.on('cast', t => t.auto && casts.push(t.key));
  g.recalc();
  for (let i = 0; i < 4000 && !casts.includes('giga.golden'); i++) g.tick(0.25);
  ok(casts.length > 1 && casts[casts.length - 1] === 'giga.golden', 'it wakes the others when they have had their turn: ' + casts);
  X.GENES.pop();
  delete X.GENE.power;
}
// And what is said about it is what it does.
{
  const read = f => fs.readFileSync(J(f), 'utf8'),
    { each, need, worth } = X.GOLD,
    P = X.SPRING,
    wart = X.ACH.find(a => a.id === 'z3'),
    plain = t => /^[A-Z].*\.$/.test(t) && !/!|—|undefined/.test(t);
  ok(need === 100 && X.MEALS.reduce((n, q) => n + q.gold, 0) === need && each === 0.05 && worth === 1.5, 'a hundred is a hundred, in the Guide, on the wart, on the pond and in the sky');
  ok(/hundred golden toads/.test(wart.how) && wart.after === 'z1' && X.ACH.some(a => a.id === wart.after), 'and nobody reads on a wart what comes after the Moon before there has been one');
  for (const lv of [1, 2, 5]) ok(plain(P.does(lv)) && P.does(lv).includes(` ${P.lasts(lv)} seconds`) && P.does(lv).length <= 125, 'can be read at a glance: ' + P.does(lv));
  ok(P.lasts(1) === 30 && P.lasts(2) === 40 && P.cool === 600 && P.cool <= 1e3, 'so long it lasts, and so long it rests');
  ok(X.BUFF[P.buff].name.includes('×' + X.BUFF[P.buff].fx[0][2]) && X.BUFF[P.buff].fx[0][0] === 'all' && /three times/.test(P.does(1)), 'three times is three times');
  ok(plain(P.aside) && P.aside.length <= 76, 'there is something to be said afterwards');
  ok(!X.ABILITY.golden && !X.TOAD.golden && ![...X.ABILITIES, ...X.UPGRADES, ...X.GENES, ...X.MEALS, ...X.PAIRS].some(q => q.name === P.name), 'it is not for sale, and nothing else is called that');
  const ui = read('ui.js');
  const cut = (a, b) => ui.slice(ui.indexOf(a), ui.indexOf(b, ui.indexOf(a))),
    shop = cut('function drawGold(', 'const goldNews'),
    leaf = cut('function goldLeaf()', 'function postcard(');
  ok(/g\.gild\(\)/.test(shop) && /S\.gild\.told = lv \+ 1/.test(shop) && /X\.GOLD/.test(shop) && !/\d\d+%/.test(shop), 'the golden toads are in the shop, with the button, and work their numbers out');
  ok(leaf.length > 100 && !/button|gild\(\)/.test(leaf), 'and in the Guide there is nothing to press');
  ok(/To get more golden toads, eat \$\{q\.the\}/.test(shop), 'whoever hangs up there next to them says where they come from');
  ok(![read('tales.js'), read('main.js')].some(t => /(button|like to)[^'`]*in the Guide/.test(t)), 'and nobody sends anybody to the Guide for it');
  // what the row says they bring is what the pond would go without
  {
    const g = fresh(),
      S = g.state;
    Object.assign(S.toads, { common: 60, peeper: 40, wood: 12, goliath: 9 });
    S.golden = 35;
    S.gild = { lv: 1, m: 100, told: 1 };
    const D = g.recalc() && g.derived,
      all = D.perSecAll,
      said = all * (1 - 1 / D.goldenBonus);
    ok(Math.abs(D.goldenBonus - 10.25) < 1e-9, 'every toad +925%: ' + D.goldenBonus);
    S.golden = 0;
    S.gild = { lv: 0, m: 0, told: 0 };
    g.recalc();
    ok(said > 0 && Math.abs((all - g.derived.perSecAll) / said - 1) < 1e-9, 'so much more a second is so much more a second');
  }
  ok(/your golden toads, /.test(read('main.js')) && /the giga golden frog, /.test(read('main.js')), 'whoever starts again is told that they stay');
}
// One name brings a drum machine. It plays under the song, and the song itself knows nothing about it.
{
  const read = f => fs.readFileSync(J(f), 'utf8'),
    song = read('audio.js'),
    beat = read('saucy.js'),
    names = read('names.js'),
    order = [...fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/src="js\/([\w-]+)\.js"/g)].map(m => m[1]);
  // and two hang a cape on you, whoever you are, each of its own cloth
  const cape = read('cape.js');
  for (const id of [...X.BODIES.map(b => b.id), 'common']) ok(new RegExp(`^    ${id}: \\{`, 'm').test(cape), 'there is a cape that fits: ' + id);
  ok(/michael: \['dark'/.test(names) && /jill: \['wizard'/.test(names) && /dark: \{ ink/.test(cape) && /wizard: \{ ink/.test(cape) && order.indexOf('cape') < order.indexOf('names') && order.indexOf('cape') > order.indexOf('paper-nest'), 'the scissors come before the cape, and the cape before the name');
  ok(/matte: \['monstera'/.test(names), 'and one that brings a plant');
  {
    // whatever somebody holds is cut out of paper, and painted for whoever is not
    const held = names.match(/const HELD = [\s\S]*?\n {2}\};/)[0].match(/\['\w+'/g).map(t => t.slice(2, -1)),
      cut = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'workshop/paper/out/drinks.json'), 'utf8')).things;
    ok(held.includes('latte') && /marcos: \['latte'/.test(names), 'one of them has a latte, with ice');
    ok(/natasha: \['clay'/.test(names) && /sam: \['bicycle'/.test(names), 'one has a ball of clay, and one a bicycle');
    ok(/daniela: \['camera'/.test(names) && /gustavo: \['gi'/.test(names), 'one has a camera, and one a suit for karate');
    for (const id of held) ok(cut['drink.' + id] && (id === 'negroni' || names.includes(`what === '${id}'`)), 'there is a picture of it: ' + id);
  }
  {
    // What you catch is known to the others by itself, and not by what it says, or it runs away from its own place in every frame and shakes (workshop/kit/steady.js looks at it in the pond)
    const page = read('paper-page.js');
    ok(/lines\.set\(own \|\| '~' \+ text/.test(page) && /k !== who && !q\.own && !q\.going/.test(page), 'a number does not make way for itself');
  }
  // The Moon's lids stay where they are, whatever comes near her: over the pond her eyes are half open, or she blinks.
  const face = read('paper-pond.js').match(/P\.face = [\s\S]*?\n {2}\};/)[0];
  ok(/eyes = \{ l: shut \|\| 'half', r: shut \|\| 'half' \};/.test(face) && !/wide|ajar|eyes\[|eyes\.[lr] =/.test(face), 'the Moon does not lift a lid for anybody');
  // and whatever comes after her has a look of its own, in the old one as well
  for (const { id } of X.MEALS) ok(new RegExp(`\\n +${id}: \\{`).test(read('planets.js')), 'it can be painted: ' + id);
  ok(X.ACH.some(a => a.id === 'e9') && /flags\.nap = 1/.test(read('main.js')), 'whoever catches the fly on their own nose has a wart for it');
  ok(order.indexOf('title') > order.indexOf('ui') && order.indexOf('title') < order.indexOf('main'), 'you are asleep before the clock starts');
  ok(/makeitsaucy: '/.test(names) && /saucy: TE\.names\.saucy\(S\.name\)/.test(read('band.js')), 'there is a name for it, and it lasts as long as you are called that');
  ok(order.indexOf('saucy') > order.indexOf('audio'), 'there is a song before there is anything under it');
  ok(/sauce: null/.test(song) && /\(A\.sauce && A\.sauce\([^)]*\)\) \|\| bus\.choir/.test(song), 'without it the frogs sing where they have always sung');
  ok(/if \(!A\.state\.saucy && !on\) return null;/.test(beat), 'and whoever is called something else hears nothing of it');
  ok(!/Math\.random|fetch\(|XMLHttp|new Audio\(/.test(beat), 'it takes no luck away from the pond, and fetches nothing');
  const bars = [...beat.match(/BARS = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  ok(bars.length === 16 && bars[15] === '-', 'sixteen bars, and nobody plays in the last of them');
  for (const l of bars) ok(l === '-' || (/^[kdchogpbswlavfr*]+$/.test(l) && new Set(l).size === l.length), 'a bar with somebody in it twice, or somebody unknown: ' + l);
  const ways = [...beat.matchAll(/^ {6}([kdchogp]): '([^']+)'/gm)];
  ok(ways.length === 14 && ways.every(m => m[2].length === 16), 'every bar of the drums has sixteen steps');
}
{
  const g = fresh();
  for (const q of X.SPECIALS) {
    const s = g.spawnSpecial(q.id);
    let r = null;
    for (let i = 0; i < 30 && !r; i++) r = g.catchSpecial(s.uid, true);
    ok(r && r.type === q.id, 'can be caught: ' + q.id);
    ok(isFinite(g.state.flies), q.id + ' keeps the numbers finite');
  }
  ok(g.state.hats.top, 'one of every odd fly gives the top hat');
}
{
  const g = fresh();
  g.spawnSpecial('gold');
  for (let i = 0; i < 400; i++) g.tick(0.1);
  ok(g.state.web.length === 1, 'Susan keeps what you miss');
  const f = g.state.flies;
  g.unwrap(0);
  ok(g.state.flies > f && !g.state.web.length, 'and gives it back');
}
{
  const g = fresh(),
    S = g.state;
  S.run.stretch = 98;
  S.run.made = S.life.made = 1e27;
  g.recalc();
  for (let i = 0; i < 4; i++) {
    S.flies = 1e60;
    g.buyStretch(5);
  }
  ok(g.derived.reach >= g.moonM() && g.derived.reach < g.moonM() * 1.4, 'you cannot stretch past the Moon');
  ok(!g.isReady() && !g.eat(), 'too light to pull');
  S.run.made = 7e27;
  ok(g.meal().id === 'moon' && g.isReady() && g.eat() === 10 && S.golden === 10, 'the Moon brings ten golden toads');
  ok(S.flags.moonless && !g.meal() && !g.derived.touching && S.course === 1 && S.meals.moon === 1, 'and the sky is empty');
}
// And after the Moon the rest of them, one after the other, and then what you are sitting on. (data.js, X.MEALS)
{
  const FACTS = { moon: [356e6, 407e6], venus: [38.2e9, 261e9], mars: [54.6e9, 401e9], mercury: [77.3e9, 222e9], jupiter: [588e9, 968e9], saturn: [1195e9, 1660e9], uranus: [2570e9, 3150e9], neptune: [4300e9, 4700e9], sun: [147e9, 152.1e9], earth: [0, 1] };
  ok(X.MEALS.map(q => q.id).join() === Object.keys(FACTS).join(), 'the nearest first, then the Sun, then the Earth');
  for (const q of X.MEALS) {
    ok(q.m >= FACTS[q.id][0] && q.m <= FACTS[q.id][1], 'it has been as far away as that: ' + q.id);
    ok(q.fx.length && q.tag && /\.$/.test(q.does) && q.tag.length < 45, 'it does something for good: ' + q.id);
    for (const t of [q.does, q.come, q.touch, q.eaten, q.act && q.act.say, ...(q.taps || [])]) ok(!t || (/^[A-Z].*\.$/.test(t) && !/!|—|undefined/.test(t) && t.length < 150), 'can be said: ' + t);
    ok(q.id === 'moon' || (q.come && q.touch && q.taps.length === 4), 'there is something to be said about it: ' + q.id);
    ok(!q.act || X.ACT[q.act.id], 'and it can do what it does: ' + q.id);
  }
  // two things to lick on every leg of the way, at places where they have really been, and nobody hears of them before
  const legs = X.MEALS.slice(0, 8).map(q => q.m);
  for (let i = 0; i < 7; i++) ok(X.FAR.filter(m => m.m > legs[i] && m.m < legs[i + 1]).length === 2, 'two of them before ' + X.MEALS[i + 1].id);
  for (const m of X.FAR) ok(m.fx.length && /for good\.$/.test(m.does) && /\.$/.test(m.plaque) && !m.fly && /[.]$/.test(m.say), 'a landmark like the others: ' + m.id);

  const g = fresh(),
    S = g.state,
    D = g.derived,
    news = [],
    near = (a, b) => Math.abs(a / b - 1) < 1e-9,
    wait = n => {
      for (let i = 0; i < n; i++) g.tick(1);
    };
  S.toads.common = 60;
  S.life.metas = 3;
  S.life.caught = 100;
  g.on('arrives', q => news.push(q.id));
  for (const q of X.GENES.filter(q => q.after)) ok(!g.geneOpen(q), 'nobody sees that before the Moon: ' + q.id);
  let gold = 0;
  X.MEALS.forEach((q, i) => {
    if (q.id === 'earth') {
      wait(200);
      ok(!g.meal() && g.dark() && D.night && !news.includes('earth'), 'after the Sun it is dark, and the Earth can wait');
      ok(S.golden === 100 && g.gild() && S.golden === 0, 'until a hundred golden toads are one');
      wait(2);
    } else if (i) {
      ok(!g.meal() && S.flags.moonless, 'for a moment there is nobody up there');
      wait(X.ORBIT.gap + 2);
    }
    ok(g.meal() === q && (i ? news[news.length - 1] === q.id : !news.length), 'then somebody is: ' + q.id);
    ok(g.moonM() === q.m, 'and it is where it says');
    if (i) {
      ok(!g.isReady() && !g.eat(), 'holding on: ' + q.id);
      const w = [Math.log10(g.moonW())];
      for (let k = 1; k <= 4; k++) {
        S.life.secs = S.flung.at + (X.ORBIT.legs[i - 1].secs * k) / 4;
        w.push(Math.log10(g.moonW()));
        ok(w[k] < w[k - 1], 'less and less');
      }
      ok(w[0] - w[4] > 1 && !g.coming(), 'by a good deal: ' + q.id);
      S.life.secs += 1e6;
      ok(w[4] - Math.log10(g.moonW()) < 10 && Math.log10(g.moonW()) < w[4], 'and after that more slowly, and not for ever');
    }
    // the tongue: twelve stretches from one planet to the next, and no further than that
    S.flies = 1e300;
    const n = S.run.stretch;
    if (i && i < 8) ok(g.stretchesTo(q.m) >= 11 && g.stretchesTo(q.m) <= 13, `it is a dozen stretches to ${q.id}: ${g.stretchesTo(q.m)}`);
    const say = g.stretchesTo(q.m);
    for (let k = 0; k < 200 && D.reach < q.m; k++) {
      const next = D.further;
      g.buyStretch(1);
      ok(near(D.reach, next), 'it gets as far as it said');
    }
    ok(D.reach >= q.m && S.run.stretch - n === say, 'and it takes as many as it said: ' + q.id);
    if (i < 8) ok(!g.buyStretch(1) && D.reach < q.m * 1.3, 'nobody stretches past it: ' + q.id);
    else ok(g.buyStretch(1), 'nothing is in the way any more');
    ok(D.touching && S.flags.touch === i + 1, 'that is touching it');
    S.run.made = Math.max(S.run.made, g.moonW() * 1.01);
    const was = g.recalc().goldenBonus,
      before = JSON.stringify(q.fx.map(([k]) => D.x(k)));
    ok(g.isReady() && g.eat() === q.gold, 'it can be eaten: ' + q.id);
    gold += q.gold;
    ok(S.course === i + 1 && S.life.eclipses === i + 1 && S.meals[q.id] === 1 && JSON.stringify(q.fx.map(([k]) => D.x(k))) !== before && D.goldenBonus >= was && !g.eat(), 'once, and it does what it does: ' + q.id);
  });
  ok(gold === 100, 'a hundred golden toads in all');
  // what has been eaten does so in the next life as well. This is the last one of this galaxy
  ok(S.flags.adrift && !g.meal() && !g.upNext(), 'there is nothing left');
  const keep = JSON.stringify([S.meals, S.gild, S.golden, S.hats, S.ach, S.marks]),
    h = TE.createGame(TE.loadText(TE.saveText(S)), 0);
  ok(h.state.flags.adrift && !h.meal() && h.derived.x('spawn') === D.x('spawn'), 'he is still floating when the page is opened again');
  S.genes.gilt = 2;
  S.axo = 3;
  ok(g.enter() && !g.enter(), 'in he goes, once');
  g.hatch('you', 'garden');
  g.recalc();
  ok(S.galaxy === 1 && S.course === 0 && g.meal().id === 'moon' && near(g.moonW(), X.MOON_FLIES * X.DEEPER) && !g.isReady(), 'and there is a Moon');
  ok(S.flies < 1e4 && !S.axo && !Object.keys(S.genes).length && !S.spawn && S.run.stretch === 0 && JSON.stringify([S.meals, S.gild, S.golden, S.hats, S.ach, S.marks]) === keep, 'with what he is, and without what he had');
  S.run.made = g.moonW() * 2;
  S.flies = 1e300;
  while (D.reach < g.moonM()) g.buyStretch(1);
  ok(g.eat() === 10 && S.meals.moon === 2 && S.life.eclipses === 11, 'it can all be done again');
  S.life.made = 1e60;
  ok(g.recalc().spawnNow > 0, 'and there is spawn in it');

  // Ponds from when the Moon was put back every time. Nothing may be lost on the way.
  for (const [eclipses, golden, out] of [[1, 5, 0], [1, 5, 1], [9, 142, 0], [20, 30, 1]]) {
    const o = JSON.parse(JSON.stringify(fresh().state));
    for (const k of ['course', 'meals', 'galaxy', 'moons']) delete o[k];
    Object.assign(o, { moonType: 'honey', golden, flung: { at: 100, m: 14, w: 40 } });
    Object.assign(o.life, { eclipses, metas: 20, secs: 5e4, made: 1e40 });
    Object.assign(o.flags, { moonless: out, touch: eclipses + 1 });
    Object.assign(o.marks, { moon: 1, sun: 1 });
    o.run = { ...o.run, stretch: 130, made: 1e36, marks: 22 };
    const n = TE.createGame(o, 0),
      N = n.state,
      got = [];
    ok(N.course === 1 && N.meals.moon === 1 && N.moons === eclipses - 1 && N.golden >= Math.max(10, golden) && N.life.eclipses === eclipses && N.moonType === undefined, 'she has been eaten once and for all: ' + [eclipses, golden]);
    ok(n.derived.moonBonus === Math.pow(1.5, eclipses - 1) && n.derived.x('all') >= 3, 'and every other time still counts');
    n.on('arrives', q => got.push(q.id));
    for (let i = 0; i < 40; i++) n.tick(1);
    ok(got.join() === 'venus' && n.meal().id === 'venus' && !n.isReady() && Math.log10(n.moonW()) > 40, 'and Venus turns up, and holds on: ' + got);
    ok(N.marks.webb && N.run.marks <= n.ladder.length, 'whatever he can reach by now he has licked');
    const again = TE.createGame(TE.loadText(TE.saveText(N)), 0);
    ok(again.state.course === 1 && again.state.moons === eclipses - 1 && again.state.golden === N.golden, 'and only once');
  }
  for (const [k, v] of [['course', -3], ['course', 'x'], ['course', 99], ['meals', null], ['meals', { venus: 'x', nobody: 4 }], ['galaxy', 1e400], ['moons', -1], ['flung', { at: 'x', m: NaN, w: -4 }], ['flung', { at: 1e400, m: 1e9, w: 1e9 }], ['flung', 5]]) {
    const n = TE.createGame({ ...JSON.parse(JSON.stringify(S)), [k]: v }, 0);
    for (let i = 0; i < 40; i++) n.tick(1);
    ok(isFinite(n.moonM()) && isFinite(n.moonW()) && n.moonW() > 1e25 && isFinite(n.derived.income) && isFinite(n.stretchCost()), 'a damaged one can be played: ' + k + ' ' + JSON.stringify(v));
  }
}

// 4. Watching and not watching pay the same, as the game promises.
{
  const mk = () => {
    seed = 99;
    const g = fresh(),
      S = g.state;
    g.gain(1e7);
    Object.assign(S.toads, { common: 30, peeper: 25, redeye: 12, bullfrog: 8, dart: 5, wood: 6, surinam: 3 });
    S.flags.night = 1;
    S.time = 0.33;
    S.quiet = 999;
    g.recalc();
    return g;
  };
  const a = mk(),
    b = mk();
  for (let i = 0; i < 36000; i++) a.tick(0.1);
  b.away(3600);
  const A = a.state.run.made,
    Bm = b.state.run.made,
    d = Math.abs(A / Bm - 1);
  ok(d < 0.12, `an hour watched ${A.toExponential(3)}, an hour away ${Bm.toExponential(3)}`);
}

// 5. Saves survive, and damaged ones are refused rather than half-loaded.
{
  const g = fresh();
  g.gain(123456);
  g.state.name = 'Größe 🐸';
  const t = TE.saveText(g.state),
    h = TE.createGame(TE.loadText(t), 0);
  ok(JSON.stringify(h.state) === JSON.stringify(g.state), 'a save comes back identical');
  for (const junk of [
    '',
    'hello',
    'TOAD1.',
    'TOAD1.e30=',
    t.slice(0, 50),
    'TOAD1.' + Buffer.from('{"v":1,"life":{},"run":{},"toads":{},"flies":null}').toString('base64')
  ]) {
    let threw = false;
    try {
      TE.loadText(junk);
    } catch (e) {
      threw = true;
    }
    ok(threw, 'refuses: ' + junk.slice(0, 24));
  }
  // How much is written (Settings): it goes with the pond, and what nobody has heard of is all of it.
  for (const k of [0, 1, 2]) {
    g.state.set.words = k;
    const { set } = TE.createGame(TE.loadText(TE.saveText(g.state)), 0).state;
    ok(set.words === k && TE.wordy(set) === k, `the words on the pond are ${k}, and still are after a save`);
  }
  for (const junk of [undefined, null, 3, -1, 1.5, NaN, '1', 'few', true, {}]) ok(TE.wordy({ words: junk }) === 0, 'and then everything is written: ' + junk);
  ok(TE.wordy() === 0 && TE.wordy({}) === 0, 'an old pond says everything');
  delete g.state.set.words;
  const words = fs.readFileSync(path.join(__dirname, '..', 'css', 'words.css'), 'utf8'),
    sheets = [...fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/href="css\/(\w+)\.css"/g)].map(m => m[1]);
  ok(sheets.pop() === 'words', 'css/words.css has the last word');
  for (const [, px] of words.matchAll(/font(?:-size)?:[^;]*?([\d.]+)px/g)) ok(px >= 11, `small is not too small to be read: ${px} px`);
  const old = JSON.parse(JSON.stringify(g.state));
  delete old.web;
  delete old.act;
  delete old.golden;
  ok(TE.createGame(old, 0).state.web.length === 0, 'an older save gets the new parts');
}
{
  const g = TE.createGame(null, 0),
    S = g.state;
  S.flies = 1e300;
  S.run.made = 1e300;
  for (const q of X.TOADS) S.toads[q.id] = 900;
  S.run.stretch = 300;
  S.axo = 60;
  g.recalc();
  ok(isFinite(g.derived.income) && isFinite(g.derived.click), 'very late numbers stay finite: ' + g.derived.income);
}
for (const v of [0, 0.4, 7, 999, 1e5, 999999, 1e6, 9.99e8, 1e33, 1e60, Infinity])
  ok(typeof TE.fmt(v) === 'string' && TE.words(v).length === 2 && !/NaN|undefined/.test(TE.fmt(v) + TE.words(v)), 'can say ' + v);
// The sound. It runs without any sound as well, which is how it is checked.
{
  for (const f of ['audio', 'sounds']) require(J(f + '.js'));
  const A = TE.audio,
    K = A.kit;
  for (const f of [() => A.start(), () => A.sfx('lick'), () => A.duck(0.2, 1), () => A.hold(1), () => A.lid(700), () => A.solo('common'), () => A.pause(true)]) f();
  ok(!A.on && A.ctx === null, 'without anything to play on, nothing is played, and nothing breaks');
  const b = A.next(0.08);
  ok(b.wait >= 0.08 && b.wait < 0.3 && b.k >= 0 && b.k < 16, 'and there is still a beat: ' + JSON.stringify(b));
  for (const p of X.PONDS) {
    const P = A.PLACES[p.id];
    ok(P && A.CALLERS[p.id], p.id + ' has a sound of its own');
    if (!P) continue;
    ok(P.day.length === 5 && P.night.length === 5 && P.bars.every(q => q.length === 8), p.id + ' has five notes by day, five by night, and eight bars');
    for (const night of [0, 1]) {
      A.place(p.id);
      A.state.night = night;
      const s = night ? P.night : P.day,
        fits = semi => s.includes(((Math.round(semi) % 12) + 12) % 12);
      for (let d = -5; d < 20; d++) ok(fits(K.degree(d)) && (!d || K.degree(d) > K.degree(d - 1)), `${p.id}: note ${d} is one of its notes`);
      for (let i = 0; i < 24; i++) ok(fits(12 * Math.log2(K.hz(i) / K.hz(0))), `${p.id}: hz(${i}) is in tune`);
      const [one, , five] = K.triad();
      ok(K.degree(five) - K.degree(one) === 7, p.id + ' has a chord to come home to');
    }
  }
  A.place('garden');
  A.state.night = 0;
  for (const t of X.TOADS) {
    ok(A.PARTS[t.id] && A.VOICES[t.id], t.id + ' has a voice and a part');
    ok(A.SOLO[t.id] && A.SOLO[t.id][0].length === 16, t.id + ' gets a bar to itself');
  }
  for (const id in A.PARTS) for (const q of A.PARTS[id].pat) ok(/^[xo.]{16}$/.test(q), id + ' sings sixteen sixteenths: ' + q);
  ok(A.FORM.length === 16 && A.FORM.filter(q => !q).length === 1, 'once in sixteen bars nobody says anything');
  for (const q of X.SPECIALS) ok(A.ODD[q.id] && A.ODD[q.id].ask && A.ODD[q.id].got, q.id + ' has a question and an answer');
  const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').match(/src="js\/[^"]+"/g);
  for (const q of new Set(page)) ok(page.indexOf(q) === page.lastIndexOf(q), 'nobody is on the page twice: ' + q);
  ok(A.WORDS.map(w => w.say).join('') === 'BREKEKEKEXKOAXKOAX', 'the croak says what it says');
  for (const id in A.CEILING) ok(id === 'other' || A.SFX[id], 'a ceiling for something that makes a sound: ' + id);
  // every sound that anybody asks for by name is there
  const all = fs.readdirSync(path.join(__dirname, '..', 'js')).map(f => fs.readFileSync(J(f), 'utf8')).join('\n');
  for (const m of all.matchAll(/(?:audio|A)\.sfx\('([a-z]+)'/g)) ok(A.SFX[m[1]] || all.includes(m[1] + '(d, t') || all.includes(m[1] + ': (d, t') || all.includes('SFX.' + m[1] + ' ='), 'there is a sound called ' + m[1]);
}
// 6. Things that were once wrong, and are not to be wrong again.
// No file has two functions of the same name side by side. The second would win, and nobody would say a word.
for (const f of fs.readdirSync(path.join(__dirname, '..', 'js'))) {
  const names = [...fs.readFileSync(J(f), 'utf8').matchAll(/^ {2}(?:async )?function (\w+)\(/gm)].map(m => m[1]),
    twice = names.filter((q, i) => names.indexOf(q) !== i);
  ok(!twice.length, `${f} has two of these: ${twice.join(', ')}`);
}
{
  const g = fresh(),
    S = g.state;
  S.up.stork = 1;
  for (const id of ['common', 'peeper', 'redeye', 'bullfrog']) S.toads[id] = 27;
  S.toads.dart = 60;
  g.recalc();
  g.away(12 * 3600);
  ok(['common', 'peeper', 'redeye', 'bullfrog'].every(id => S.toads[id] >= 25) && S.toads.dart >= 50, 'the stork never costs you a doubling');
  const r = g.away(3600);
  ok('eaten' in r, 'and what he ate is on the card');
}
{
  const g = fresh(),
    S = g.state;
  g.spawnSpecial('gold');
  S.buffs = { horse: 25, fire: 5 };
  g.recalc();
  g.away(9);
  ok(S.buffs.horse > 14 && S.buffs.horse < 17 && !S.buffs.fire, 'an effect goes on while you look at something else');
  ok(S.web.length === 1 && S.web[0].type === 'gold', 'and Susan keeps the odd fly');
  g.away(7200);
  ok(!Object.keys(S.buffs).length, 'but not all night');
}
{
  const g = fresh(),
    S = g.state;
  const heard = {};
  for (const e of ['croak', 'rain', 'milestone', 'upgrade']) g.on(e, () => (heard[e] = (heard[e] || 0) + 1));
  S.genes.croakbuy = 1;
  S.life.caught = 100;
  S.flags.night = 1;
  S.toads.common = 40;
  g.recalc();
  g.away(8 * 3600);
  ok(!Object.keys(heard).length, 'a night away is not heard all at once: ' + JSON.stringify(heard));
}
{
  const g = fresh(),
    S = g.state;
  S.life.made = 1e14;
  S.genes.hat1 = 1;
  S.flags.egg = 1; // hats are put on in the egg
  g.giveHat('top');
  g.wear('top', true);
  g.recalc();
  const a = g.derived.spawnNow;
  g.giveHat('boot');
  g.recalc();
  const b = g.derived.spawnNow;
  ok(b > a, 'the boot works without being worn');
  g.wear('top', false);
  g.wear('boot', true);
  g.recalc();
  ok(g.derived.spawnNow === b, 'and no better on your head');
}
{
  const g = fresh(),
    S = g.state;
  S.body = 'surinam';
  S.life.caught = 500;
  S.run.made = S.life.made = 1e12;
  S.toads.common = 50;
  g.recalc();
  ok(!g.upgradesOpen().some(u => u.who === 'you' && u.id !== 'tesla'), 'nobody without a tongue is sold anything for it');
  ok(g.derived.reflexRate === 0, 'or told that it is catching');
  S.genes.bodies = 1;
  S.flags.egg = 1;
  g.refund();
  ok(S.body === 'you' && S.pond === 'garden', 'giving the genes back gives back what they let you choose');
}
{
  const g = fresh(),
    S = g.state;
  Object.assign(S.toads, { common: 120, peeper: 80, redeye: 60, bullfrog: 40, dart: 30 });
  S.life.caught = 500;
  S.run.made = S.life.made = 5e6;
  for (const id of ['spit1', 'eyes', 'share1']) S.up[id] = 1;
  g.recalc();
  const a = g.derived.click;
  S.up.blink = 1;
  g.recalc();
  ok(Math.abs(g.derived.click / a - 1.5) < 0.01, 'quicker than a blink does what it says');
}
{
  const T = TE.text,
    seats = eval(
      '(' +
        (t => t.slice(t.indexOf('const SEATS = ') + 14, t.indexOf('};', t.indexOf('const SEATS = ')) + 1))(fs.readFileSync(J('scene.js'), 'utf8')) +
        ')'
    ),
    all = [];
  for (const id in seats) seats[id].forEach((_, i) => all.push((T.NAMES[id] || [])[i]));
  ok(all.every(Boolean) && new Set(all).size === all.length, 'everybody in the pond has a name of their own');
  ok(T.NAMES.common[0] === 'Gerald', 'and the first is Gerald');
}
// Everything you can lick has something behind it in the glass, a way up it, and a place of its own on the bank.
{
  require(J('art.js'));
  require(J('views.js'));
  const text = fs.readFileSync(J('scene.js'), 'utf8'),
    from = text.indexOf('const SPOTS = '),
    spots = eval(text.slice(from + 14, text.indexOf(';', from))),
    on = (p, r = 20) => p.length === 2 && p.every(v => isFinite(v) && Math.abs(v) <= r);
  ok(spots.length >= X.MARKS.filter(m => m.id !== 'moon').length, 'there is room on the far bank for all of it');
  ok(new Set(spots.map(p => p[0])).size === spots.length && spots.every(p => p[0] > 0 && p[0] < 1 && [0, 1, 2].includes(p[1])), 'and nothing stands in the same place');
  for (const m of X.MARKS.concat(X.FAR, X.BEYOND)) {
    if (m.id === 'eyebrow' || m.id === 'moon') continue; // your own face, and the ending
    const v = TE.views.V[m.id];
    ok(v && typeof v.back === 'function' && v.at.length === 3 && v.lick.length === 3 && v.lick.every(p => on(p)), 'can be licked: ' + m.id);
    ok(v && (X.MARKS.includes(m) ? on(v.fly) : !v.fly), 'the fly has been there, or has not: ' + m.id);
  }
}
{
  const T = TE.text;
  for (const c of T.CARDS) ok(X.MARK[c.at], 'the fly writes from somewhere real: ' + c.at);
  ok(
    T.CARDS.some(c => c.at === 'moon'),
    'and its last letter exists'
  );
}
// The genes: what they cost up to 150 spawn is what it says in their rows, after that every step is dearer than the one before, and it never goes down.
{
  const g = fresh(),
    S = g.state,
    all = X.GENES.flatMap(q => Array.from({ length: q.max || 1 }, (_, i) => [q.cost * Math.pow(q.grow || 1, i), g.geneCost(q, i)])).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < all.length; i++) {
    const [was, is] = all[i];
    ok(was <= 150 ? is === Math.ceil(was) : is > was * 1.2, `a gene of ${was} costs ${is}`);
    if (i) ok(is >= all[i - 1][1], 'and the next one is not cheaper');
  }
  ok(g.genesKept(), 'nobody has any yet');
  for (const q of X.GENES) S.genes[q.id] = q.max || 1;
  S.laid = 4e6;
  ok(!g.genesKept(), 'who has all of them from before could not buy them again');
  S.laid = 1e14;
  ok(g.genesKept(), 'and with enough spawn one could');
}
{
  const g = fresh(),
    S = g.state,
    w = g.moonW();
  S.life.eclipses = S.course = 1;
  S.flung.at = 0;
  g.recalc();
  ok(g.moonW() / w >= 50, 'the second one takes a good deal more than the first');
}

{
  const T = TE.text;
  for (const k in T.DAYS) {
    const [m, d] = k.split('-').map(Number);
    ok(m >= 1 && m <= 12 && d >= 1 && d <= new Date(2028, m, 0).getDate() && k.length === 5, 'a real day: ' + k);
    ok(T.DAYS[k].length <= 84, 'short enough for a phone: ' + T.DAYS[k]);
  }
}
// One croak is one croak, however much it sets off. And whatever you have eaten can be seen.
{
  const g = fresh(),
    S = g.state,
    heard = [];
  Object.assign(S.toads, { common: 20, wood: 5, spadefoot: 2 });
  S.up.croak1 = S.up.croak4 = 1;
  g.recalc();
  S.ice = 5000;
  for (const e of ['croak', 'thaw', 'buff']) g.on(e, p => heard.push([e, p]));
  const f0 = S.flies;
  ok(g.croak() && !g.croak(), 'one croak, and then a rest');
  const c = heard.filter(h => h[0] === 'croak').map(h => h[1]);
  ok(c.length === 1 && !heard.some(h => h[0] === 'thaw'), 'a croak that thaws the ice is announced once: ' + heard.map(h => h[0]));
  ok(c[0].cold === 5000 && S.flies === f0 + c[0].n + 5000 && S.life.thaws === 1, 'and what was in the ice is paid, once');
  ok(c[0].auto === false && S.buffs.awake > 0, 'you did that, and it woke somebody');
  S.croak = 0;
  S.genes.croakbuy = 1;
  g.recalc();
  for (let i = 0; i < 8; i++) g.tick(0.1);
  const d = heard.filter(h => h[0] === 'croak').map(h => h[1]);
  ok(d.length === 2 && d[1].auto === true, 'and it knows when nobody pressed anything');
}
{
  const src = fs.readFileSync(J('powers.js'), 'utf8'),
    show = src.slice(src.indexOf('const SHOW = {'), src.indexOf('function stepPowers'));
  for (const b of X.BUFFS.filter(b => !b.by)) ok(new RegExp('\\n    ' + b.id + ': \\{').test(show), 'there is something to see when you have eaten this: ' + b.id);
  const g = fresh();
  ok(g.catchString([0, 2, 2, 1]).over === 2, 'the ones that were upside down are counted');
}
// The words about the rares: everybody can be described, everybody has a name, and whatever is said is so.
const dice = seed; // whoever is checked after this has the same luck as before
{
  const T = TE.text,
    C = X.CALLED,
    pond = Object.values(T.NAMES).flat().concat('Susan'),
    genes = Object.entries(X.GENOME).flatMap(([k, l]) => l.slice(1).map(q => ({ key: k + '.' + q[0], row: q }))),
    seconds = Object.entries(C).filter(([k]) => k !== 'first'),
    longest = l => Math.max(...l.map(q => q.length)),
    plain = t => /^[A-Z0-9]/.test(t) && /[.]$/.test(t) && !/[a-z][A-Z]| {2}|undefined|NaN/.test(t);
  for (const { key, row } of genes) {
    ok(row[2] && row[3] && row[2] !== row[3] && !/^a little (a|of a) /.test(row[3]), `${key} is something in words, and something else if there is only a little of it`);
    ok(X.FACTS[key] && plain(X.FACTS[key]) && X.FACTS[key].length <= 150, `somebody has it in real life, and it is not a long story: ${key} ${(X.FACTS[key] || '').length}`);
    ok((C[key] || []).length >= 3, 'somebody can be called after it: ' + key);
  }
  for (const q of X.ELEMENTS) ok(plain(X.FACTS[q.id]) && X.FACTS[q.id].length <= 150 && C[q.id].length >= 6, 'and after what is in the blood: ' + q.id);
  for (const k in X.FACTS) ok(X.ELEMENT[k] || genes.some(q => q.key === k), 'it is known who has this, but nobody can have it: ' + k);
  ok(C.first.length >= 120 && new Set(C.first).size === C.first.length, 'there are enough first names, and no two of them the same: ' + C.first.length);
  for (const n of C.first) ok(!pond.includes(n) && !/\s/.test(n), 'there is one of them in the pond already: ' + n);
  for (const [k, l] of seconds) {
    ok(k === 'any' || X.ELEMENT[k] || X.KNACK[k] || genes.some(q => q.key === k), 'nobody is ever called after this: ' + k);
    ok(longest(C.first) + 1 + longest(l) <= 34, `a name for ${k} is cut off: ${longest(C.first) + 1 + longest(l)}`);
  }
  for (const q of X.KNACKS) {
    ok((C[q.id] || []).length >= 4, 'somebody can be called after being ' + q.name.toLowerCase());
    for (let l = 1; l <= 5; l++) {
      const t = q.does(l),
        [[, op, v]] = q.fx(l),
        said = +(t.match(/([\d.]+)%/) || t.match(/([\d.]+)/) || [0, 0])[1],
        is = op === 'x' ? Math.abs(v - 1) * 100 : q.id === 'lucky' ? (Math.pow(2, v) - 1) * 100 : q.id === 'greasy' ? (v / 34) * 100 : /%/.test(t) ? v * 100 : v;
      ok(plain(t) && t.length <= 110, `${q.id} ${l}: ${t}`);
      ok(Math.abs(said - is) <= 0.51, `${q.id} ${l} says ${said} and is ${is.toFixed(2)}`);
    }
  }
  // no two things on the buttons and in the shop have the same name
  const elsewhere = [...X.UPGRADES, ...X.GENES, ...X.MEALS, ...X.PAIRS].map(q => q.name.toLowerCase()),
    blends = Object.entries(X.BLENDS).flatMap(([a, l]) => Object.entries(l).map(([b, name]) => ({ a, b, name }))),
    names = [...X.ABILITIES, ...blends].map(q => q.name.toLowerCase());
  ok(blends.length === 36 && new Set(names).size === 50, 'fifty things that can be done, and each has a name of its own');
  for (const n of names) ok(!elsewhere.includes(n), 'something in the shop is called that as well: ' + n);
  for (const q of X.ABILITIES) ok(plain(q.does) && plain(q.aside) && q.aside.length <= 76 && (!q.best || plain(X.WHEN[q.best])), q.id + ' can be explained, and talked about');
  for (const { a, b } of blends) ok(plain(X.ASIDES[a][b]) && X.ASIDES[a][b].length <= 76, `there is something to be said about ${a} and ${b}`);
  for (const l of [X.VERBS, X.MODS]) for (const k in l) ok(plain(l[k].does) && l[k].does.length <= 125, 'can be read at a glance: ' + l[k].does);
}
{
  // In words: nothing is said twice, nothing is left out, and one that is like all the others is not described at all.
  const R = TE.rares,
    look = o => Object.assign({ z: [0.5, 0.5], s: 1, c: ['wild', 'wild'], p: ['plain', 'plain'], a: ['none', 'none'], x: ['usual', 'usual'], e: ['usual', 'usual'] }, o),
    say = o => R.words(look(o)).join('; ');
  ok(say({}) === '' && !R.facts(look({})).length, 'there is nothing to be said about somebody who is like all the others');
  ok(say({ p: ['netted', 'netted'], c: ['blue', 'wild'] }) === 'a net pattern; a touch of blue', 'the most striking first: ' + say({ p: ['netted', 'netted'], c: ['blue', 'wild'] }));
  ok(say({ c: ['blue', 'blue'], a: ['flanks', 'flanks'] }) === 'blue', 'if all of it is blue, so are its sides');
  ok(say({ c: ['albino', 'albino'], e: ['copper', 'copper'] }) === 'cream with pink eyes', 'an albino has the eyes of an albino');
  ok(say({ c: ['ghost', 'ghost'], e: ['copper', 'copper'] }) === 'white all over; copper eyes', 'nobody has two pairs of eyes');
  ok(R.words(look({ c: ['blue', 'wild'], x: ['hairy', 'hairy'] }), true).join() === 'something like hair', 'and what can be seen from across the pond');
  ok(R.facts(look({ x: ['hairy', 'hairy'], c: ['blue', 'wild'] })).length === 1, 'who has it in real life is only told of what shows in full');
}
{
  // What there has been is written down, by name, and stays there when they go.
  const g = fresh(),
    S = g.state,
    R = g.rares,
    r = Object.assign(R.make(3, 'dart'), { e: ['storm', 'moon'] });
  r.l = { z: [0.5, 0.5], s: 1, c: ['blue', 'blue'], p: ['plain', 'netted'], a: ['none', 'none'], x: ['usual', 'usual'], e: ['usual', 'usual'] };
  R.join(r);
  const A = S.life.seen;
  ok(A['c.blue'] === 'dart' && A['p.netted'] === '' && A['k.dart'] === 4 && A['t.3'] === 1 && A.storm === 1 && A.moon === 1 && A['storm+moon'] === 1, 'what there has been: ' + JSON.stringify(A));
  const q = Object.assign(R.make(1, 'dart'), { e: ['storm'], l: { ...r.l, c: ['wild', 'blue'], p: ['netted', 'netted'] } });
  R.join(q);
  ok(A['c.blue'] === 'dart' && A['p.netted'] === 'dart' && A['k.dart'] === 4 && A['t.1'] === 1 && A.storm === 2, 'the best of each is remembered');
  const was = JSON.stringify(A);
  R.release(q.u);
  R.release(r.u);
  ok(!S.rares.length && JSON.stringify(S.life.seen) === was, 'also when they have gone');
  const old = JSON.parse(JSON.stringify(S));
  delete old.life.seen;
  old.rares = [r];
  ok(TE.createGame(old, 0).state.life.seen['c.blue'] === 'dart', 'and whoever was here before anybody wrote it down is written down as well');
}
{
  // The genes for boxes, eggs and armies do what they say.
  const with_ = (genes, fn) => {
      const g = fresh(),
        S = g.state;
      S.life.metas = 1;
      Object.assign(S.genes, genes);
      g.recalc();
      return fn(g, S, g.rares, g.derived);
    },
    plain = with_({}, (g, S, R, D) => [D.boxRoom, D.nests, D.leadSlots, R.need('common'), R.luck(0)]),
    all = with_({ boxes: 3, nests: 2, seats: 2, quorum: 1, shake: 1 }, (g, S, R, D) => [D.boxRoom, D.nests, D.leadSlots, R.need('common'), R.luck(0)]);
  ok(all[0] === plain[0] + 3 && all[1] === plain[1] + 2 && all[2] === plain[2] + 2 && all[3] === plain[3] * 0.8, 'more room for all of them: ' + all);
  ok(Math.abs(Math.pow(2, all[4] - plain[4]) - 1.2) < 1e-9, 'a good shake is worth 20% more flies');
  with_({ stays: 1 }, (g, S, R) => {
    S.toads.common = S.toads.peeper = 600;
    g.recalc();
    R.merge('common');
    R.merge('peeper');
    g.gain(1e12);
    g.recalc();
    g.metamorphose();
    ok(Object.keys(S.giga).length === 1 && S.giga[Object.keys(S.giga)[0]].lv === 1, 'one of them comes with you, and it is a small one: ' + JSON.stringify(S.giga));
  });
  with_({ timing: 1 }, (g, S) => {
    const casts = [];
    g.on('cast', t => casts.push(t.auto));
    S.giga.common = { n: 1000, m: 500, o: 0, k: 0, lv: 1 };
    g.recalc();
    S.auto.power = 0;
    for (let i = 0; i < 4000; i++) g.tick(0.1);
    ok(!casts.length, 'the instinct can be switched off');
    S.auto.power = 1;
    for (let i = 0; i < 9000 && !casts.length; i++) g.tick(0.1);
    ok(casts.length === 1 && casts[0] === true, 'and on again');
  });
  // an army that is ready when nobody is looking
  const g = fresh(),
    S = g.state;
  S.toads.common = 499;
  S.free.common = 1;
  S.quiet = 99;
  g.recalc();
  g.away(120);
  ok(S.life.asleep === 1, 'they managed without you');
}
{
  // The narrator. He is on the page, where nothing can be checked, but his lines can be read: there is one for everybody, and each part of it
  // fits on a phone, which has room for two lines of about thirty letters between the buttons.
  const was = TE.scene;
  TE.scene = was || { join() {}, after() {}, taken: () => false, stage: {} };
  require(J('tales.js'));
  TE.scene = was;
  const T = TE.tales,
    m = 'Wilfred of the Grand Staircase',
    k = 'red-eyed tree frogs',
    how = { lids: ['Three'], away: ['Three'], army: ['1,120', k], awayArmy: ['1,120', k], goal: ['one'], gold: ['142'], goldMore: ['508'] },
    said = [...Object.entries(T.SAY).map(([id, q]) => (typeof q === 'function' ? q(...(how[id] || [m, k])) : q)), ...T.TIER, ...T.MORE.map(q => q('1,120', k)), ...T.GONE.map(q => q('Wilfred')), ...Object.values(T.HUNDRED), ...Object.values(T.GIGA).map(q => q('1,120'))];
  for (const q of X.ABILITIES) ok(T.HUNDRED[q.id] && T.GIGA[q.id], 'there is something to be said when there are a hundred of them, and when there is one: ' + q.id);
  ok(T.TIER.length === X.TIERS.length, 'and the first time for everybody, however rare');
  ok(new Set(said).size === said.length, 'he does not say the same thing twice');
  for (const t of said) {
    ok(/^[A-Z0-9]/.test(t) && /[.]$/.test(t) && !/undefined|function|=>/.test(t), 'a whole sentence: ' + t);
    for (const s of t.split(/(?<=[.?]) /)) ok(s.length <= 78, `in one breath, on a phone: ${s.length} ${s}`);
  }
}
seed = dice;
// 7. The long lick, the full stomach and what comes of it.
{
  const g = fresh(),
    S = g.state;
  S.flags.bent = 1;
  S.life.caught = 100;
  g.gain(1e6);
  S.up.hold = S.up.bounce1 = 1;
  g.recalc();
  const D = g.derived;
  D.crit = 0;
  ok(D.room === X.ROOM + 2, 'every bounce makes room for two more on the tongue');
  const worth = n => {
    S.streak = { n: 0, left: 0 };
    return g.catchString(Array(n).fill(0)).n;
  };
  D.click = 1000;
  const tap = 1000,
    five = worth(5),
    seven = worth(7);
  ok(five > tap * 2 && five < tap * 5, 'five on one lick are worth a few taps, and not more than five: ' + five);
  ok(seven / 7 > five / 5, 'and the longer the lick, the more each of them is worth');
  const c0 = S.run.caught,
    r = g.catchString([0, 1, 2]);
  ok(S.run.caught === c0 + 3 && r.count === 3 && r.streak === S.streak.n, 'everything on the lick is counted, once');
  ok(S.life.bestLick === 7 && !r.best && g.catchString(Array(8).fill(0)).best, 'your best is remembered');
  ok(g.catchString([]) === null, 'an empty tongue catches nothing');
}
{
  // Whoever eats steadily burps about once a minute, however fast they are; and nobody loses a full stomach by going to the shop.
  const eat = (every, each) => {
    const g = fresh(),
      S = g.state;
    let burps = 0;
    S.flags.bent = 1;
    S.life.burps = 1;
    g.on('full', () => burps++);
    for (let t = 0; t < 300; t += every) {
      g.tick(every);
      for (let i = 0; i < each; i++) g.catchFly('fly', undefined, 0, i > 0);
    }
    return burps;
  };
  const slow = eat(0.5, 1),
    fast = eat(0.1, 4);
  ok(slow >= 4 && slow <= 8 && fast >= 4 && fast <= 8, `a slow thumb burps as often as a fast mouse: ${slow} and ${fast} in five minutes`);
  const g = fresh(),
    S = g.state;
  S.streak.full = 0.8;
  for (let i = 0; i < 50; i++) g.tick(0.1);
  ok(S.streak.full === 0.8, 'a full stomach waits while you are in the shop');
  for (let i = 0; i < 400; i++) g.tick(0.1);
  ok(S.streak.full === 0, 'but not for ever');
}
{
  const g = fresh(),
    S = g.state;
  let end = null;
  g.on('streakEnd', p => (end = p));
  S.streak = { n: 100, left: 0.05, sum: 1e6 };
  g.tick(0.1);
  ok(end && end.n === 100 && !end.pay, 'nobody burps before the one with the bent wing has been');
  S.flags.bent = 1;
  S.streak = { n: X.BURP_AT, left: 0.05, sum: X.BURP_AT };
  g.tick(0.1);
  ok(end.pay === 1, 'and a burp is never worth nothing');
  S.streak = { n: 100, left: 0.05, sum: 1e6 };
  const f0 = S.flies;
  g.tick(0.1);
  ok(end && end.n === 100 && end.pay > 0 && end.pay < 1e5 && S.flies >= f0 + end.pay, 'a good streak ends in a small burp, and there is something left in it');
  ok(S.streak.n === 0 && !S.streak.sum, 'and then it is over');
  S.flags.tune = 'common0,common1|0,300|vv';
  const old = JSON.parse(JSON.stringify(S));
  old.streak = { n: 3, left: 1 };
  delete old.life.bestLick;
  const h = TE.createGame(old, 0);
  h.catchFly('fly');
  h.catchString([0, 0]);
  h.tick(0.1);
  ok(isFinite(h.state.streak.full || 0) && isFinite(h.state.flies) && h.state.life.bestLick === 2, 'an older save can be played with the longer tongue');
  ok(h.state.flags.tune === S.flags.tune, 'the pond still knows its tune next week');
}
// What your own hand is worth. From the first toad on a hundredth of what the pond makes in a second is in every catch, and nothing is
// lost in the rounding.
{
  const g = fresh(),
    S = g.state;
  ok(g.recalc().share === 0, 'before there is a toad, there is nothing to share');
  for (let i = 0; i < 12; i++) ok(g.catchFly('fly').n === 1, 'and the first flies of all are one fly each');
  const w0 = g.derived.x('hand'),
    own = g.derived.click;
  S.toads.common = 1;
  g.recalc();
  ok(g.derived.share === X.SHARE && Math.abs(g.derived.click - own - 0.01 * g.derived.perSecAll * w0) < 1e-9, 'then it is a hundredth');
  g.derived.crit = 0;
  let n = 0;
  for (let i = 0; i < 200; i++) n += g.catchFly('fly').n;
  const more = n / 200 / g.derived.click;
  ok(more > 1.17 && more < 1.2, `a run that is worth a fifth more brings a fifth more, however small the numbers are: ×${more.toFixed(3)}`);
  Object.assign(S.toads, { common: 60, peeper: 40, redeye: 20 });
  g.recalc();
  g.derived.crit = 0;
  ok(g.catchFly('fly').n >= g.derived.perSecAll * 0.01, 'and it grows with the pond');
  const near = (a, b, m) => ok(Math.abs(a - b) < 1e-9, `${m}: ${a}`),
    share = () => g.recalc().share;
  S.up.share1 = 1;
  near(share(), 2 * X.SHARE, 'to eat with the family doubles it');
  ok(X.UP.share1.does.includes(`start with ${200 * X.SHARE}% of what the toads make`), 'as it says');
  const bounce = g.derived.clickOn - own * g.derived.x('bounce.share');
  ok(Math.abs(bounce / (g.derived.click - own) - 0.2) < 0.02, 'a bounce still adds a fifth of that');
  // what a gene, a hat or a later improvement promises on top is true from the first catch of a life
  for (const [add, on] of [
    [0.008, v => (S.genes.table = v)],
    [0.03, v => ((S.hats.crown = v), (S.worn = v ? ['crown'] : []))],
    [0.02, v => (v ? (S.up.share2 = 1) : delete S.up.share2)]
  ])
    for (const family of [0, 1]) {
      if (family) S.up.share1 = 1;
      else delete S.up.share1;
      on(0);
      const was = share();
      on(1);
      near(share() - was, add, `${add * 100}% more is ${add * 100}% more, ${family ? 'with' : 'without'} the family`);
      on(0);
    }
}
// A hand that is paying for something, or a croak that has eaten the whole sky, does not end a run. Nobody is woken by either.
{
  const g = fresh(),
    S = g.state;
  S.life.caught = 100;
  S.up.croak1 = 1;
  g.gain(1e9);
  g.recalc();
  const run = (what, fn) => {
    S.streak = { n: 30, left: 0.1 };
    S.quiet = 77;
    const ok1 = fn();
    ok(ok1 && S.streak.n === 30 && S.streak.left >= g.derived.streakTime, `a run goes on when you ${what}`);
    ok(S.quiet === 77, 'and it is as quiet as it was');
  };
  run('buy a toad', () => g.buyToad('common', 3));
  run('stretch', () => g.buyStretch());
  run('improve yourself', () => g.buyUp('spit1'));
  run('croak', () => g.croak());
  S.streak = { n: 0, left: 0 };
  g.buyToad('common');
  ok(S.streak.left === 0, 'but nobody can buy themselves a run');
  S.genes.toadbuy = 1;
  S.auto.toads = 1;
  g.recalc();
  ok(g.buying('toads'), 'an instinct goes shopping');
  S.streak = { n: 30, left: g.derived.streakTime };
  const had = S.toads.common;
  for (let i = 0; i < 40; i++) g.tick(0.1);
  ok(S.toads.common > had && S.streak.n === 0, 'and what it buys by itself keeps no run alive');
}
// Whoever you have paid for is sitting there, and Gerald's first fly is a scene, once ever.
{
  const src = fs.readFileSync(J('scene.js'), 'utf8'),
    clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    show = eval('(' + src.match(/const showCount = (n => [^;]+);/)[1] + ')'),
    seats = eval('(' + src.slice(src.indexOf('const SEATS = ') + 14, src.indexOf('};', src.indexOf('const SEATS = ')) + 1) + ')');
  ok(clamp(9, 0, 5) === 5 && [0, 1, 2, 3, 4, 5].every(n => show(n) === n) && show(4000) === 5, 'the first five of a kind are drawn one for one');
  ok(Object.values(seats).reduce((n, q) => n + q.length, 0) === 46, 'and there are never more than 46 of them');
  const [, above, aim] = src.match(/const ABOVE = (\d+),\s+aim = \(\) => (\(\{.+\}\));/),
    at = (y, mouse) => new Function('S', 'ABOVE', 'return ' + aim)({ ptr: { x: 7, y, mouse } }, +above).y;
  ok(at(200, true) === 200 && at(200, false) === 145, 'the end of the tongue is where the mouse is, and 55 pixels above a finger');
  ok(at(30, false) <= 20 && at(30, false) > 0 && at(90, false) > at(60, false), 'and with a finger as well there is nothing in the sky that is out of reach');

  // The scene itself, on a pond that is only made of cardboard.
  const was = { scene: TE.scene, audio: TE.audio, ui: TE.ui, main: TE.main, arrivals: TE.arrivals, game: TE.game },
    play = saved => {
      const g = (TE.game = TE.createGame(saved, 0)),
        did = { scenes: 0, told: 0, others: 0 };
      let step = null;
      const q = { id: 'common', i: 0, u: 0.4, size: 28, busy: 0, sqv: 0 },
        V = (TE.scene = {
          ...{ t: 0, U: 390, W: 390, H: 380, hz: 0.55, hudW: 90, hudH: 50, ptr: {}, stage: {}, owed: {}, tongues: [], BEAT: 0.03 },
          hero: { hero: true, size: 84, gulp: 0 },
          toads: [q],
          flies: [{ x: 230, y: 110, size: 20, grow: 1 }],
          join: (k, fn) => (step = fn),
          autoLick: () => did.others++,
          plain: f => !f.held && !f.dead,
          taken: () => false,
          mouthOf: () => ({ x: 153, y: 201 }),
          shoot: (q, f, o) => (did.scenes++, o.onHit({}), o.onHome({})),
          after: (s, fn) => fn(),
          ...Object.fromEntries(['stick', 'hit', 'hop', 'pop', 'bang', 'above'].map(k => [k, () => 1]))
        });
      TE.audio = { next: s => ({ at: 0, wait: s, k: 0 }), sfx() {} };
      TE.ui = { owe: n => () => (did.told += n), showing: () => did.busy > V.t, telling: () => false, hold() {} };
      TE.main = { voice: () => true };
      TE.arrivals = { watch() {}, face: () => [0, 0] };
      delete require.cache[require.resolve(J('gerald.js'))];
      require(J('gerald.js'));
      const go = secs => {
        for (let i = 0; i < secs * 20; i++) {
          V.t += 0.05;
          V.flies.forEach(f => (f.held = false));
          step(0.05);
          g.tick(0.05);
        }
      };
      g.on('lick', p => TE.scene.autoLick(p.id, p.n));
      return { g, V, did, go };
    };
  // Somebody is just being told about something else: he waits for that, but not for ever.
  for (const [busy, from, to] of [[6, 6, 6.6], [60, 8, 9.5]]) {
    const E = play(null);
    E.go(0.1);
    E.g.gain(1e4);
    E.g.state.life.caught = E.g.state.run.caught = 12;
    E.g.buyToad('common');
    E.did.busy = busy;
    let at = 0;
    while (!E.did.scenes && at < 20) E.go(0.1), (at += 0.1);
    ok(at > from && at < to, `he catches one when it has been read, after ${at.toFixed(1)} seconds, and at the latest after ${to}`);
  }
  const A = play(null);
  A.go(0.1);
  A.g.gain(1e4);
  A.g.state.life.caught = A.g.state.run.caught = 12;
  A.g.buyToad('common');
  A.go(3);
  ok(A.did.scenes === 0, 'he has to earn it first');
  const kept = JSON.parse(JSON.stringify(A.g.state)); // the page is reloaded just now
  A.go(4);
  ok(A.did.scenes === 1 && A.did.told === 1 && A.did.others === 0, `then he catches one, and it is one: ${JSON.stringify(A.did)}`);
  A.go(20);
  ok(A.did.scenes === 1 && A.did.others > 2, 'and after that he is one of them');
  const B = play(kept);
  B.go(12);
  ok(B.did.scenes === 1, 'it is not lost if you leave before it');
  const C = play(JSON.parse(JSON.stringify(A.g.state)));
  C.go(12);
  C.g.gain(1e4);
  C.g.buyToad('common', 3);
  C.go(12);
  ok(C.did.scenes === 0 && C.did.others > 3, 'and does not come again');
  // an old pond, from before any of this: in its first life, and in a later one
  for (const metas of [0, 7]) {
    const old = JSON.parse(JSON.stringify(A.g.state));
    old.life.metas = metas;
    if (metas) (old.toads = {}), (old.flies = 1e4);
    const D = play(old);
    D.go(1);
    D.g.buyToad('common', 2);
    D.go(12);
    ok(D.did.scenes === 0, `nor on a pond that is ${metas ? 'many lives' : 'a few minutes'} old`);
  }
  Object.assign(TE, was);
  const said = fs.readFileSync(J('gerald.js'), 'utf8').match(/voice\('([^']+)'/)[1];
  ok(said.length <= 62, 'he can be quoted in one breath, on a phone as well');
}
// 8. Two odd flies that belong together.
{
  const kinds = new Set(X.PAIRS.flatMap(p => [p.a, p.b])),
    both = X.PAIRS.map(p => [p.a, p.b].sort().join());
  ok(X.PAIRS.length === 16 && new Set(both).size === 16, 'sixteen pairs, and no two of them the same');
  for (const q of X.SPECIALS) ok(kinds.has(q.id), 'there is somebody for ' + q.id);
  for (const p of X.PAIRS) {
    ok(X.SPECIAL[p.a] && X.SPECIAL[p.b] && p.a !== p.b, p.id + ' is made of two odd flies that exist');
    ok(!!p.secs + !!p.longer + !!p.lift === 1, p.id + ' pays one way and not two');
    for (const b of p.of || []) ok([p.a, p.b].some(f => X.SPECIAL[f].buff === b), `${p.id} can only prolong what one of them does: ${b}`);
    ok(p.name.length <= 26 && p.joke.length <= 62, p.id + ' fits on a phone');
  }
}
{
  const eat = (g, type) => {
      const s = g.spawnSpecial(type);
      s.hp = 1;
      return g.catchSpecial(s.uid, true);
    },
    wait = (g, secs) => {
      for (let i = 0; i < secs * 10; i++) g.tick(0.1);
    },
    calm = () => {
      const g = fresh(),
        got = [];
      g.state.nextSpecial = 1e9;
      g.state.toads.common = 5;
      g.recalc();
      g.on('pair', r => got.push(r));
      return [g, g.state, got];
    };
  for (const p of X.PAIRS)
    for (const [a, b] of [
      [p.a, p.b],
      [p.b, p.a]
    ]) {
      const [g, S, got] = calm(),
        lift = S.run.lift + [a, b].filter(q => X.SPECIAL[q].does === 'lift').length;
      eat(g, a);
      wait(g, 6);
      ok(!got.length, 'one of them is not enough: ' + a);
      eat(g, b);
      const r = got[0];
      ok(got.length === 1 && r.id === p.id && r.first && S.pairs[p.id] === 1, `${a} and then ${b} make ${p.id}`);
      if (!r) continue;
      if (p.secs) ok(r.n > 0 && isFinite(S.flies), p.id + ' pays');
      for (const q of p.of || []) ok(S.buffs[q] > X.SPECIAL[[p.a, p.b].find(f => X.SPECIAL[f].buff === q)].time - 7 + p.longer, p.id + ' lasts longer');
      if (p.lift) ok(r.lift && S.run.lift === lift + 1, p.id + ' is one more stretch than you had coming');
      eat(g, a);
      ok(got.length === 1, 'and then they are finished with: ' + p.id);
    }
  {
    const [g, S, got] = calm();
    eat(g, 'house');
    wait(g, X.TOGETHER + 1);
    eat(g, 'fire');
    ok(!got.length, 'after twelve seconds it is too late');
    wait(g, X.TOGETHER + 1);
    S.web.push({ type: 'fire', ate: 0 });
    eat(g, 'house');
    ok(!got.length && g.lately().length === 1, 'what Susan is keeping has not been eaten');
    wait(g, 3);
    g.unwrap(0);
    ok(got.length === 1 && got[0].id === 'onfire', 'but it counts as soon as you open it');
    eat(g, 'house');
    eat(g, 'butter');
    eat(g, 'fire');
    ok(got.length === 2 && got[1].id === 'toast', 'if there is a choice, it is the one you have not seen');
  }
  {
    const [g, S, got] = calm();
    eat(g, 'house');
    g.away(60);
    S.specials = [];
    S.web = [];
    eat(g, 'fire');
    ok(!got.length, 'nobody waits while you are out');
    S.run.made = S.life.made = 1e12;
    g.recalc();
    g.metamorphose();
    ok(!g.lately().length, 'or from one life to the next');
  }
  {
    const [g, S, got] = calm();
    S.run.lift = 400;
    g.recalc();
    eat(g, 'house');
    eat(g, 'crane');
    ok(got.length === 1 && !got[0].lift && got[0].n > 0, 'when there is nothing left to stretch for, an extension is paid in flies');
  }
  {
    // People who only look in now and then come back to a thread as often as not.
    let tied = 0,
      full = 0;
    for (let i = 0; i < 70; i++) {
      const [g, S] = calm();
      S.nextSpecial = 70;
      S.life.metas = 3;
      S.life.made = S.run.made = 1e9;
      S.toads.peeper = 12;
      S.up.reflex2 = 1;
      g.recalc();
      g.away(8 * 3600);
      const w = S.web.map(q => q.type);
      if (w.length === g.derived.webSlots) full++;
      if (w.some((a, i) => w.some((b, j) => i < j && g.pairOf(a, b)))) tied++;
    }
    ok(full === 70 && tied > 38 && tied < 66, `after a night away there are often two in the web that belong together: ${tied} of 70`);
  }
  {
    // Susan will also go and get one.
    const [g, S] = calm();
    let kept = 0;
    g.on('wrapped', p => p.parcel && p.uid && kept++);
    for (let i = 0; i < 4; i++) g.spawnSpecial('gold');
    const [a, b, c, d] = S.specials.map(s => s.uid);
    ok(g.fetch(a) && g.fetch(b) && g.fetch(c) && S.web.length === 3 && kept === 3, 'she fetches what you ask for');
    ok(S.specials.length === 1 && !g.fetch(a), 'and only once');
    ok(!g.fetch(d) && S.specials.length === 1, 'and not when her hands are full');
  }
  {
    // They are drawn in pairs.js, which cannot run here, so this only reads it.
    const t = fs.readFileSync(J('pairs.js'), 'utf8'),
      part = name => t.slice(t.indexOf(`const ${name} = {`), t.indexOf('\n  };', t.indexOf(`const ${name} = {`))),
      plays = part('PLAYS'),
      stills = part('STILL'),
      noises = part('NOISES');
    for (const p of X.PAIRS) ok(plays.includes(`\n    ${p.id}(c, t, A, B)`) && stills.includes(`\n    ${p.id}: [`), p.id + ' has a play and a picture');
    for (const [, n] of part('FOLEY').matchAll(/'([a-z]+)'/g)) ok(noises.includes(`\n    ${n}(d, t`), 'there is such a noise: ' + n);
  }
  const old = JSON.parse(JSON.stringify(fresh().state));
  delete old.pairs;
  const h = TE.createGame(old, 0);
  eat(h, 'gold');
  eat(h, 'robber');
  ok(h.state.pairs.heist === 1, 'an older save can be introduced to somebody as well');
}

// What an ability says that it is going to pay, and what it pays. And the heap of the cane toad: half as much again, or nothing.
{
  const g = fresh(),
    S = g.state,
    R = g.rares;
  S.toads.common = 60;
  S.giga = { cane: { n: 1000, m: 500, o: 100, k: 3, lv: 1 }, glass: { n: 1000, m: 500, o: 100, k: 3, lv: 1 } };
  g.recalc();
  g.on('cast', t => (t.mine = true));
  const pays = (kind, score, pot) => {
    S.cool = {};
    const t = R.cast('giga.' + kind),
      a = S.flies;
    if (pot !== undefined) t.pot = pot;
    const said = R.worth(t, score);
    ok(R.settle(t, score) === said && S.flies - a === said, `${kind} pays what it said: ${said}`);
    return said;
  };
  ok(pays('glass', 0) < pays('glass', 0.5) && pays('glass', 0.5) < pays('glass', 1), 'and more of it if it went well');
  ok(pays('cane', 0, 0) < pays('cane', 0, 0.3) && pays('cane', 0, 0.3) < pays('cane', 0, 4), 'a heap that has been eaten is worth less than the smallest one');
  let eaten = 0;
  const many = 20000;
  for (let i = 0; i < many; i++) {
    const t = { pot: 0.8 },
      now = R.dare(t);
    if (!now) eaten++;
    else if (now !== 0.8 * 1.5) ok(false, 'the heap grows by half');
  }
  ok(Math.abs(eaten / many - 1 / 8) < 0.02, 'and about one time in eight there is no heap, like the leaf says: ' + eaten / many);
}
// 9. The big count shows every figure up to a billion and three decimals after that, and never more than there is.
{
  const said = v => {
    const [a, w] = TE.words(v, true);
    return +a.replace(/,/g, '') * (w ? Math.pow(1000, TE.rank(v)) : 1);
  };
  let over = 0,
    far = 0;
  for (let i = 0; i < 4000; i++) {
    const v = Math.pow(10, (i / 4000) * 44) * (1 + (i % 7) / 9);
    if (said(v) > v * (1 + 1e-9)) over++;
    if (v < 1e9 ? v - said(v) >= 1 : v - said(v) > v * 1.0001e-3) far++;
  }
  ok(!over, 'the count never says more than there is: ' + over);
  ok(!far, 'and never leaves out more than one fly in a thousand: ' + far);
  for (const v of [1e6, 3002686, 999999999]) ok(said(v + 1) !== said(v) || v === 999999999, 'one fly can be seen at ' + v);
  ok(TE.words(1.234e9, true).join(' ') === '1.234 billion' && TE.words(3002686, true)[0] === '3,002,686', 'and it is written the way it is read');
}

// 10. The evening falls on the shop, and everything written there can still be read: 4.5 to 1, at every hour, on light and dark devices.
{
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8'),
    page = fs.readFileSync(J('page.js'), 'utf8'),
    rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    lin = v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
    lum = c => c.reduce((a, v, i) => a + lin(v / 255) * [0.2126, 0.7152, 0.0722][i], 0),
    ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  // [light, dark] for each colour, as the stylesheet mixes them; all: the amounts page.js would set
  const colour = (name, dark, tint, all) => {
    const line = css.match(new RegExp(`--${name}: light-dark\\((.*)\\);`))[1],
      part = line.match(/color-mix\([^()]*(?:\([^()]*\)[^()]*)*\)|#[0-9a-f]{6}/g)[dark],
      m = part.match(/#[0-9a-f]{6}/g).map(rgb),
      amount = part.match(/var\(--(k|kd|ks|ksd)\)/);
    return amount ? mix(m[0], m[1] || tint, all[amount[1]]) : m[0];
  };
  const hours = [...page.matchAll(/\['(dawn|dusk|night)', '(#[0-9a-f]{6})', (\d+)\]/g)].map(m => [m[1], rgb(m[2]), +m[3]]);
  ok(hours.length === 3, 'the bank knows the hours');
  for (const [name, tint, k] of hours.concat([['noon', [0, 0, 0], 0]])) {
    const all = { k: k / 100, kd: k / 200, ks: Math.min(90, k * 2) / 100, ksd: k / 100 };
    for (const dark of [0, 1])
      for (const [text, on] of [
        ['ink', 'card'],
        ['ink', 'lift'],
        ['ink', 'bank'],
        ['ink', 'plaque'],
        ['ink', 'sprout'],
        ['ink', 'tongue-pale'],
        ['soft', 'card'],
        ['soft', 'lift'],
        ['soft', 'bank'],
        ['leaf', 'card'], // and the other way round, on a switch that is on
        ['news', 'bank'],
        ['news', 'card'] // eight more, and you can have them all now
      ]) {
        const r = ratio(colour(text, dark, tint, all), colour(on, dark, tint, all));
        ok(r >= 4.5, `${text} on ${on} at ${name}, ${dark ? 'dark' : 'light'} device: ${r.toFixed(2)}`);
      }
  }
}
// 13. The rare ones. What is written on the page about them is what happens, and nobody loses anything or finds a way round it.
{
  const sum = a => a.reduce((x, y) => x + y, 0),
    near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b)),
    LEAD = X.TIERS.map(q => q.lead), // the numbers are from the tables, so that they can be changed without anybody complaining in here
    KINDS = X.ABILITIES.map(q => q.id),
    BLOOD = X.ELEMENTS.map(q => q.id),
    GENES = Object.keys(X.GENOME),
    // A pond in the middle of a life. o goes into its state.
    pond = (o = {}) => {
      const g = TE.createGame({ ...TE.freshState(0), ...JSON.parse(JSON.stringify(o)) }, 0),
        S = g.state;
      if (!o.toads) Object.assign(S.toads, { common: 60, peeper: 40, redeye: 30, bullfrog: 20, dart: 12, surinam: 4 });
      for (const id in S.toads) S.met[id] = 1;
      S.life.caught = 500;
      S.life.boxes = S.life.boxes || 1;
      S.time = 0.3;
      S.flies = 1e6;
      g.recalc();
      return g;
    },
    // Somebody rare, and nothing about them that is not said here.
    rare = (g, t, k, o = {}) => Object.assign(g.rares.join(g.rares.make(t, k)), { n: {}, e: ['gold'], w: '' }, o),
    // Is this what these odds would give? Whatever would only be seen five times is put together with its neighbour.
    fits = (seen, odds, what) => {
      const n = sum(seen);
      let chi = 0,
        df = -1,
        s = 0,
        e = 0;
      odds.forEach((p, i) => {
        if (!p) ok(!seen[i], `${what}: number ${i} cannot be, and was there ${seen[i]} times`);
        s += seen[i];
        e += p * n;
        if (e < 5 && i < odds.length - 1) return;
        if (e > 0) chi += (s - e) ** 2 / e;
        if (e > 0) df++;
        s = e = 0;
      });
      ok(chi < [0, 15, 18, 21, 24, 26, 28][Math.min(6, Math.max(0, df))] || df < 1, `${what}: ${seen} of ${n}, and it says ${odds.map(p => (p * 100).toFixed(1))} (${chi.toFixed(1)})`);
    },
    // Every number anywhere in there is one, and none of them is less than nothing, apart from clocks that have only just run out.
    fine = (o, at = '') => {
      for (const k in o) {
        const v = o[k];
        if (typeof v === 'number' && !(isFinite(v) && (v >= 0 || at + k === '.rainnext'))) return `${at}.${k} = ${v}`;
        if (v && typeof v === 'object') {
          const w = fine(v, `${at}.${k}`);
          if (w) return w;
        }
      }
      return '';
    },
    sane = g => fine(g.state) || fine({ ...g.derived, x: 0, add: 0, quiet: 0 }, 'derived');

  // --- the odds
  {
    const g = pond(),
      R = g.rares,
      S = g.state,
      at = n => {
        const o = R.odds(n);
        return o.map((_, i) => sum(o.slice(i))); // so rare, or rarer
      };
    let was = at(0);
    for (let k = -2; k < 60; k += 0.25) {
      const o = R.odds(R.minute() * 2 ** k),
        a = at(R.minute() * 2 ** k);
      ok(near(sum(o), 1) && o.length === 6 && o[5] === 0, 'the odds add up to all of it, and the rarest does not come out of a box');
      ok(a.every((v, i) => v >= was[i] - 1e-12) && (k > 40 || a[3] > was[3]), 'more flies are never worse: ' + a);
      was = a;
    }
    const n = Math.ceil(R.minute());
    ok(at(n + 1).every((v, i) => !i || v >= at(n)[i]) && at(n + 1)[4] > at(n)[4], 'not even one more fly');
    for (const v of [0, 1e60, 1e300]) ok(near(sum(R.odds(v)), 1), 'and there are odds for any number of them: ' + v);
    // what is written there is what comes out
    for (const mins of [1 / 6, 3, 60, 3000]) {
      const seen = [0, 0, 0, 0, 0, 0];
      let odds;
      for (let i = 0; i < 3000; i++) {
        Object.assign(S.box, { have: 1, dry: 0, kind: 0 });
        S.rares = [];
        const spend = Math.ceil(R.minute() * mins);
        S.flies = spend;
        odds = odds || R.odds(spend);
        const r = R.openBox(spend);
        seen[r.t]++;
      }
      ok(!S.flies, 'it takes as many flies as you gave it');
      fits(seen, odds, `${mins.toFixed(2)} minutes of flies in a box`);
    }
    S.life.boxes = 0;
    let least = 9;
    for (let i = 0; i < 1500; i++) {
      Object.assign(S.box, { have: 1, dry: 0, kind: 0 });
      S.life.boxes = 0;
      S.rares = [];
      S.flies = 1e9;
      least = Math.min(least, R.openBox(R.least()).t);
    }
    ok(least === 1 && R.odds(1e9)[0] > 0, 'the very first one is at least rare, and the second need not be');
    // what makes the next one luckier
    Object.assign(S.box, { have: 9, dry: 0, kind: 0 });
    const l0 = R.luck(1e9);
    S.box.dry = 3;
    ok(R.luck(1e9) > l0, 'bad luck does not last for ever');
    S.box.dry = 1e9;
    S.box.kind = 1e9;
    ok(R.luck(1e9) === l0 + 6, 'but nobody gets anywhere by collecting it');
    ok(R.openBox(NaN) === null && R.openBox(-1) === null && R.openBox(R.least() - 1) === null && R.openBox(1e99) === null && S.box.have === 9, 'and a box is not opened with nothing, or with more than you have');
    S.rares = Array.from({ length: R.room }, () => rare(g, 0, 'common'));
    S.flies = 1e12;
    ok(R.full() && R.openBox(1e10) === null && S.flies === 1e12, 'or if there is no room for whoever is in it');
  }

  // --- a box is never lost
  {
    const g = pond({ life: { ...TE.freshState(0).life, metas: 1 } }),
      S = g.state,
      R = g.rares;
    let came = 0,
      opened = 0;
    g.on('box', () => came++).on('boxKept', p => (p.how === 'away' || p.how === 'dug') && came++);
    const all = () => S.box.have + (S.box.afloat > 0 ? 1 : 0) + opened;
    for (let i = 0; i < 4000; i++) {
      const w = Math.random();
      S.box.next = Math.min(S.box.next, 40);
      if (w < 0.5) for (let k = 0; k < 20; k++) g.tick(0.5);
      else if (w < 0.6) R.keepBox('dug');
      else if (w < 0.7) S.box.afloat > 0 && R.keepBox('tap');
      else if (w < 0.72) g.away(300);
      else if (w < 0.73) (g.gain(1e30), g.recalc(), g.metamorphose(), g.hatch('you', 'garden'), g.gain(1e6));
      else if (S.box.have) (S.rares.splice(0), R.openBox(R.least()) && opened++);
      if (all() !== came) break;
    }
    ok(came > 300 && all() === came, `${came} boxes came, and ${all()} of them are accounted for`);
  }

  // --- the price has no right moment
  {
    const M = o => pond(o).rares.minute(),
      own = { toads: { common: 90, redeye: 80, purple: 60, spadefoot: 60, glass: 60 } },
      a = M(own);
    for (const [name, o] of [['at night', { time: 0.7 }], ['in the rain', { rain: { left: 30, next: 9 } }], ['after a quiet hour', { quiet: 3600 }], ['with something running', { buffs: { fire: 9, horse: 9, gilt: 9, stare: 9, bot: 9 } }]]) {
      const g = pond(own);
      Object.assign(g.state, o);
      const i = g.recalc().income;
      ok(i > pond(own).derived.income * 1.2 && near(g.rares.minute(), a), `a box costs the same ${name}, whatever the pond makes: ${g.rares.minute() / a}`);
      ok(near(g.derived.income, i) && !sane(g), 'and asking for the price changes nothing');
    }
    // An hour in a pond where nobody does anything by day. The flies come at night, and the price does not go away in the morning.
    const g = pond({ toads: { purple: 60 } }),
      S = g.state;
    S.flags.night = 1;
    let lo = Infinity,
      hi = 0,
      poor = Infinity,
      rich = 0,
      made = 0;
    for (let i = 0; i < 7200; i++) {
      g.tick(0.5);
      if (i < 3600) made = S.run.made;
      if (i < 3600) continue;
      const m = i % 20 ? 0 : g.rares.minute();
      if (m) [lo, hi] = [Math.min(lo, m), Math.max(hi, m)];
      [poor, rich] = [Math.min(poor, g.derived.income), Math.max(rich, g.derived.income)];
    }
    ok(rich / Math.max(1, poor) > 1000 && hi / lo < 1.8, `the pond makes ${rich.toExponential(1)} or ${poor.toExponential(1)}, and a box costs between ${lo.toExponential(2)} and ${hi.toExponential(2)}`);
    const m = g.rares.minute(),
      half = (S.run.made - made) / m;
    ok(half > 20 && half < 45, 'what it has made in half an hour is worth about thirty minutes: ' + half);
    S.toads.purple = 0;
    g.recalc();
    ok(g.rares.minute() === m, 'and it does not help to send everybody away first');
    // the first morning of a life
    S.genes = { memory: 1, head: 4 };
    S.web = [{ type: 'dragon', ate: 1e40 }];
    g.gain(1e30);
    g.recalc();
    g.metamorphose();
    g.hatch('you', 'garden');
    ok(S.flies / g.rares.minute() < 2.5, 'what you hatch with is not a fortune');
    g.unwrap(0);
    ok(S.flies / g.rares.minute() < 8, 'nor is what Susan has kept from another life: ' + S.flies / g.rares.minute());
    const p = pond(),
      q = pond();
    q.state.golden = 20;
    q.recalc();
    ok(near(q.rares.minute() / p.rares.minute(), 2, 1e-6), 'and in a pond that is twice as good it costs twice as much');
  }

  // --- the young: whatever they have, one of their parents had it
  {
    const g = pond(),
      S = g.state,
      R = g.rares,
      lay = (a, b) => {
        S.eggs = [];
        S.flies = 1e300;
        a.z = b.z = 0;
        return R.lay(a.u, b.u).c;
      };
    let news = 0,
      all = 0,
      odd = 0,
      young = 0;
    for (let i = 0; i < 260; i++) {
      S.rares = [];
      const [a, b] = [0, 1].map(() => {
        const r = R.join(R.make(Math.floor(Math.random() * 6), KINDS[Math.floor(Math.random() * 14)]));
        if (Math.random() < 0.6) r.e = [0, 1].map(() => BLOOD[Math.floor(Math.random() * 6)]);
        if (Math.random() < 0.3) r.w = KINDS[(KINDS.indexOf(r.k) + 5) % 14];
        for (const k in r.n) r.n[k] = 1 + Math.floor(Math.random() * 5);
        return r;
      });
      if (i % 3 === 0) b.n = { ...b.n, ...a.n };
      const m = R.match(a, b);
      for (let j = 0; j < 8; j++) {
        const c = lay(a, b),
          kinds = [a.k, a.w, b.k, b.w];
        young++;
        for (const k of GENES) {
          const [u, v] = c.l[k],
            from = (p, q) => p.l[k].includes(u) && q.l[k].includes(v);
          all++;
          if (!from(a, b) && !from(b, a)) news++;
        }
        ok(kinds.includes(c.k) && (!c.w || (kinds.includes(c.w) && c.w !== c.k)) && (a.k === b.k || c.w === (c.k === a.k ? b.k : a.k)), `half ${a.k} and half ${b.k} is ${c.k} and ${c.w}`);
        ok(m.kinds.includes(c.k) && m.blends.some(q => q.verb === c.e[0] && q.mod === c.e[1]) && m.tiers[c.t] > 0, 'and it is one of those that were promised');
        ok((a.e.includes(c.e[0]) && b.e.includes(c.e[1])) || (b.e.includes(c.e[0]) && a.e.includes(c.e[1])), 'one thing in its blood from each');
        const n = Object.keys(c.n),
          strange = n.filter(k => !a.n[k] && !b.n[k]),
          both = Object.keys(a.n).filter(k => b.n[k]);
        if (strange.length) odd++;
        ok(n.length > 0 && n.length <= X.TIERS[c.t].knacks + 1 && strange.length <= 1 && strange.every(k => c.n[k] === 1), 'it can do so many things, and at most one that nobody in the family could');
        ok(n.every(k => strange.includes(k) || c.n[k] === m.knacks.find(q => q.id === k).lv) && n.every(k => c.n[k] <= 5), 'as well as it was promised');
        ok(both.filter(k => c.n[k]).length === Math.min(both.length, X.TIERS[c.t].knacks + 1), 'and what both of them could do, it can');
      }
    }
    ok(news / all > 0.005 && news / all < 0.06, `one gene from each, and once in a long while something neither of them has ever seen: ${news} of ${all}`);
    ok(odd / young > 0.05 && odd / young < 0.25, `and now and then something nobody could do: ${odd} of ${young}`);
    for (const [s, t, k, w] of [[0, 0], [0, 4], [2, 3], [3, 3], [4, 4], [5, 5], [5, 0], [1, 3, 'dart', 'dart']]) {
      S.rares = [];
      const a = rare(g, s, k || 'common', { e: ['storm', 'gold'] }),
        b = rare(g, t, w || 'peeper', { e: ['moon'] }),
        m = R.match(a, b),
        tiers = [0, 0, 0, 0, 0, 0],
        first = [0, 0, 0, 0],
        names = m.blends.map(q => q.verb + q.mod);
      ok(near(sum(m.tiers), 1) && m.tiers.every(v => v >= 0) && near(sum(m.blends.map(q => q.p)), 1), `the odds of ${s} and ${t} add up: ${m.tiers}`);
      for (let i = 0; i < 700; i++) {
        const c = lay(a, b);
        tiers[c.t]++;
        first[names.indexOf(c.e.join(''))]++;
      }
      fits(tiers, m.tiers, `the young of ${s} and ${t}`);
      fits(first, m.blends.map(q => q.p), `and what is in their blood`);
    }
    const [a, b] = [rare(g, 2, 'common'), rare(g, 2, 'peeper')];
    S.eggs = [];
    S.flies = R.match(a, b).cost;
    ok(R.match(a, a) === null && R.lay(a.u, a.u) === null, 'it takes two');
    ok(R.lay(a.u, b.u) && S.flies < 1 && a.z === X.EGG.rest && b.z === a.z && S.eggs.length === 1, 'an egg costs what it says');
    ok(R.match(a, b).why === 'nest' && R.lay(a.u, b.u) === null, 'one nest, one egg');
    const e = S.eggs[0];
    let ripe = 0;
    g.on('ripe', p => p.egg === e && ripe++);
    ok(R.hatchEgg(e.u) === null, 'it is not ready');
    while (R.warm(e.u));
    ok(e.left > e.secs * 0.6, 'however long you sit on it');
    for (let t = 0; t < e.secs; t++) g.tick(1);
    ok(ripe === 1, 'it says so when it is ready, once');
    ok(e.left === 0 && a.z === 0 && R.hatchEgg(e.u) && R.hatchEgg(e.u) === null && S.life.hatched === 1 && !S.eggs.length, 'and then it is, once');
    ok(g.recalc().leadSlots === 2, 'and there is a second place');
  }

  // --- in charge, and whoever turns up because of it
  {
    const live = (g, secs, dt = 0.5) => {
      for (let t = 0; t < secs; t += dt) g.tick(dt);
    };
    for (const [own, lv] of [[20, 0], [200, 0], [260, 1]]) {
      const stop = Math.min(own * X.CALL[2], X.NEED * X.MORE ** lv);
      const g = pond({ toads: { bullfrog: own }, ...(lv ? { giga: { bullfrog: { n: 1000, m: 500, o: 200, k: 6, lv } } } : {}) }),
        R = g.rares,
        r = rare(g, 4, 'bullfrog');
      ok(!R.calls('bullfrog'), 'nobody comes if nobody calls');
      ok(R.lead(r.u) && !R.lead(r.u) && R.lead(rare(g, 0, 'peeper').u) === false, 'one place, and somebody in it');
      const one = R.calls('bullfrog');
      live(g, 60);
      ok(Math.abs(g.state.free.bullfrog - one) <= 1 + one * 0.12, `as many as it says in a minute: ${g.state.free.bullfrog} and ${one.toFixed(1)}`);
      live(g, 7200, 5);
      ok(R.mass('bullfrog') === stop && R.calls('bullfrog') === 0, `${own} of them have ${R.mass('bullfrog')} between them after two hours, and that is enough`);
      if (R.mass('bullfrog') >= R.need('bullfrog')) ok(R.ready().join() === 'bullfrog', 'for a giga frog');
      // and what the page says there are still to buy is what it takes, and not one more, also if an ability has brought some
      for (const extra of [0, 7]) {
        g.state.free.bullfrog += extra;
        const k = R.wants('bullfrog');
        if (R.mass('bullfrog') >= R.need('bullfrog')) continue;
        for (const [n, enough] of [[k - 1, false], [k, true]]) {
          const h = pond({ toads: { bullfrog: own + n }, free: { bullfrog: g.state.free.bullfrog }, ...(lv ? { giga: { bullfrog: { n: 1000, m: 500, o: 200, k: 6, lv } } } : {}) });
          h.rares.lead(rare(h, 4, 'bullfrog').u);
          live(h, 7200, 5);
          ok(h.rares.mass('bullfrog') >= h.rares.need('bullfrog') === enough, `${own} and ${n} more, of the ${k} it says: ${h.rares.mass('bullfrog')} of ${h.rares.need('bullfrog')}`);
        }
      }
    }
    // whoever stands in for somebody of the same kind takes their place; a cross is in charge of both, and the second at half strength
    const g = pond({ life: { ...TE.freshState(0).life, hatched: 1, gigas: 1 } }),
      S = g.state,
      R = g.rares,
      D = g.derived,
      [a, b, c, d] = [rare(g, 1, 'peeper'), rare(g, 3, 'peeper'), rare(g, 2, 'dart', { w: 'common' }), rare(g, 5, 'surinam')],
      was = X.TOADS.map(q => D.toad[q.id].each),
      each = id => D.toad[id].each / was[X.TOADS.findIndex(q => q.id === id)],
      births = D.births;
    ok(R.lead(a.u) && R.lead(b.u) && S.lead.join() === String(b.u) && near(each('peeper'), LEAD[3]), 'there is one in charge of a kind, and it is as good as it says');
    ok(R.lead(c.u) && near(each('dart'), LEAD[2]) && near(each('common'), 1 + (LEAD[2] - 1) / 2) && D.dress.common === c.u && D.dress.dart === c.u, 'half a common toad is half as good at it');
    ok(R.lead(d.u) && near(D.births / births, LEAD[5]) && !R.lead(rare(g, 1, 'redeye').u, 7) && near(each('redeye'), 1), 'and a Surinam toad is good at what they do');
    for (const r of [b, c, d]) R.unlead(r.u);
    ok(!R.unlead(b.u) && !R.led().length && near(each('peeper'), 1) && near(D.births, births), 'and when they stand down it is all as it was');
    // taking turns brings no more of them than staying does
    const turns = (g, k) => {
      const l = ['common', 'peeper', 'redeye'].map(k => rare(g, 2, k));
      for (let i = 0; i < 900; i++) {
        g.rares.lead(l[k ? i % 3 : 0].u, 0);
        g.tick(0.5);
      }
      return l.reduce((n, r) => n + (g.state.free[r.k] || 0), 0);
    };
    const still = turns(pond(), 0),
      busy = turns(pond(), 1);
    ok(busy <= still * 1.02 + 3, `whoever is in charge may stay there: ${still} came, and ${busy} if they take turns`);
  }

  // --- what the Gene Pool can do for all of them, whether or not there is such a gene
  {
    const fx = [['lead.slots', '+', 1], ['nests', '+', 1], ['box.room', '+', 1], ['box.luck', '+', 1], ['giga.keep', '+', 1], ['auto.power', '+', 1], ['giga.need', 'x', 0.8], ...['box.rate', 'egg.speed', 'call.speed', 'power.speed', 'power.power', 'lead.power'].map(k => [k, 'x', 2])];
    X.GENES.push((X.GENE.every = { id: 'every', name: '', cost: 1, at: [9, 9], from: ['none'], fx, does: '', joke: '' }));
    const g = pond({ toads: { common: 300, peeper: 300, redeye: 300 }, life: { ...TE.freshState(0).life, metas: 1 } }),
      S = g.state,
      R = g.rares,
      D = g.derived,
      [a, b, c] = [rare(g, 2, 'common', { e: ['moon', 'gold'] }), rare(g, 1, 'peeper'), rare(g, 0, 'dart')];
    ok(R.lead(a.u) && !R.lead(b.u) && D.boxRoom === 3 && D.nests === 1 && R.need('common') === X.NEED, 'without it');
    const came = R.calls('common'),
      flies = D.toad.common.each;
    S.genes.every = 1;
    g.recalc();
    ok(D.leadSlots === 2 && R.lead(b.u) && D.nests === 2 && D.boxRoom === 4 && R.need('common') === Math.round(X.NEED * 0.8) && near(R.calls('common'), came * 2) && near(D.toad.common.each, flies * 2), 'and with it');
    ok(near(R.luck(1e9 * (R.minute() / 60)) - R.patience(), Math.log2(1 + 1e9 / 60), 0.01) && near(R.patience(), 1), 'boxes are luckier');
    const q = R.abilities()[0];
    S.flies = 1e30;
    const e = R.lay(a.u, b.u);
    ok(near(q.secs * 2, q.cool) && near(R.match(a, c).secs * 2, e.secs), 'and everything is quicker');
    for (let i = 0; i < 40; i++) g.tick(1);
    ok(near(e.secs - e.left, 80) && S.life.casts >= 1, 'an egg as well, and abilities by themselves');
    S.auto.power = 0;
    S.cool = {};
    const casts = S.life.casts;
    for (let i = 0; i < 40; i++) g.tick(1);
    ok(S.life.casts === casts, 'unless you have told them not to');
    for (const k of ['common', 'redeye']) S.free[k] = X.NEED * X.MORE;
    ok(R.merge('common') && ((S.free.common = X.NEED * X.MORE), R.merge('common')) && R.merge('redeye'), 'two giga frogs');
    const big = D.toad.common.giga;
    g.gain(1e30);
    g.recalc();
    g.metamorphose();
    ok(Object.keys(S.giga).join() === 'common' && S.giga.common.lv === 1 && D.toad.common.giga < big && R.need('common') === Math.round(X.NEED * X.MORE * 0.8), 'the one that has been one for longest comes with you, and has shrunk');
    g.refund();
    ok(D.leadSlots === 2 && S.lead.length === 2 && R.led().length === 2, 'there is a place for your first giga frog');
    S.life.gigas = 0;
    g.recalc();
    ok(D.leadSlots === 1 && S.lead.length === 2 && R.led().length === 1, 'whoever has no place just now does nothing');
    S.genes.every = 1;
    g.recalc();
    ok(R.led().length === 2, 'and has it back as soon as there is one');
    delete S.genes.every;
    g.hatch('you', 'garden');
    ok(S.lead.join() === String(a.u) && !sane(g), 'but not for another whole life');
    X.GENES.pop();
    delete X.GENE.every;
  }

  // --- five hundred become one, and nobody has lost anything by it
  for (const kind of KINDS)
    for (const [own, free, copies] of [[X.NEED, 0, 0], [120, 3e6, 0], [260, X.NEED - 200, 0], [101, X.NEED - 50, 1400]]) {
      const toads = Object.fromEntries(KINDS.map(k => [k, 30]));
      toads[kind] = own;
      if (copies) toads.clawed = Math.max(toads.clawed, copies);
      const g = pond({ toads, free: { [kind]: free }, time: 0.7, buffs: { awake: 1e9 }, quiet: 60 }),
        S = g.state,
        R = g.rares,
        D = g.derived,
        its = () => (kind === 'surinam' ? D.births : D.toad[kind].total);
      S.life.made = S.run.made = 1e30;
      S.time = 0.7;
      g.recalc();
      for (let lv = 0; lv < 3; lv++) {
        const can = g.upgradesOpen().map(u => u.id),
          before = { it: its(), one: D.toad[kind].total - D.toad[kind].giga, all: D.income, births: D.births, clones: D.clones, help: D.goliath, ice: D.iceRate, total: D.total, rule: D.toad[kind].rule, others: KINDS.filter(k => k !== kind).map(k => D.toad[k].total) },
          m = R.mass(kind),
          need = R.need(kind);
        ok(need === X.NEED * X.MORE ** lv && m >= need, `${kind}: number ${lv + 1} takes ${need}`);
        ok(R.merge(kind), `${kind}: ${m} become one`);
        const say = `${kind}, ${own} and ${free}${copies ? ' and copies' : ''}, number ${lv + 1}: `;
        ok(its() > before.it * (1 + 1e-9) || (!before.it && !its()), `${say}it catches ${its()}, and they caught ${before.it}`);
        ok(D.income >= before.all * (1 - 1e-9) && D.births >= before.births * (1 - 1e-9) && D.iceRate >= before.ice * (1 - 1e-9), say + 'the pond is no poorer');
        ok(D.clones === before.clones && near(D.goliath, before.help) && D.total === before.total && near(D.toad[kind].rule, before.rule), say + 'everybody still counts');
        ok(KINDS.filter(k => k !== kind).every((k, i) => D.toad[k].total >= before.others[i] * (1 - 1e-9)), say + 'and nobody else is worse off');
        ok(can.every(id => g.upgradesOpen().some(u => u.id === id)), say + 'what was for sale is for sale');
        ok(g.toadShown(kind) && !S.toads[kind] && !S.free[kind] && R.mass(kind) === 0 && !R.merge(kind), say + 'and it is one');
        if (!lv && !copies && kind !== 'surinam') ok(near(its() / before.it, X.WORTH, 0.05), say + 'as much better as it says: ' + its() / before.it);
        const poor = D.income;
        S.flies = 1e60;
        ok(g.toadCost(kind) === Math.ceil(X.TOAD[kind].cost), say + 'the price starts again');
        g.buyToad(kind, 200);
        ok(D.income >= poor * (1 - 1e-9), say + 'and nobody is sorry that there are more of them');
        S.free[kind] = X.NEED * X.MORE ** (lv + 1);
        g.recalc();
      }
      ok(!sane(g), kind + ': ' + sane(g));
    }

  // --- from one life to the next
  {
    const g = pond({ toads: { common: 300, peeper: 300 }, free: { common: X.NEED, peeper: X.NEED } }),
      S = g.state,
      R = g.rares,
      [a, b] = [rare(g, 3, 'common', { e: ['storm', 'gold'], n: { loud: 2 } }), rare(g, 2, 'dart')];
    S.flies = 1e40;
    R.lead(a.u);
    R.lay(a.u, b.u);
    Object.assign(S.box, { on: 1, have: 2, afloat: 30 });
    ok(R.merge('common') && R.merge('peeper') && a.v === 1 && S.life.gigas === 2 && R.cast('giga.common') && R.cast('rare.' + a.u), 'a full life');
    let t = null;
    g.on('cast', p => ((p.mine = true), (t = p)));
    S.cool = {};
    ok(R.cast('giga.peeper') && !t.done, 'and something still going on');
    g.gain(1e30);
    g.recalc();
    g.metamorphose();
    ok(t.done && R.settle(t, 1) === 0 && S.flies === 0 && !S.due, 'nobody is paid in this life for something that was done in the last one');
    ok(S.rares.length === 2 && S.eggs.length === 1 && S.box.have === 3 && S.lead[0] === a.u, 'the rare ones, the egg and the boxes stay, also the one that was still on its way');
    ok(!Object.keys(S.giga).length && !Object.keys(S.cool).length && !R.abilities().some(q => q.from === 'giga') && R.abilities().every(q => !q.left), 'giga frogs were made of toads, and toads do not');
    g.hatch('you', 'garden', a.u);
    ok(S.me === a.u && !S.lead.length && S.body === 'you' && near(g.derived.x('croak.power'), X.KNACK.loud.fx(2)[0][2]), 'you may be one of them, and a rare common toad is a toad');
    ok(R.abilities().length === 1 && R.settle(R.cast('rare.' + a.u)) && !R.release(a.u) && !R.lead(a.u), 'you can do what it can do, and cannot let yourself go');
    S.body = 'goliath';
    g.hatch('', '', a.u);
    ok(S.body === 'you', 'whatever you were before');
    g.hatch('', '', b.u);
    ok(S.body === 'dart' && S.me === b.u, 'or a dart frog');
    g.refund();
    ok(S.me === 0 && S.body === 'you' && S.rares.length === 2, 'giving the genes back does not cost you anybody');
    g.hatch('goliath', 'garden', 12345);
    ok(S.me === 0 && S.body === 'goliath', 'and nobody can be somebody who is not there');
    ok(R.release(b.u) && !R.of(b.u) && S.box.kind === 3 && !R.release(b.u), 'whoever has been let go is gone');
    R.rename(a.u, '   ');
    ok(!!a.m.trim(), 'nobody is without a name');
    R.rename(a.u, 'x'.repeat(99));
    ok(a.m.length === 34, 'or has one that is longer than the page');
  }

  // --- not being there gives what being there gives
  {
    const mk = () => {
        seed = 77;
        const g = pond({ toads: { common: 120, peeper: 110, redeye: 60, bullfrog: 40, dart: 25, surinam: 9, wood: 12, cane: 5 }, life: { ...TE.freshState(0).life, metas: 1, hatched: 1, gigas: 1 } }),
          S = g.state,
          R = g.rares;
        S.genes.power = 1;
        S.flags.night = 1;
        S.giga = { redeye: { n: 1000, m: 500, o: 100, k: 4, lv: 1 }, goliath: { n: 1000, m: 500, o: 100, k: 4, lv: 1 } };
        const [a, b] = [rare(g, 2, 'bullfrog', { e: ['moon'] }), rare(g, 3, 'dart', { w: 'peeper', n: { bossy: 2, broody: 1 } })];
        R.lead(a.u);
        R.lead(b.u);
        S.flies = 1e30;
        S.cool = { 'giga.redeye': 130 };
        const e = R.lay(a.u, b.u);
        e.secs = e.left = 420;
        S.flies = 0;
        Object.assign(S.box, { on: 1, have: 0, next: 100 });
        S.quiet = 999;
        g.recalc();
        return g;
      },
      all = g => ({
        flies: g.state.run.made,
        recruits: (g.state.free.bullfrog || 0) + (g.state.free.dart || 0) + (g.state.free.peeper || 0),
        egg: Math.round(g.state.eggs[0].left),
        rest: Math.round(g.state.rares[0].z),
        cool: Math.round(g.state.cool['giga.redeye'] || 0),
        boxes: g.state.box.have + (g.state.box.afloat > 0 ? 1 : 0)
      });
    // The instinct to use abilities is nowhere in the Gene Pool yet, but the rules know about it.
    X.GENES.push((X.GENE.power = { id: 'power', name: '', cost: 1, at: [9, 9], from: ['none'], fx: [['auto.power', '+', 1]], does: '', joke: '' }));
    for (const [secs, dt, name] of [[60, 0.1, 'a minute'], [3600, 0.25, 'an hour']]) {
      const a = mk(),
        b = mk();
      for (let t = 0; t < secs - dt / 2; t += dt) a.tick(dt);
      b.away(secs);
      const A = all(a),
        B = all(b),
        say = `${name} there and away: ${JSON.stringify(A)} ${JSON.stringify(B)}`;
      ok(Math.abs(A.flies / B.flies - 1) < (secs > 60 ? 0.1 : 0.25), say);
      ok(Math.abs(A.recruits - B.recruits) <= 2 && Math.abs(A.egg - B.egg) <= 1 && Math.abs(A.rest - B.rest) <= 1 && A.boxes === B.boxes, say);
      ok(secs > 60 || A.cool === B.cool, say);
    }
    const a = mk(),
      b = mk();
    a.away(12 * 3600);
    b.away(72 * 3600);
    ok(near(a.state.run.made, b.state.run.made, 0.02) && all(b).boxes === 3 && all(b).egg === 0 && !sane(b), 'three days are worth as much as the pond goes on for, and three boxes');
    X.GENES.pop();
    delete X.GENE.power;
  }

  // --- a pond that has been put away and taken out again
  {
    const g = pond({ toads: { common: 200, peeper: 100, goliath: 3 } }),
      S = g.state,
      R = g.rares,
      [a, b] = [rare(g, 3, 'common', { e: ['storm', 'storm'], n: { loud: 2 }, w: 'dart' }), R.join(R.make(4, 'peeper'))];
    S.flies = 1e40;
    R.lay(a.u, b.u);
    R.lead(a.u);
    S.giga = { goliath: { n: 1000, m: 500, o: 100, k: 4, lv: 1 }, wood: { n: 1000, m: 500, o: 100, k: 4, lv: 1 } };
    S.flies = 0;
    g.recalc();
    for (let i = 0; i < 40; i++) g.tick(0.1);
    const again = s => TE.createGame(TE.loadText(TE.saveText(s)), 0);
    let h = again(S);
    ok(JSON.stringify(h.state) === JSON.stringify(S), 'a pond with rare ones in it comes back as it was');
    ok(near(h.derived.income, g.recalc().income) && near(h.rares.minute(), R.minute()) && h.rares.abilities().map(q => q.key).join() === R.abilities().map(q => q.key).join(), 'and is worth as much');
    // shut in the middle of an ability, and again before it happens for the second time
    g.on('cast', t => (t.mine = true));
    const t = R.cast('rare.' + a.u),
      n = R.worth(t);
    ok(!t.done && S.due > 0, 'it goes on');
    h = again(S);
    ok(Math.abs(h.state.flies - S.flies - n * 1.0) <= n * 0.02 && !h.state.due && h.state.cool['rare.' + a.u] === 200, `shut in the middle of it, it has been paid: ${h.state.flies - S.flies} of ${n}`);
    ok(!h.rares.cast('rare.' + a.u) && again(h.state).state.flies === h.state.flies, 'once');
    R.settle(t, 1);
    const s = S.flies;
    h = again(S);
    ok(S.due > 0 && h.state.flies > s, 'and what is still to come of it as well');
    for (let i = 0; i < 80; i++) g.tick(0.25);
    ok(!S.due && !R.open.length, 'afterwards nobody owes anybody anything');
    // older ponds, which have never heard of any of this
    const old = JSON.parse(JSON.stringify(g.state));
    for (const k of ['rares', 'lead', 'me', 'eggs', 'box', 'giga', 'cool', 'due']) delete old[k];
    delete old.run.pace;
    old.life.metas = X.FROM - 1;
    const early = TE.createGame(JSON.parse(JSON.stringify(old)), 0);
    for (let i = 0; i < 400; i++) early.tick(0.25);
    ok(!early.state.box.on, 'nobody loses a box before there have been two lives');
    old.life.metas = X.FROM;
    const o = TE.createGame(old, 0);
    for (let i = 0; i < 400; i++) o.tick(0.25);
    ok(!sane(o) && o.state.box.on === 1 && o.rares.abilities().length === 0, 'an older pond finds a box like any other');
  }

  // --- a pond that has been through something
  {
    const g = pond({ toads: { common: 200, peeper: 100 }, life: { ...TE.freshState(0).life, hatched: 1, gigas: 1, metas: 2 } }),
      S = g.state,
      R = g.rares;
    for (const [t, k] of [[3, 'common'], [1, 'peeper'], [2, 'dart'], [2, 'dart']]) R.join(R.make(t, k));
    S.rares[0].e = ['storm', 'gold'];
    S.flies = 1e30;
    R.lay(S.rares[0].u, S.rares[1].u);
    S.rares.slice(0, 3).forEach(r => R.lead(r.u));
    S.giga.goliath = { n: 1000, m: 500, o: 100, k: 4, lv: 1 };
    const [r, q] = [s => s.rares[0], s => s.rares[2]],
      WRONG = {
        'no genes': s => delete r(s).l,
        'half its genes': s => ((r(s).l = { c: ['blue'], z: null }), delete q(s).l.p),
        'genes nobody has': s => (r(s).l.c = ['tartan', 7]),
        'an unknown kind': s => ((r(s).k = 'newt'), (q(s).w = 'constructor')),
        'an unknown tier': s => ((r(s).t = 99), (q(s).t = -3)),
        'no tier': s => delete r(s).t,
        'soup in its blood': s => (r(s).e = ['soup', 'storm', 'gold', 'moss']),
        'no blood': s => delete r(s).e,
        'an unknown knack': s => (r(s).n = { juggling: 2, loud: -4, quick: 1e9, broody: 'x' }),
        'no name and no parents': s => ((r(s).m = 7), (r(s).p = 'Colin'), delete q(s).m),
        'numbers that are not numbers': s => Object.assign(r(s), { z: null, g: 'x', v: -2, u: null }),
        'the same number twice': s => (s.rares[1].u = s.rares[0].u),
        'nobody at all': s => s.rares.push(null, 7, 'frog', {}, []),
        'two in charge of one kind': s => (s.lead = [s.rares[2].u, s.rares[3].u, s.rares[2].u, 0, null]),
        'you, and you are nobody': s => (s.me = 98765),
        'you, in charge': s => (s.me = s.lead[0]),
        'two hundred of them': s => {
          for (let i = 0; i < 200; i++) s.rares.push({ ...JSON.parse(JSON.stringify(s.rares[i % 4])), u: 5000 + i });
        },
        'an egg with nobody in it': s => (delete s.eggs[0].c, (s.eggs[0].left = -5)),
        'an egg from nowhere': s => ((s.eggs[0] = { u: 1 }), s.eggs.push(null, 'egg')),
        'a table where there should be a list': s => ((s.rares = {}), (s.eggs = 'x'), (s.lead = 3)),
        'a list where there should be a table': s => ((s.giga = []), (s.cool = []), (s.box = [])),
        'a box that is less than nothing': s => (s.box = { on: 1, have: -2, next: null, afloat: 1e9, dry: 'x', kind: -1 }),
        'a giga frog without a number': s => (s.giga = { common: {}, newt: { n: 1 }, peeper: { n: -5, m: null, lv: 0, k: 'x' }, dart: 7 }),
        'rests for ever': s => (s.cool = { 'giga.goliath': 1e99, 'rare.1': -4, x: 'x' }),
        'toads that are less than nothing': s => ((s.free = { common: -50, peeper: null }), (s.toads.dart = -4), (s.uid = null)),
        'a debt for ever': s => (s.due = 1e99),
        'no idea how often': s => Object.assign(s.life, { boxes: 'x', hatched: -1, giga: 7, grown: null, tier: 99 })
      };
    for (const k in WRONG) {
      let said = '';
      try {
        const s = JSON.parse(JSON.stringify(S));
        WRONG[k](s);
        const h = TE.createGame(TE.loadText(TE.saveText(s)), 0),
          H = h.state,
          P = h.rares;
        h.tick(0.3);
        P.first();
        for (const r of H.rares.slice(0, 6)) {
          TE.rares.words(r.l);
          P.release(r.u);
        }
        P.join(P.make(2, 'dart'));
        P.join(P.make(1, 'cane'));
        P.lead(H.rares[H.rares.length - 1].u, 0);
        P.match(H.rares[0], H.rares[1]);
        for (const e of H.eggs.slice()) (e.left = 0), P.hatchEgg(e.u);
        for (const q of P.abilities()) P.cast(q.key);
        P.keepBox('dug');
        P.openBox(P.least());
        P.merge('common');
        for (let i = 0; i < 40; i++) h.tick(0.5);
        h.away(600);
        said = sane(h) || (new Set(H.rares.map(r => r.u)).size !== H.rares.length ? 'two with one number' : '') || (new Set(P.led().map(r => r.k)).size !== P.led().length ? 'two in charge of one kind' : '');
      } catch (e) {
        said = e.stack.split('\n').slice(0, 3).join(' ');
      }
      ok(!said, `a save with ${k} in it: ${said}`);
    }
  }

  // --- abilities: fourteen and thirty-six, each of which can be used, pays, and is over in the end
  {
    const giga = Object.fromEntries(KINDS.map(k => [k, { n: 1000, m: 500, o: 100, k: 4, lv: 1 }])),
      mk = (o = {}) => {
        seed = 4242;
        const g = pond({ toads: { common: 120, peeper: 80, redeye: 60, wood: 5 }, giga, ...o });
        g.state.life.metas = 3;
        g.recalc();
        return g;
      },
      use = (g, key, shown) => {
        g.on('cast', t => (t.mine = shown));
        const S = g.state,
          a = S.flies,
          one = g.derived.steady,
          t = g.rares.cast(key);
        let most = 0;
        for (let i = 0; i < 200; i++) {
          most = Math.max(most, g.rares.open.length);
          g.derived.toad = Object.fromEntries(KINDS.map(k => [k, { total: 0 }])); // nobody else catches anything, so that it can be counted
          g.derived.births = g.derived.caneRate = g.derived.reflex = g.derived.iceRate = 0;
          g.rares.tick(0.25);
        }
        return { t, n: (S.flies - a) / one, most, S };
      },
      name = {};
    for (const q of X.ABILITIES) name['giga.' + q.id] = q.name;
    const rares = [];
    for (const a of BLOOD) for (const b of BLOOD) rares.push([a, b]);
    const every = [...KINDS.map(k => ['giga.' + k]), ...rares];
    ok(every.length === 50 && new Set(rares.map(([a, b]) => X.BLENDS[a][b])).size === 36, 'there are fifty of them');
    for (const [a, b] of every)
      for (const when of [{}, { time: 0.7, rain: { left: 99, next: 9 }, quiet: 99, streak: { n: 60, left: 9 } }]) {
        const go = shown => {
            const g = mk({ ...when });
            Object.assign(g.state, JSON.parse(JSON.stringify(when)));
            let key = a;
            if (b) {
              const r = rare(g, 2, 'dart', { e: [a, b] });
              g.rares.lead(r.u);
              key = 'rare.' + r.u;
            }
            g.recalc();
            const u = use(g, key, shown);
            return { ...u, g, key };
          },
          quiet = go(false),
          loud = go(true),
          what = `${name[a] || X.BLENDS[a][b]}${when.time ? ' on the best of nights' : ''}`;
        ok(quiet.t && quiet.t.done && loud.t.done && loud.most >= 1 && !loud.g.rares.open.length && !loud.S.due, what + ' is over in the end');
        ok(near(quiet.n, loud.n, 0.02), `${what} pays the same whether somebody shows it or not: ${quiet.n.toFixed(1)} and ${loud.n.toFixed(1)}`);
        ok(quiet.n > 3 && quiet.n < 900, `${what} pays ${quiet.n.toFixed(0)} seconds of flies`);
        ok(loud.S.cool[loud.key] > 0 || loud.t.q.cool < 50.1, what + ' needs a rest afterwards');
        ok(!sane(loud.g) && !sane(quiet.g), what + ': ' + sane(loud.g) + sane(quiet.g));
      }
    // what it says on the button
    const g = mk(),
      S = g.state,
      R = g.rares,
      D = g.derived;
    const t1 = R.cast('giga.goliath'),
      t2 = R.cast('giga.clawed');
    ok(t1.best && t2.copied && t2.q.row.id === 'goliath' && t2.power === t1.power, 'the same again');
    S.rain.left = 99;
    S.life.secs += 20;
    S.cool = {};
    g.recalc();
    ok(R.cast('giga.goliath').power === 1 && R.cast('giga.clawed').power === 2, 'and twice as good if it is only a moment later');
    S.cool = {};
    S.life.secs += 20;
    ok(R.cast('giga.clawed').power === 1 && !R.cast('giga.clawed'), 'but not after a while');
    ok(R.cast('giga.nobody') === null && R.cast('rare.1') === null && R.cast('') === null, 'there is nothing else to press');
    // How well you do it is a little more or a little less. What your own tongue can do just now has nothing to do with it.
    g.on('cast', t => (t.mine = true));
    const pays = (key, score) => {
      S.cool = {};
      const c = R.cast(key),
        said = R.worth(c, score),
        a = S.flies;
      ok(R.settle(c, score) === said && S.flies - a === said && R.settle(c, score) === 0, key + ' pays what it said, once');
      return said;
    };
    ok(pays('giga.wood', 1) > pays('giga.wood', 0.5) && pays('giga.wood', 0.5) > pays('giga.wood', 0) && pays('giga.wood', 9) === pays('giga.wood', 1) && pays('giga.wood', NaN) === pays('giga.wood', 0), 'and more if it goes well');
    for (const u of ['reflex1', 'reflex2', 'reflex3', 'spit1', 'eyes', 'share1', 'share2']) S.up[u] = 1;
    g.recalc();
    const plain = pays('giga.wood', 1),
      took = D.income;
    S.buffs = { fire: 30, stare: 30, chill: 30, blaze: 30, bot: 30 };
    g.recalc();
    ok(D.income > took * 3 && near(pays('giga.wood', 1), plain, 0.01), 'a hot tongue does not make a frog throw further');
    S.buffs = { gilt: 30 };
    g.recalc();
    ok(near(pays('giga.wood', 1), plain * 2, 0.01), 'but when everything is worth double, it is as well');
    S.buffs = {};
    g.recalc();
    // the pile, and the three lumps
    S.cool = {};
    let c = R.cast('giga.cane');
    const heap = [0.45, 0.675, 1.0125];
    ok(near(c.pot, 0.3) && R.worth(c, 0) < plain && (c.pot = 9) && R.worth(c) <= D.steady * X.ABILITY.cane.secs * 4 * 2 + 1, 'the pile has a top');
    let gone = 0;
    for (let i = 0; i < 6000; i++) {
      c.pot = heap[i % 3];
      const n = R.dare(c);
      if (!n) gone++;
      else if (!near(n, heap[i % 3] * 1.5)) gone += 1e6;
    }
    ok(Math.abs(gone / 6000 - 0.13) < 0.015, 'and somebody comes for it about one time in eight: ' + gone);
    R.settle(c, 1);
    ok(R.dare(c) === 0, 'and not once it is yours');
    const found = {};
    for (let i = 0; i < 900; i++) {
      S.cool = {};
      S.specials = [];
      S.box.have = i % 4;
      c = R.cast('giga.purple');
      const n = S.box.have,
        l = R.dig(c, i % 5 === 4 ? 7 : i % 3);
      if (i % 5 === 4) {
        ok(l === null && c.dug === undefined, 'there are three of them');
        R.settle(c);
        continue;
      }
      found[l.what] = (found[l.what] || 0) + 1;
      ok(R.dig(c, 0) === null && S.box.have === n + (l.what === 'box' ? 1 : 0) && (l.what !== 'odd' || S.specials.some(s => s.uid === l.fly)), 'and you may have one');
      R.settle(c);
    }
    ok(found.flies > 150 && found.odd > 150 && found.worm > 60 && found.box > 25, 'with something in each: ' + JSON.stringify(found));
    // forty of them do not take turns in one place
    S.cool = {};
    S.life.hatched = S.life.gigas = 0;
    g.recalc();
    const many = Array.from({ length: 12 }, () => rare(g, 3, 'dart', { e: ['storm', 'gold'], c: 1 }));
    let used = 0;
    for (let k = 0; k < 2; k++)
      for (const r of many) {
        R.lead(r.u, 0);
        const c = R.cast('rare.' + r.u);
        if (c) used++, R.settle(c);
      }
    ok(used === 1, 'it is the place that needs the rest: ' + used);
    S.life.hatched = 1;
    S.cool = {};
    g.recalc();
    const [m, n] = many,
      q = R.abilities().find(q => q.rare);
    for (const r of S.lead.slice()) R.unlead(r);
    R.lead(m.u);
    R.settle(R.cast('rare.' + m.u));
    R.tick(120);
    n.k = 'cane';
    R.lead(n.u);
    R.settle(R.cast('rare.' + n.u));
    for (const r of [m, n]) R.unlead(r.u);
    ok(R.lead(m.u) && near(S.cool['rare.' + m.u], q.cool - 120) && R.lead(n.u) && near(S.cool['rare.' + n.u], q.cool), 'nobody has to rest for longer because they have changed places');
    S.life.hatched = 0;
    g.recalc();
    R.unlead(n.u);
    const fresh = rare(g, 3, 'dart', { e: ['storm', 'gold'] });
    R.lead(fresh.u, 0);
    ok(R.settle(R.cast('rare.' + fresh.u)) > 0, 'but whoever has never had a go does not have to wait');
    ok(R.abilities().find(q => q.key === 'rare.' + fresh.u).left > 0, 'and then it does');
    // quick is quick all the time
    S.cool = {};
    fresh.n = { quick: 5 };
    g.recalc();
    R.settle(R.cast('rare.' + fresh.u));
    const f = R.abilities().find(q => q.key === 'rare.' + fresh.u);
    ok(near(f.secs, f.cool / X.KNACK.quick.fx(5)[0][2]) && near(f.left, f.secs), 'somebody quick rests for less time');
    for (let i = 1; i < f.secs; i++) R.tick(1);
    ok(S.cool['rare.' + fresh.u] > 0, 'and for as long as it says');
    R.tick(1.01);
    ok(!S.cool['rare.' + fresh.u] && !sane(g), 'and not longer');
    S.life.hatched = S.life.gigas = 1;
    g.recalc();
    for (const [k, i] of [['peeper', 0], ['redeye', 1]]) R.lead(rare(g, 5, k, { n: { quick: 20, strong: 5 } }).u, i);
    S.me = rare(g, 5, 'dart', { n: { quick: 20 } }).u;
    g.recalc();
    ok(D.x('power.speed') > 5 && near(R.abilities().find(q => q.key === 'giga.goliath').secs, X.ABILITY.goliath.cool / 4), 'but there is an end to how quick anybody can be');
  }

  // --- anybody may do anything in any order, however large the numbers are
  for (const size of [1, 1e12, 1e36, 1e58]) {
    const g = pond(),
      S = g.state,
      R = g.rares,
      one = a => a[Math.floor(Math.random() * a.length)],
      some = () => (one(S.rares) || { u: 0 }).u;
    let come = 0,
      gone = 0,
      said = '';
    g.on('opened', () => come++).on('hatched', () => come++).on('released', () => gone++).on('cast', t => (t.mine = Math.random() < 0.5));
    S.life.metas = 3;
    S.golden = size > 1 ? size / 1e6 : 0;
    for (const q of X.TOADS) S.toads[q.id] = 5;
    g.recalc();
    const ACTS = [
      () => g.tick(Math.random() < 0.5 ? 0.02 : 9),
      () => g.gain(g.seconds(600)),
      () => R.openBox(one([R.least(), S.flies, S.flies / 2, 5])),
      () => ((S.box.next = 1), g.tick(1), g.tick(90)),
      () => R.keepBox(one(['tap', 'dug', 'away'])),
      () => R.fetchBox(),
      () => R.lead(some(), one([0, 1, 2, undefined, 9])),
      () => R.unlead(some()),
      () => S.rares.length > 6 && R.release(some()),
      () => (S.rares.forEach(r => (r.z = 0)), R.lay(some(), some()), R.lay(some(), some())),
      () => S.eggs[0] && R.warm(S.eggs[0].u),
      () => S.eggs[0] && (S.eggs[0].left = 0.01),
      () => S.eggs[0] && R.hatchEgg(S.eggs[0].u),
      () => R.abilities().forEach(q => R.cast(q.key)),
      () => R.open.slice().forEach(t => R.settle(t, Math.random())),
      () => R.open.forEach(t => (R.dare(t), R.dig(t, one([0, 1, 2])))),
      () => (S.free[one(KINDS)] = Math.floor(Math.random() * 4000)),
      () => R.ready().forEach(k => R.merge(k)),
      () => g.buyToad(one(KINDS), one([1, 10, 100])),
      () => g.away(one([20, 200, 900])),
      () => R.would(some(), one([0, 1])),
      () => Math.random() < 0.2 && (g.metamorphose(), g.hatch(one(['you', 'surinam', 'glass']), one(['garden', 'desert', 'frozen']), one([0, some()]))),
      () => Math.random() < 0.2 && g.refund(),
      () => (S.cool = {}),
      () => ((S.flags.egg = 1), g.wear(one(['top', 'snail']), Math.random() < 0.5), (S.flags.egg = 0))
    ];
    for (let i = 0; i < 700 && !said; i++) {
      const f = one(ACTS);
      try {
        f();
      } catch (e) {
        said = e.stack.split('\n').slice(0, 3).join(' ');
      }
      said =
        said ||
        sane(g) ||
        (S.rares.length !== come - gone ? `${S.rares.length} rares, and there should be ${come - gone}` : '') ||
        (S.box.have > g.derived.boxRoom ? 'too many boxes' : '') ||
        (S.lead.length > g.recalc().leadSlots || S.lead.some(u => !R.of(u) || u === S.me) ? 'somebody is in charge who should not be' : '') ||
        (S.flies > S.life.made * (1 + 1e-9) + 1e9 ? 'more flies than were ever caught' : '');
      if (said) said += ' after ' + f;
    }
    ok(!said, `seven hundred things at once, at ${size.toExponential(0)}: ${said}`);
    ok(come > 5 && S.life.casts > 20 && S.life.gigas > 3 && S.life.laid > 1, `and all of it happens: ${come} rares, ${S.life.casts} abilities, ${S.life.gigas} giga frogs, ${S.life.laid} eggs`);
  }

  // --- what costs flies is up to you
  {
    const g = pond({ toads: { common: 300, peeper: 200, redeye: 150, bullfrog: 90 }, life: { ...TE.freshState(0).life, metas: 2 } }),
      S = g.state,
      R = g.rares;
    for (const q of ['toadbuy', 'stretchbuy', 'upbuy', 'croakbuy']) S.genes[q] = 1;
    R.lead(rare(g, 3, 'common', { e: ['moss', 'gold'] }).u);
    rare(g, 2, 'peeper');
    S.giga.wood = { n: 1000, m: 500, o: 100, k: 4, lv: 1 };
    Object.assign(S.box, { on: 1, have: 1, next: 5 });
    g.gain(1e15);
    g.recalc();
    const spends = secs => {
      let n = 0;
      for (let t = 0; t < secs; t += 0.25) {
        const [a, b] = [S.flies, S.run.made];
        g.tick(0.25);
        n += S.run.made - b - (S.flies - a);
      }
      return n;
    };
    ok(spends(30) > 1e6, 'the instincts go shopping');
    for (const k of ['toads', 'stretch', 'up']) S.auto[k] = 0; // what the switches do
    const toads = JSON.stringify(S.toads);
    ok(spends(1800) === 0 && JSON.stringify(S.toads) === toads && S.box.have === 3 && !S.eggs.length, 'and when they have been told to stop, nobody spends a fly: not on toads, not on boxes, not on eggs');
  }

  // --- somebody who is told about something may stumble over it, and on a page that is no reason for the rules to stop
  {
    const late = [],
      clock = globalThis.setTimeout;
    globalThis.requestAnimationFrame = () => 0;
    globalThis.setTimeout = fn => late.push(fn);
    const g = pond({ giga: { goliath: { n: 1000, m: 500, o: 100, k: 4, lv: 1 } } }),
      S = g.state,
      heard = [];
    delete globalThis.requestAnimationFrame;
    g.on('cast', () => {
      throw new Error('a stone');
    }).on('cast', () => heard.push(1));
    const a = S.flies;
    for (let i = 0; i < 9; i++) (S.cool = {}), g.rares.cast('giga.goliath');
    globalThis.setTimeout = clock;
    let said = 0;
    for (const f of late)
      try {
        f();
      } catch (e) {
        said += e.message === 'a stone' ? 1 : 0;
      }
    ok(heard.length === 9 && S.flies > a && !g.rares.open.length && said === 3, `everybody else has heard it, it has been paid, and the page says so, but not for ever: ${heard.length}, ${said}`);
  }

  // --- and none of it is worked out more often than it has to be
  {
    const g = pond({ toads: { common: 300, surinam: 300, peeper: 200 }, giga: { surinam: { n: 1e6, m: 5e5, o: 100, k: 0, lv: 1 } } });
    g.rares.lead(rare(g, 4, 'peeper', { n: { bossy: 5 } }).u);
    for (let i = 0; i < 30; i++) g.tick(1 / 60);
    const a = g.derived.turn,
      n = g.state.free.common;
    for (let i = 0; i < 600; i++) g.tick(1 / 60);
    ok(g.state.free.common > n + 600 && g.derived.turn - a < 60, `ten seconds of a pond where somebody climbs out of somebody in every picture: ${g.derived.turn - a} times`);
  }
}
// 10 b. Where the giga frogs sit. Whoever there are, and however large the pond is: nobody is in front of the Moon or behind the count, both eyes of
// everybody are in the picture, nobody has the place of somebody else, and an army has room on its hill, or on its giga frog.
{
  const none = () => {},
    had = { scene: TE.scene, audio: TE.audio, answers: TE.answers, giants: TE.giants, gild: TE.gild },
    files = [...fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/src="js\/([\w-]+)\.js"/g)].map(m => m[1]);
  TE.scene = { join: none, stage: {}, puffUp: none, dpr: 1, somebody: q => q, SEATS: { common: [[0.39, -0.02], [0.64, -0.02], [0.84, -0.02]] }, toads: [], t: 0 };
  TE.audio = { SFX: {}, kit: {} };
  TE.answers = { THINGS: [], inOrder: none };
  for (const f of [...files.slice(0, files.indexOf('light')), 'paper-giants', 'gild', 'giants']) require(J(f + '.js')); // everybody who draws a toad
  const V = TE.scene,
    kinds = X.ABILITIES.map(q => q.id);
  V.waterY = v => V.H * (V.hz + (1 - V.hz) * (0.05 + 0.9 * v));
  V.depthOf = y => ((y / V.H - V.hz) / (1 - V.hz) - 0.05) / 0.9;
  let seen = 0,
    hidden = 0,
    lost = 0;
  for (const [W, H, hudW, hudH] of [[390, 380, 230, 62], [360, 300, 240, 62], [840, 800, 390, 93], [760, 414, 390, 93], [476, 390, 300, 62], [1400, 1100, 420, 93]]) {
    const U = Math.min(W, H * 1.15),
      at = `${W} by ${H}`;
    Object.assign(V, { W, H, U, hz: H / W > 1.25 ? 0.6 : 0.55, lane: true, hudW, hudH, moon: { x: 0.79, y: Math.min(0.25, Math.max(0.17, 0.115 + (0.1 * U) / H)), r: 0.1 } });
    const mx = 0.79 * W,
      my = V.moon.y * H,
      mr = 0.1 * U;
    V.hero = { x: W / 2, size: U * 0.215 };
    // And with the golden one in front of them, which is a large thing to see past: not in front of the Moon either, all of it in the picture, not much
    // smaller than it ought to be, and nearly everybody still sees out. The small ones have room at its feet.
    for (const n of [1, 3, 20]) {
      const q = TE.gild.put(n);
      ok(q.x - q.z * 0.8 > 0 && q.x + q.z * 0.98 <= W - 40 && q.z > U * 0.13, `${at}: the ${n}th golden one is in the picture, and large (${Math.round(q.x)}, ${(q.z / U).toFixed(2)})`);
      ok(Math.hypot(Math.max(0, Math.abs(q.x - mx) - q.z * 0.6), Math.max(0, q.y - q.z * 1.1 - my)) >= mr, `${at}: and not in front of the Moon`);
      ok(TE.gild.small(33) && TE.gild.small(33).every(isFinite), `${at}: thirty-four small ones have room round it`);
      for (let k = 1; k <= 14; k++) {
        const list = kinds.slice(0, k).map((id, spot) => ({ id, spot, k: 1.1 })),
          P = TE.giants.places(list);
        lost += TE.giants.blind(list, P).length;
        ok(Object.values(P).every(p => [p.x, p.y, p.z].every(isFinite) && p.z >= U * 0.08), `${at}: ${k} giga frogs have a place beside it`);
      }
    }
    TE.gild.put(0);
    for (let k = 1; k <= 14; k++)
      for (const lv of [1, 2, 9]) {
        const P = TE.giants.places(kinds.slice(0, k).map((id, spot) => ({ id, spot, hill: spot % 4 === 3, k: spot % 4 === 3 ? 1 : 1.2 * TE.giants.grownBy(lv) }))),
          list = Object.entries(P).map(([id, p]) => ({ ...p, up: kinds.indexOf(id) % 4 === 3 ? 0.985 : TE.giants.shape(id).top }));
        ok(list.length === k, `${at}: there is a place for each of ${k}`);
        const blind = TE.giants.blind(kinds.slice(0, k).map((id, spot) => ({ id, hill: spot % 4 === 3 })), P);
        seen += k;
        hidden += blind.length;
        ok(new Set(list.map(p => Math.round(p.x) + (p.front ? 'f' : 'b'))).size === k, `${at}: ${k} giga frogs, and no two in one place`);
        for (const p of list) {
          const top = p.base - (p.up - p.hide) * p.z,
            dx = Math.max(0, Math.abs(p.x - mx) - p.z * 0.4),
            dy = Math.max(0, top - my);
          ok(Math.hypot(dx, dy) >= mr, `${at}, ${k} of them: nobody is in front of the Moon (${Math.round(p.x)}, ${Math.round(top)})`);
          ok(!(p.x - p.z * 0.4 < hudW) || top >= hudH, `${at}, ${k} of them: nobody is behind the count`);
          ok(p.x - p.z * 0.38 >= 0 && p.x + p.z * 0.38 <= W, `${at}, ${k} of them: both eyes are in the picture`);
          ok(p.z >= U * 0.09 && p.hide <= 0.341, `${at}, ${k} of them: it is large, and its face is not under the ground (${(p.z / U).toFixed(2)}, ${p.hide.toFixed(2)})`);
        }
      }
    for (const giga of [false, true]) {
      const p = TE.giants.places([{ id: 'common', spot: 0, k: 1, hill: !giga }]).common,
        room = TE.giants.standing({ id: 'common', giga, to: p });
      ok(room.length >= (giga ? 40 : X.NEED), `${at}: room for ${room.length} on ${giga ? 'its head' : 'the hill'}`);
      ok(room.every(q => q.every(isFinite) && q[1] < 1), `${at}: and all of them above the ground`);
    }
  }
  ok(hidden <= seen * 0.02, `somebody sits in front of the eyes of ${hidden} of ${seen} giga frogs`);
  ok(lost <= seen * 0.03, `with a golden one it is ${lost} of ${seen}`);
  Object.assign(TE, had);
}
// 10a. The shop. What it says about a doubling, a stretch or a wait is true to the last fly.
{
  const g = fresh(),
    S = g.state,
    D = g.derived,
    m = TE.missing;
  for (const T of X.TOADS.concat(X.AXOLOTL))
    for (const own of [1, 9, 10, 24, 49, 160, 299, 300, 399, 1000]) {
      const axo = T.id === 'axolotl';
      if (axo) S.axo = own;
      else S.toads[T.id] = own;
      g.recalc();
      const k = g.toTwice(T.id);
      if (axo) ok(k === 0, `${T.id} never doubles, so nobody says so`);
      else ok(k > 0 && g.steps(own + k) === g.steps(own) + 1 && g.steps(own + k - 1) === g.steps(own), `${own} ${T.id}: ${k} more, and not one fewer`);
    }
  ok(X.TOADS.filter(T => !T.rate).map(T => T.id).join() === 'surinam', 'only one of them catches nothing');
}
{
  const g = fresh(),
    S = g.state,
    D = g.derived;
  g.gain(1e6);
  g.buyToad('common', 23);
  const k = g.toTwice('common'),
    each = D.toad.common.each,
    was = D.income,
    said = g.wouldAdd('common', k),
    cost = g.toadCost('common', k),
    had = S.flies;
  ok(k === 2 && g.buyToad('common', k), 'two more common toads, and there are twenty-five');
  ok(Math.abs(D.toad.common.each / each - 2) < 1e-9, 'and every one of them is twice as good');
  ok(Math.abs(D.income / was - 1 - said) < 1e-9 && had - S.flies === cost, `for the price it said, and with what it said: +${Math.round(said * 100)}%`);
  // so many to go, and with the last of them you are there
  S.flags.bent = 1;
  for (let i = 0, last = 0; i < 6; i++) {
    const n = g.stretchesTo(g.ladder[S.run.marks].m),
      at = S.run.marks;
    S.flies = 1e30;
    if (n > 1) g.buyStretch(n - 1);
    ok(n > 0 && S.run.marks === at && g.stretchesTo(g.ladder[at].m) === 1, `${n} to go to the ${g.ladder[at].id}, and one before that you are not there`);
    g.buyStretch();
    ok(S.run.marks > at, 'and then it gets there');
  }
}
{
  // as long as you can count along, it counts; after that it tells the time; and it never gives up on ten flies
  const m = TE.missing;
  ok(m(4, 0.2, 0.2) === '4 more flies' && m(3.2, 0, 0) === '4 more flies' && m(1, 0, 0) === '1 more fly' && m(30, 2.9, 40) === '30 more flies', 'thirty flies can be counted');
  ok(m(31, 2.9, 2.9) === 'in ' + TE.span(31 / 2.9) && m(4, 3, 3) === 'in ' + TE.span(4 / 3), 'and after that it is a matter of time');
  for (const pond of [0, 0.2, 2.9]) for (let n = 1; n <= 30; n++) ok(!/while|in /.test(m(n, pond, pond)), `${n} flies at ${pond} a second are not a while`);
  ok(m(1e12, 1, 1) === 'a while yet' && !/NaN|Inf/.test(m(1e300, 5, 0)), 'only what is not coming this month is');
}
{
  // The page itself needs a screen, so this only reads it. Nothing in the list may take up more room, or less, because you can suddenly pay.
  const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8').replace(/\/\*[^]*?\*\//g, ''),
    room = /(^|[;\s])((min-|max-)?(height|width)|padding|margin|display|font|line-height|grid|gap|border(-width)?|position|flex)[\w-]*:/;
  for (const [, who, what] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (/\.(can|now)\b/.test(who)) ok(!room.test(what), 'being able to pay moves something: ' + who.trim().replace(/\s+/g, ' '));
  const ui = fs.readFileSync(J('ui.js'), 'utf8');
  for (const c of ['line', 'open', 'grown', 'known', 'now', 'until', 'plus', 'name', 'what', 'taken'])
    ok(new RegExp(`['" .]${c}['" ]`).test(ui) && new RegExp(`\\.${c}\\b`).test(css), 'the shop and its stylesheet use the same word: ' + c);
  // The first shop comes in on the end of your tongue, once ever. Whoever has a pond already never sees that, and in Calm nothing slides.
  const page = fs.readFileSync(J('page.js'), 'utf8'),
    main = fs.readFileSync(J('main.js'), 'utf8');
  ok(/L\.metas \|\| \$\('#game'\)\.dataset\.stage !== '1'\) return;[^]{0,200}L\.caught >= 6\) F = /.test(page), 'the tongue only goes for a shop that is not there yet, and only in the first life');
  ok(/if \(stage > 1 && TE\.page\.fetching\(\)\) return;[^\n]*\n\s*U\.stage\(stage\);/.test(main), 'and the story waits for it');
  ok(/soft: V\.calm/.test(page) && /if \(!F\.soft\) return;/.test(page) && /'resize', \(\) => F/.test(page), 'in Calm it comes up slowly, and it does not mind being turned round');
  ok(/noHero = true;\s*TE\.mirror\.again\(\);\s*V\.bg\.back\([^\n]*\s*V\.noHero = false;/.test(page) && /again: \(\) =>/.test(fs.readFileSync(J('mirror.js'), 'utf8')), 'and he is not in the water where he does not sit any more');
  ok(TE.text.SAY.shop.length <= 62 && /SAY\.shop/.test(page), 'and what he says about it fits on a phone in one breath');
  ok(/60fr\) minmax\(0, 40fr\)/.test(css) && /max-height: 739px\) \{\s*#game \{\s*--halves: minmax\(0, 55fr\) minmax\(0, 45fr\)/.test(css), 'three fifths of a phone are the pond, and a little less where it is short');
  // where the Moon stands on a phone, and the town in the drain that is lower there
  const drain = fs.readFileSync(J('ponds-a.js'), 'utf8');
  ok(/S\.moon\.x = lerp\(0\.64, 0\.79, clamp\(\(S\.W - 430\)/.test(fs.readFileSync(J('scene.js'), 'utf8')) && (drain.match(/moonAt\(\)/g) || []).length === 2 && !/[*-] 0\.79\b/.test(drain), 'the skyline follows the Moon');
}
// A pond that was there before the numbers of today (data.js, X.BEFORE): nothing in it is worse than it was, and what has changed comes with the next life, or not at all.
{
  const B = X.BEFORE,
    close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.abs(b),
    clone = o => JSON.parse(JSON.stringify(o)),
    before = o => {
      const q = clone(o);
      delete q.terms;
      delete q.run.terms;
      return q;
    },
    later = B.fx.map(f => f[0].slice(5)),
    make = (o = {}) => {
      const g = fresh(),
        S = g.state;
      Object.assign(S.life, { metas: 3, caught: 900, secs: 9e3, made: 1e13 });
      Object.assign(S.run, { made: 9e12, secs: 900, stretch: 40, lift: 2 });
      S.based = 10 * Math.pow(1e12 / 8e8, 0.15);
      S.laid = 40;
      for (const id of later.concat('common', 'peeper')) S.toads[id] = 30;
      Object.assign(S, o);
      g.recalc();
      return g;
    };
  ok(B.at <= X.META_AT && B.k >= X.SPAWN.k && B.grow <= X.STRETCH.grow && B.fx.every(f => f[2] >= 1), 'the numbers of before are kinder, or there would be no reason to keep them');
  ok(later.length === 7 && later.every(id => X.TOAD[id]), 'they name toads that there are');
  for (const course of [0, 3]) {
    const now = make({ course, flung: { at: 0, m: 0, w: course ? 45 : 0 } }),
      old = TE.createGame(before(now.state), 0),
      where = course ? ', after the first Moon' : '';
    old.recalc();
    const S = old.state;
    ok(S.terms === 0 && S.run.terms === 0 && now.state.terms === 1 && now.state.run.terms === 1, 'an old pond is known by what it does not say' + where);
    if (!course) ok(close(old.stretchCost(), X.STRETCH.cost * Math.pow(B.grow, 40)), 'the next stretch costs what it did');
    ok(old.stretchCost() <= now.stretchCost(), 'and no more than it would today' + where);
    for (const [k, , v] of B.fx) {
      const id = k.slice(5);
      ok(close(old.derived.toad[id].each, now.derived.toad[id].each * v), `${id} catches what it did, in a life that has begun` + where);
    }
    ok(close(old.derived.toad.peeper.each, now.derived.toad.peeper.each), 'and the others are as they are' + where);
    ok(old.derived.spawnNow === Math.floor(10 * Math.pow(1e13 / 8e8, 0.15) - S.based), 'spawn is paid as before' + where);
    ok(close(old.madeFor(old.derived.spawnNow + 1), 8e8 * Math.pow((old.derived.spawnNow + 1 + S.based) / 10, 1 / 0.15)), 'and what the next one takes is reckoned the same way' + where);
    // Tomorrow it is still the same life.
    const again = TE.createGame(TE.loadText(TE.saveText(S)), 0);
    again.recalc();
    ok(again.state.run.terms === 0 && again.state.terms === 0 && again.stretchCost() === old.stretchCost() && close(again.derived.perSecAll, old.derived.perSecAll), 'and tomorrow as well' + where);
    // The next life has what everybody has, only the spawn stays.
    ok(old.metamorphose() > 0 && S.run.terms === 1 && S.terms === 0, 'the next life begins like any other, but for the spawn' + where);
    ok(close(S.based, 10 * Math.pow(1e13 / 8e8, 0.15)), 'which goes on from where it was' + where);
    S.toads.glass = 1;
    old.recalc();
    ok(!old.ledger().some(q => q.what === 'before'), 'and nobody has any old habits left' + where);
  }
  {
    const g = make(),
      egg = clone(g.state);
    egg.run = { ...before(g.state).run, secs: 0, made: 0, stretch: 0, lift: 0 };
    delete egg.terms;
    const h = TE.createGame(egg, 0).state;
    ok(h.terms === 0 && h.run.terms === 1, 'a life that has not begun is not an old one');
    const first = TE.createGame(before({ ...g.state, based: 0, laid: 0, life: { ...g.state.life, metas: 0, made: 1e9 }, run: { ...g.state.run, made: 1e9 } }), 0);
    first.recalc();
    ok(first.derived.canMeta && first.derived.spawnNow === 10 && first.ripe() > 1, 'who was ready for the first egg still is');
    ok(TE.createGame(null, 0).state.terms === 1, 'and a new pond is new');
  }
}

// Something new for every kind that is there early: between a hundred million flies and ten quadrillion the next improvement is never more than eighty times as dear.
for (const T of X.TOADS) {
  const c = X.UPGRADES.filter(u => u.who === T.id && !u.royal && u.cost > 1e8).map(u => u.cost).sort((a, b) => a - b);
  for (let i = 1; i < c.length && c[i - 1] < 1e16; i++) ok(c[i] / c[i - 1] <= 80, `${T.name}: after an improvement for ${c[i - 1].toExponential(1)} flies there is nothing until ${c[i].toExponential(1)}`);
}
// The young that climb out while nobody is there: an hour of them, and then a tenth as many, however long it is (X.ALONE). All else goes on. And her card says so.
{
  const after = secs => {
      const g = fresh(),
        S = g.state;
      Object.assign(S.toads, { common: 60, surinam: 30 });
      S.life.caught = 1;
      g.recalc();
      const each = g.derived.births,
        r = g.away(secs);
      return { born: r.born / each, flies: r.flies };
    },
    [half, hour, night] = [1800, 3600, 8 * 3600].map(after);
  ok(Math.abs(half.born / 1800 - 1) < 0.02 && Math.abs(hour.born / 3600 - 1) < 0.02, `half an hour away is half an hour of young: ${half.born.toFixed(0)}, and an hour is an hour: ${hour.born.toFixed(0)}`);
  const young = X.ALONE.full + (8 * 3600 - X.ALONE.full) * X.ALONE.slow;
  ok(Math.abs(night.born / young - 1) < 0.02 && night.flies > hour.flies * 6, `a night away is an hour of young, and a tenth of the rest, and a night of flies: ${night.born.toFixed(0)}, ${(night.flies / hour.flies).toFixed(1)}`);
  ok(X.ALONE.full === 3600 && X.ALONE.slow === 0.1 && /away for an hour, a tenth/.test(X.TOAD.surinam.rule), 'and she says that she slows down, with the numbers that are true');
}

// 10b. What is given (core.js, gift): never more than half of what the life has eaten, and late it is more seconds of flies.
{
  const at = (metas, made, eclipses = 0) => {
      const g = fresh(),
        S = g.state;
      Object.assign(S.life, { metas, eclipses, caught: 1000 });
      S.toads.common = 40;
      S.run.made = made;
      S.flags.gold1 = 1;
      S.nextSpecial = 1e9;
      g.recalc();
      return g;
    },
    LOTS = 1e12,
    times = (metas, eclipses) => {
      const g = at(metas, LOTS, eclipses);
      return g.gift(10) / g.seconds(10);
    };
  for (const [life, k] of [[1, 1], [2, 1], [6, 1], [7, 1.1], [11, 1.5], [16, 2], [17, 2], [60, 2]]) ok(Math.abs(times(life - 1, 0) - k) < 1e-9, `in life ${life} a gift is ${times(life - 1, 0)} times what it says, and not ${k}`);
  ok(times(0, 1) === X.GIFT.moon && times(40, 9) === X.GIFT.moon && X.GIFT.moon > X.GIFT.most, 'and after the first Moon it is more than ever before');
  // Everybody who gives goes by it.
  const pays = {
    'a golden fly': g => (g.wrap({ type: 'gold' }), g.unwrap(0).n - 15 * g.derived.click * (1 + g.derived.streakStep)),
    'a robber fly': g => (g.wrap({ type: 'robber' }), g.unwrap(0).n),
    'a time fly': g => (g.wrap({ type: 'time' }), g.unwrap(0).n),
    'the lord of the flies': g => (g.wrap({ type: 'lord' }), g.unwrap(0).n),
    'a pair': g => {
      let n = 0;
      g.on('pair', r => (n = r.n));
      for (const type of ['house', 'fire']) (g.state.web = [{ type }]), g.unwrap(0);
      return n;
    },
    'the fly on the wall': g => g.wall(),
    'a mouthful of midges': g => g.mouthful(500),
    'a bet': g => g.bonus(500),
    'the parcel': g => g.parcel()
  };
  for (const [who, take] of Object.entries(pays)) {
    const poor = at(0, 100),
      n = take(poor);
    ok(n > 40 && n <= 66, `${who} brings half of what there has been, and not ${n.toFixed(1)} flies of a hundred`);
    ok(poor.state.run.made >= 100 + Math.floor(n) - 1, who + ' is counted');
    const g = at(0, LOTS),
      late = at(15, LOTS),
      a = take(g),
      b = take(late),
      k = late.seconds(1) / g.seconds(1);
    ok(a > 0 && Math.abs(b / a / k - 2) < 0.12, `${who} is worth twice as many seconds in life 16: ${(b / a / k).toFixed(2)}`);
  }
  {
    const g = at(0, 0);
    ok(g.gift(1e6) === X.GIFT.least && g.wall() === 20, 'and there is something for somebody who has nothing yet');
  }
  // The Croak and the abilities are not given. They pay what they say, in any life.
  {
    const croak = metas => {
      const g = at(metas, 1);
      g.state.up.croak1 = 1;
      g.recalc();
      let n = 0;
      g.on('croak', p => (n = p.n));
      g.croak();
      return n / g.seconds(1);
    };
    ok(croak(0) > 12 && Math.abs(croak(0) - croak(20)) < 1, 'the Croak pays the same seconds early and late, and does not care what has been eaten');
  }
  // Nothing promises so many seconds of flies any more, unless it keeps to it.
  for (const q of X.SPECIALS) if (q.secs) ok(!/second|minute/.test(q.text), q.id + ' promises a time: ' + q.text);
  ok(!/seconds of flies/.test(fs.readFileSync(J('pairs.js'), 'utf8')), 'and so do the pairs');

  // What turns up for whoever is there goes by the same clock on the page and for the bot.
  const g = at(0, LOTS),
    S = g.state;
  S.life.secs = 419;
  ok(!g.toWall(true) && !S.flags.wallAt, 'nobody is on the wall in the first seven minutes');
  S.life.secs = 421;
  ok(!g.toWall(true) && Math.abs(S.flags.wallAt - 441) < 1e-9, 'and then after twenty seconds');
  S.life.secs = 442;
  ok(!g.toWall(false) && S.flags.wallAt && g.toWall(true) && !S.flags.wallAt, 'it waits until there is room on the wall');
  g.wall();
  g.toWall(true);
  ok(S.flags.wallAt >= 442 + 300 && S.flags.wallAt <= 442 + 620, 'the next one takes five to ten minutes');
  const h = fresh();
  h.state.life.caught = 30;
  h.state.nextSpecial = 1e9;
  h.state.run.secs = 104;
  h.firsts();
  ok(!h.state.specials.length, 'not yet');
  h.state.run.secs = 106;
  h.firsts();
  h.firsts();
  ok(h.state.specials.length === 1 && h.state.specials[0].type === 'gold', 'the first golden fly comes once');
  h.state.run.secs = 291;
  h.firsts();
  ok(h.state.rain.left === 38 && h.state.flags.rain, 'and so does the first rain');
  const main = fs.readFileSync(J('main.js'), 'utf8'),
    swarms = fs.readFileSync(J('swarms.js'), 'utf8'),
    bets = fs.readFileSync(J('bets.js'), 'utf8'),
    bot = fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8');
  ok(/g\.toWall\(/.test(main) && /g\.firsts\(\)/.test(main) && /g\.parcel\(\)/.test(main) && /mayPast\(\)/.test(swarms) && /X\.PASTS\.every/.test(swarms) && /mayBet\(\)/.test(bets) && /DATA|data\.BETS/.test(bets), 'the page asks the rules');
  for (const k of ["'text'", 'g.toWall(', 'g.firsts()', 'g.mayPast()', 'g.mayBet()', 'g.mouthful(', 'X.PASTS.every', 'X.BETS.every']) ok(bot.includes(k), 'the bot leaves something out: ' + k);
}
// 11. What happens in the sky: js/swarms.js moves it about, but what it is worth is decided here.
{
  const g = fresh(),
    S = g.state;
  S.toads.common = 40;
  S.flags.bent = 1;
  S.run.made = 1e9;
  g.recalc();
  const one = g.seconds(1),
    a = S.flies,
    n0 = S.streak.n,
    c0 = S.life.caught;
  let sum = 0;
  for (let left = 150; left > 0; left -= 16) sum += g.mouthful((X.MIDGES * Math.min(16, left)) / 150);
  ok(Math.abs(sum / one - X.MIDGES) < 0.2 && S.flies - a === sum, `an evening of midges is worth ${X.MIDGES} seconds, however it is eaten: ${(sum / one).toFixed(2)}`);
  ok(S.streak.n === n0 + 10 && S.quiet === 0, 'a mouthful is one more in a row, and you were there');
  ok(S.life.caught === c0, 'but nobody has counted them');
  ok(g.mouthful(1e-9) === 1, 'and it is never worth nothing');
  ok(X.MIDGES + X.MIDGES_ALL <= 20 && X.PAST[0] < X.PAST[1] && X.PAST[1] <= 12, 'none of it is worth waiting for if you would rather not');
}
{
  const g = fresh(),
    S = g.state;
  let n = 0;
  g.on('dusk', () => n++);
  S.flags.night = 1;
  S.time = 0.1;
  for (let i = 0; i < 4200; i++) g.tick(0.1);
  ok(n === 1, 'it gets dark once a day: ' + n);
  S.time = 0.45;
  g.unwrap(S.web.push({ type: 'time', ate: 0 }) - 1);
  ok(n === 2 && S.time > 0.5, 'even if a time fly moves the clock past it');
  g.away(7 * 3600);
  ok(n === 2, 'and nobody is told about the evenings they were not there for');
}
{
  const g = fresh(),
    S = g.state,
    by = [];
  g.on('croak', c => by.push(!!c.auto));
  S.up.croak1 = 1;
  S.genes.croakbuy = 1;
  g.recalc();
  g.croak();
  S.croak = 0;
  for (let i = 0; i < 20 && by.length < 2; i++) g.tick(0.1);
  ok(by.join() === 'false,true', 'a croak knows whether it was you: ' + by);
}
// Abilities, the way js/acts.js uses the rules: whoever shows one says how it went, and it is paid once, whatever they do.
{
  const g = fresh(),
    S = g.state,
    R = g.rares,
    ends = [],
    one = { n: 1000, m: 500, o: 100, k: 3, lv: 1 };
  let mine = false;
  g.on('cast', t => mine && (t.mine = true)).on('castEnd', p => ends.push(p));
  S.toads.common = 40;
  S.giga = { peeper: { ...one }, redeye: { ...one }, glass: { ...one }, clawed: { ...one } };
  g.recalc();
  let t = R.cast('giga.peeper');
  ok(t.done && ends.length === 1 && ends[0].cast === t && ends[0].n > 0 && !ends[0].away, 'an ability that nobody shows is over at once, and paid');
  ok(!R.cast('giga.peeper') && R.abilities().find(q => q.key === 'giga.peeper').left > 0, 'and then it rests');
  mine = true;
  t = R.cast('giga.redeye');
  ok(!t.done && R.open.includes(t) && !t.auto && !t.away, 'one that somebody shows goes on until they say so');
  const a = S.flies,
    n1 = R.settle(t, 1);
  ok(R.settle(t, 1) === 0 && ends.length === 2 && S.flies - a === n1 && !R.open.length, 'and is paid once, however often they say so');
  t = R.cast('giga.clawed');
  ok(t.copy && t.q.key === 'giga.redeye', 'the clawed frog does what was done last');
  for (let i = 0; i < (t.time + 8) * 4; i++) g.tick(0.25);
  ok(t.done && ends.length === 3, 'one that is never said to be over is over in the end');
  t = R.cast('giga.glass', { auto: true });
  g.away(600);
  ok(t.done && t.auto && ends.length === 4 && ends[3].away, 'and if you have gone out in the middle of it, it says so');
  // The page and the pond cannot run here, so this only reads what they have to say.
  const read = f => fs.readFileSync(J(f), 'utf8'),
    acts = read('acts.js'),
    part = (from, to) => acts.slice(acts.indexOf(from), acts.indexOf(to, acts.indexOf(from))),
    why = part('const WHY = {', '},'),
    tricks = part('const TRICKS = {', '\n  };'),
    hints = part('const HINT = {', '\n  };');
  for (const k in X.WHEN) ok(new RegExp(`\\b${k}: '`).test(why), 'there is a word for being twice as good: ' + k);
  for (const q of X.ABILITIES) {
    ok(X.WHEN[q.best], `${q.id} is at its best at a time that there is: ${q.best}`);
    ok(q.id === 'clawed' || new RegExp(`\\n    ${q.id}[(:]`).test(tricks), 'a hundred of them have a small trick: ' + q.id);
  }
  for (const [, from, id] of hints.matchAll(/'(giga|verb)\.(\w+)'/g)) ok(from === 'giga' ? X.ABILITY[id] : X.VERBS[id], 'somebody is told what to do about something that exists: ' + id);
  for (const b of ['stare', 'chill']) ok(X.BUFF[b].fx[0][0] === 'hand' && X.BUFF[b].fx[0][2] > 1, 'your own catches are worth more: ' + b); // acts.js says how much
}
// A press is never lost. acts.js itself, with a pond that has nothing in it but a clock, and a trick that bows for a second after it is done. Whoever
// presses "Same again" as soon as there is room gets all of it, and whoever presses while there is no room is told so, and has not used anything up.
{
  const hooks = { step: [] },
    asked = [],
    nobody = new Proxy(() => nobody, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : nobody), set: () => true }),
    V = {
      ...{ t: 0, W: 800, H: 600, U: 600, clear: 0, stage: {}, toads: [], flies: [], gliders: [], hero: { x: 0, y: 0, size: 1 }, NO_PAD: {} },
      join: (where, fn) => (hooks[where] = hooks[where] || []).push(fn),
      taken: () => false,
      pop: () => ({}),
      after() {},
      ripple() {},
      oops(e) {
        throw e;
      }
    },
    page = { TE: { ...TE, scene: V, audio: { sfx() {} }, draw: {}, toads: { HAT_TALL: {} }, ui: { el: () => nobody, set() {}, owe: () => () => {} }, paperPage: { on: false, bound() {} }, strip: { use: k => (asked.push(k), false) } } },
    text = fs.readFileSync(J('acts-a.js'), 'utf8'),
    turns = text.slice(text.indexOf('  // What is on just now, one of each sort'), text.indexOf('/* ---------- who is who'));
  new Function('window', 'document', fs.readFileSync(J('acts.js'), 'utf8'))(page, { querySelector: () => ({ classList: { add() {}, remove() {} }, matches: () => false, append() {} }) });
  ok(/const act = /.test(turns), 'whose turn it is can still be found in acts-a.js');
  const act = new Function('V', 'TE', turns + '; return act')(V, page.TE),
    g = fresh(),
    S = g.state,
    R = g.rares,
    ons = { peeper: 0, bullfrog: 0 },
    go = secs => {
      for (let i = 0; i < secs * 20; i++) {
        V.t += 0.05;
        g.tick(0.05);
        for (const fn of hooks.step) fn(0.05);
      }
    },
    press = key => {
      S.cool = {};
      return R.cast('giga.' + key);
    };
  page.TE.game = g;
  S.toads.common = 40;
  for (const id of ['peeper', 'bullfrog', 'clawed']) S.giga[id] = { n: 1000, m: 500, o: 100, k: 3, lv: 1 };
  g.recalc();
  page.TE.acts.wire(g);
  for (const id in ons)
    page.TE.acts.add('giga.' + id, {
      cast: act(id, (s, t, done) => {
        ons[id]++;
        s.step = () => {
          if (s.time > 2) s.last = true;
          if (s.time > 2) done(1);
          return s.time > 3;
        };
        s.end = () => done(0.5);
      })
    });
  for (const id in ons) {
    const t = press(id);
    ok(t && !t.done && page.TE.acts.now === t, 'it is on: ' + id);
    go(1);
    asked.length = 0;
    const other = id === 'peeper' ? 'bullfrog' : 'peeper';
    ok(press(other) === null && asked.join() === 'giga.' + other && !S.cool['giga.' + other], 'one thing at a time, and the row of buttons says so, whoever was asked: ' + asked);
    for (let i = 0; i < 100 && !t.done; i++) go(0.05);
    let c = null;
    for (let i = 0; i < 100 && !(c = press('clawed')); i++) go(0.05); // over and over, as anybody would
    ok(c && c.copy && !c.done && page.TE.acts.now === c && ons[id] === 2, `the clawed frog does it again while ${id} is still taking its bow, and is not paid for nothing`);
    go(1.5);
    ok(!c.done, 'and it goes on for as long as the first one');
    go(4);
    ok(c.done && !page.TE.acts.full(), 'and then there is room again');
    if (id !== 'bullfrog') continue;
    // somebody else has set it off, and nobody has pressed anything
    S.cool = {};
    const a = R.cast('giga.' + id, { auto: true });
    go(1);
    c = press('clawed');
    ok(a.done && c && !c.done && page.TE.acts.now === c && ons[id] === 4, 'whoever presses a button comes first, and gets it from the beginning');
    go(6);
  }
  // one that breaks its word
  page.TE.acts.add('giga.peeper', { cast() {} });
  const t = press('peeper');
  go(t.time + 2);
  ok(!t.done && page.TE.acts.full(), 'one that says nothing goes on for a little longer');
  go(4);
  ok(t.done && !page.TE.acts.full(), 'but not for ever');
}
// What comes out of an egg can be seen: every verb and every mod in rares.js has somebody in acts-d.js to show it, in colours of its own.
{
  const file = fs.readFileSync(J('acts-d.js'), 'utf8'),
    table = name => (file.match(new RegExp(`const ${name} = \\{([\\s\\S]*?)\\n  \\};`)) || ['', ''])[1],
    ids = X.ELEMENTS.map(q => q.id);
  for (const k of [X.VERBS, X.MODS, X.BLENDS]) ok(Object.keys(k).join() === ids.join(), 'verbs, mods and blends are the six elements: ' + Object.keys(k));
  for (const id of ids) {
    ok(file.includes(`VERB.${id} = {`), `the verb ${id} has nobody to show it`);
    ok(file.includes(`MOD.${id} = {`), `the mod ${id} has nobody to show it`);
    for (const t of ['BLOOD', 'SKY', 'HEAT', 'GREEN', 'SIGN', 'SMALL']) ok(new RegExp(`\\n    ${id}[:(]`).test(table(t)), `${id} has no line in ${t}`);
  }
  // lightning: eight times, all of it in the time there is, and never more than three in any one second, for whoever is sensitive to that
  const at = JSON.parse((file.match(/STRIKES = (\[[^\]]+\])/) || ['', '[]'])[1]).map(k => k * X.VERBS.storm.time);
  ok(at.length === 8 && at[7] < X.VERBS.storm.time, 'it strikes eight times, in time: ' + at);
  for (const t of at) ok(at.filter(q => q >= t && q < t + 1).length < 4, 'no more than three in one second, from ' + t);
  // pink is a tongue, or a price
  const pink = (file.match(/#[0-9a-f]{6}\b/g) || []).filter(h => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
      top = Math.max(r, g, b),
      low = Math.min(r, g, b);
    if (r !== top || top - low < 90 || top + low < 250) return false;
    const hue = (60 * (g - b)) / (top - low);
    return hue < -2 && hue > -45;
  });
  ok(!pink.length, 'something out of an egg is pink: ' + pink);
}
// 12. What a finger finds in the water. The ponds are painted with a pen that leaves no mark, to hear what is standing where.
{
  const pen = new Proxy(
    { canvas: { width: 700, height: 700 } },
    { get: (t, k) => (k in t ? t[k] : /Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => ({ a: 1 })), set: (t, k, v) => ((t[k] = v), true) }
  );
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  for (const f of ['art', 'sheet-table', 'lost', 'sheets', 'paper-pond', 'paper-ponds', 'backdrop', 'ponds-a', 'ponds-b']) require(J(f + '.js'));
  // they are handed to every() and some(), which put a number behind the name. With a second argument the whole pond was once left out of paper
  for (const f of ['ready', 'has', 'coming']) ok(TE.sheets[f].length === 1, `TE.sheets.${f} knows of nothing but a name`);
  const B = TE.backdrop,
    paint = (pond, stems, t = 3) => B.create().front(pen, 700, 700, { pond, t, stems });
  for (const p of X.PONDS) {
    const id = p.id,
      part = ['frozen', 'desert'].includes(id); // these are not all water
    let wet = 0;
    for (let i = 0; i < 400; i++) if (B.wetAt(id, ((i % 20) + 0.5) / 20, (Math.floor(i / 20) + 0.5) / 20)) wet++;
    ok(part ? wet > 20 && wet < 340 : wet === 400, `${id}: ${wet} of 400 places are water`);
    ok(!B.wetAt(id, 0.5, -0.1), id + ': there is no water above the bank');
    const stems = [];
    paint(id, stems);
    ok(stems.length >= 10, `${id}: a finger has something to go through at the front (${stems.length})`);
    ok(stems.every(q => [q.x, q.y, q.h, q.tip, q.turn].every(isFinite) && q.h > 0 && q.push === 0), id + ': and every plant says where it stands');
    const first = stems[0],
      many = stems.length;
    first.push = 20;
    first.bare = 1;
    paint(id, stems, 4);
    ok(stems.length === many && stems[0] === first && first.push === 20, id + ': each finds its own place again in the next picture');
  }
  const heads = id => {
    const stems = [];
    paint(id, stems);
    return stems.filter(q => q.is === 'cattail').length;
  };
  ok(heads('garden') === 4 && heads('golf') === 8 && heads('frozen') === 4, 'the cattails have their heads on');
}
// 13. The eggs of the rare ones. Painted with a pen that leaves no mark and complains about numbers that are not numbers.
{
  const wrong = [],
    pen = new Proxy(
      { canvas: { width: 700, height: 700 } },
      {
        get: (t, k) =>
          k in t
            ? t[k]
            : (...a) => {
                if (a.some(v => typeof v === 'number' && !isFinite(v))) wrong.push(String(k));
                return /Gradient/.test(k) ? { addColorStop() {} } : /^(get|create)ImageData$/.test(k) ? { data: new Uint8Array(a[a.length - 2] * a[a.length - 1] * 4) } : { a: 1, b: 0, setTransform() {} };
              },
        set: (t, k, v) => ((t[k] = v), true)
      }
    );
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  globalThis.DOMMatrix = class {}; // the eggs that are cut out of paper ask for these two
  globalThis.Path2D = function () {
    return pen;
  };
  for (const f of ['toads', 'variants', 'paper-nest', 'eggs']) require(J(f + '.js'));
  if (TE.sheets) TE.sheets.off = true; // there is no paper to be had in here
  const g = fresh(),
    S = g.state,
    R = g.rares,
    E = TE.eggs,
    seen = new Set();
  g.recalc();
  // every kind lays, every marking and every sort of skin comes out in jelly, and so does whatever is in the blood
  for (const q of X.ABILITIES) ok(!!E.BEDS[E.BED[q.id]], 'there is a way this one lays its eggs: ' + q.id);
  for (const [id] of X.GENOME.p) ok(!!E.MARKS[id], 'there is a way this looks in jelly: ' + id);
  for (const q of X.ELEMENTS) ok(!!E.BLOOD[q.id], 'there is something of this in the jelly: ' + q.id);
  for (let i = 0; i < 260; i++) {
    S.rares = [];
    S.eggs = [];
    S.flies = 1e60;
    const [a, b] = [0, 1].map(j => R.join(R.make((i + j) % 5, X.ABILITIES[(i * (j ? 5 : 1) + j) % X.ABILITIES.length].id)));
    a.l.p = [X.GENOME.p[i % 12][0], X.GENOME.p[i % 12][0]];
    b.l.x = [X.GENOME.x[i % 10][0], X.GENOME.x[i % 10][0]];
    a.l.a = [X.GENOME.a[i % 7][0], X.GENOME.a[i % 7][0]];
    const e = R.lay(a.u, b.u),
      P = E.plan(e);
    seen.add([P.one, P.two, P.bed, P.rx.toFixed(1), P.win.toFixed(2)].join());
    ok(P.air === e.c.t + 1 && P.blood[0] === e.c.e[0], 'whoever counts the bubbles knows how rare it is');
    for (const k of [0, 0.05, 0.12, 0.3, 0.6, 0.74, 0.86, 0.9, 1]) E.draw(pen, e, 50, 50, 70, { t: i * 1.7 + k, k, ripe: k === 1, squash: k - 0.5, clear: i % 9 ? 0 : k, dpr: 2 });
    E.bed(pen, e, 50, 50, 70, true, { dpr: 2 });
  }
  ok(!wrong.length, 'an egg can be painted at every age: ' + [...new Set(wrong)]);
  ok(seen.size === 260, 'and no two of them are the same: ' + seen.size);
  E.draw(pen, { u: 0, a: { k: 'dart', l: R.make(2, 'dart').l, e: ['frost'] }, b: { k: 'cane', l: R.make(1, 'cane').l, e: ['gold'] }, secs: 100, left: 60, warm: 0, s: 77, c: {} }, 0, 0, 60, { t: 1, k: 0.4 });
  ok(!wrong.length, 'not even one that nobody has laid');
  if (TE.sheets) TE.sheets.off = false;
}
{
  // However an egg gets there, it says when it is ready, once.
  const g = fresh(),
    S = g.state,
    R = g.rares,
    said = [];
  S.flies = 1e60;
  g.recalc();
  const e = R.lay(R.join(R.make(1, 'dart')).u, R.join(R.make(1, 'cane')).u);
  g.on('ripe', p => said.push(p.egg.u));
  e.left = 5;
  ok(R.warm(e.u) && !said.length && R.warm(e.u) && said.length === 1 && e.left === 0, 'warmed until it was ready');
  ok(!R.warm(e.u) && e.warm === 6, 'and then it is too warm for that');
  g.tick(0.1);
  ok(said.length === 1, 'and it does not say so twice');
  ok(R.hatchEgg(e.u) && !S.eggs.length && S.life.hatched === 1, 'and out it comes');
  S.rares.forEach(r => (r.z = 0));
  const f = R.lay(S.rares[0].u, S.rares[1].u);
  while (R.warm(f.u));
  ok(f.warm >= f.secs / 3 && f.warm < f.secs / 3 + 3 && Math.abs(f.secs - f.warm - f.left) < 1e-6, 'sitting on it is good for a third of the time, and no more');
}
// The page for the rare ones. What it says about putting somebody in charge is what happens then, and every name on it can be read.
{
  const g = fresh(),
    S = g.state,
    R = g.rares,
    D = g.derived,
    same = (a, b) => Math.abs(a - b) < 1e-9,
    // nothing in its blood and good at nothing that a minute more or less would change
    plain = (t, k) => Object.assign(R.join(R.make(t, k)), { e: ['frost'], n: {} });
  Object.assign(S.toads, { common: 30, peeper: 20, bullfrog: 12 });
  S.life.caught = 500;
  S.life.metas = 1;
  S.time = 0.3;
  const [a, b, c] = [plain(2, 'bullfrog'), plain(3, 'bullfrog'), plain(1, 'peeper')],
    known = () => JSON.stringify([S.lead, S.toads, S.free, S.life, S.flies, D.dress]);
  g.recalc();
  let was = known(),
    now = D.income,
    said = R.would(a.u);
  ok(said > 0 && known() === was && same(D.income, now), 'thinking about somebody in charge changes nothing');
  R.lead(a.u);
  ok(same(D.income / now - 1, said), 'putting it in charge does what was said: ' + said);
  ok(same(R.would(a.u), said), 'and that is what the pond has from it');
  now = D.income;
  said = R.would(b.u);
  ok(said > 0 && R.lead(b.u) && S.lead.join() === String(b.u) && same(D.income / now - 1, said), 'somebody of the same kind takes its place, and is worth the difference');
  ok(R.would(a.u) < 0, 'and the other way round it is less');
  ok(R.would(c.u) === 0 && !R.lead(c.u), 'if there is no room, somebody has to make way first');
  now = D.income;
  said = R.would(c.u, 0);
  ok(R.lead(c.u, 0) && same(D.income / now - 1, said), 'and it says what comes of that as well');
  S.me = a.u;
  ok(R.would(a.u) === 0, 'you are not in charge of anybody');
  const luck = R.luck(1e6);
  R.release(b.u);
  ok(same(R.luck(1e6) - luck, R.patience()) && R.patience() > 0, 'letting one go makes the next box luckier');
  ok(S.box.kind === 1 + b.t, 'and by as much as its card says (goodwill() in rarepage.js)');
  const d = plain(0, 'common');
  S.body = 'goliath';
  g.hatch('', '', d.u);
  ok(S.me === d.u && S.body === 'you', 'a rare common toad is a toad, whatever you were before');
  g.hatch('', '', a.u);
  ok(S.me === a.u && S.body === 'bullfrog', 'and a rare bullfrog is a bullfrog, with or without the gene for it');
}
// Two rules are written out in words on that page (breed() and ability() in rarepage.js). Whoever changes the rule has to change the words.
{
  const g = fresh(),
    S = g.state,
    R = g.rares,
    [a, b] = ['bullfrog', 'peeper'].map(k => R.join(R.make(2, k))),
    power = (p, q) => {
      a.e = [p, q];
      S.cool = {};
      return R.cast('rare.' + a.u).power;
    };
  S.time = 0.3;
  S.flies = 1e30;
  R.lead(a.u);
  ok(Math.abs(power('storm', 'storm') / power('storm', 'gold') - 1.5) < 1e-9, 'twice the same is 50% stronger, as the page says');
  ok(R.lay(a.u, b.u) && a.z === 240 && b.z === 240, 'both lie down for 4 min, as the page says');
}
{
  const css = f => fs.readFileSync(path.join(__dirname, '..', 'css', f + '.css'), 'utf8'),
    rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
    lin = v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)),
    lum = c => c.reduce((a, v, i) => a + lin(v / 255) * [0.2126, 0.7152, 0.0722][i], 0),
    ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05),
    page = css('rares'),
    // how much of the colour of its tier there is in a tile, on a light device and on a dark one, and in the water between two lives
    much = page.match(/--tile: light-dark\(color-mix\(in srgb, var\(--tier\) (\d+)%, var\(--card\)\), color-mix\(in srgb, var\(--tier\) (\d+)%, var\(--card\)\)\)/),
    wet = page.match(/\.panel\.water \.somebody \{\s*--tile: color-mix\(in srgb, var\(--tier\) (\d+)%/),
    water = css('style').match(/\.panel\.water \{[^}]*?--card: (#\w{6});[^}]*?--ink: (#\w{6});/),
    rare = page.match(/\.somebody\.t5 \{\s*--tile: (#\w{6});\s*color: (#\w{6});/);
  ok(much && wet && water && rare, 'the tiles of the rares are where they were');
  const hours = [...fs.readFileSync(J('page.js'), 'utf8').matchAll(/\['(dawn|dusk|night)', '(#[0-9a-f]{6})', (\d+)\]/g)].map(m => [m[1], rgb(m[2]), m[3] / 100]).concat([['noon', [0, 0, 0], 0]]);
  for (const q of X.TIERS.slice(0, 5)) {
    for (const [name, tint, k] of hours) {
      const day = ratio(rgb('#1b3a33'), mix(mix(rgb('#faf5dc'), tint, k), rgb(q.col), much[1] / 100)),
        dark = ratio(rgb('#f8f1d3'), mix(mix(rgb('#17423a'), tint, k / 2), rgb(q.col), much[2] / 100));
      ok(day >= 4.5 && dark >= 4.5, `the name of somebody ${q.name.toLowerCase()} can be read at ${name}: ${day.toFixed(2)} and ${dark.toFixed(2)}`);
    }
    const r = ratio(rgb(water[2]), mix(rgb(water[1]), rgb(q.col), wet[1] / 100));
    ok(r >= 4.5, `and between two lives: ${r.toFixed(2)}`);
  }
  ok(ratio(rgb(rare[1]), rgb(rare[2])) >= 4.5, 'and so can that of somebody nobody has ever heard of');
  const dark = rgb('#10302b');
  for (const q of X.TIERS) ok(ratio(rgb(q.col), dark) >= 4.5, `dark letters can be read on ${q.name}: ${ratio(rgb(q.col), dark).toFixed(2)}`);
  for (const q of X.ELEMENTS) ok(ratio(rgb(q.col), dark) >= 3, `the sign on a drop of ${q.name} can be made out: ${ratio(rgb(q.col), dark).toFixed(2)}`);
}
// 13. What is bought without you: the switches, and saving up for one thing.
{
  const KINDS = ['toads', 'stretch', 'up'],
    pond = (genes = ['toadbuy', 'stretchbuy', 'upbuy']) => {
      const g = fresh(),
        S = g.state;
      for (const id of genes) S.genes[id] = 1;
      S.flags.bent = 1;
      S.run.made = S.life.made = 1e9;
      Object.assign(S.toads, { common: 30, peeper: 20, redeye: 10 });
      S.nextSpecial = S.stork = 1e9;
      g.recalc();
      g.got = [];
      g.on('saved', q => g.got.push(q));
      return g;
    },
    has = g => ({ toads: g.data.TOADS.reduce((a, q) => a + g.bought(q.id), 0), stretch: g.state.run.stretch, up: Object.keys(g.state.up).length }),
    wait = (g, secs, dt = 0.1) => {
      for (let t = 0; t < secs; t += dt) g.tick(dt);
    },
    grown = (g, a) => KINDS.filter(k => has(g)[k] > a[k]).join(), // which kinds there are more of than there were
    all = KINDS.join();
  {
    const g = pond(),
      S = g.state;
    let a = has(g);
    S.flies = 1e9;
    wait(g, 2);
    ok(grown(g, a) === all && g.buying() && KINDS.every(k => g.buying(k)), 'to begin with everything is bought by itself: ' + grown(g, a));
    g.setBuying('', false);
    ok(S.auto.off === 1 && !g.buying() && !KINDS.some(k => g.buying(k)), 'the big switch is off, and so is everything under it');
    a = has(g);
    S.flies = 1e15;
    S.genes.croakbuy = 1;
    let croaks = S.run.croaks;
    g.recalc();
    wait(g, 5);
    ok(!grown(g, a) && S.flies >= 1e15, 'and then nothing is bought: ' + grown(g, a));
    ok(S.run.croaks === croaks + 1, 'but it still croaks by itself, which costs nothing');
    ok(g.buyToad('common') && g.buyStretch() && g.buyUp(g.upgradesOpen()[0].id), 'and you can still buy whatever you like yourself');
    g.setBuying('', true);
    a = has(g);
    wait(g, 2);
    ok(grown(g, a) === all && g.buying(), 'and on again: ' + grown(g, a));
  }
  for (const k of KINDS) {
    const g = pond(),
      S = g.state,
      a = has(g);
    g.setBuying(k, false);
    ok(S.auto[k] === 0 && !g.buying(k) && g.buying() && KINDS.every(q => q === k || g.buying(q)), k + ' is switched off, and nothing else is');
    S.flies = 1e9;
    wait(g, 2);
    ok(grown(g, a) === KINDS.filter(q => q !== k).join(), `without ${k}, only the others are bought: ${grown(g, a)}`);
    g.setBuying('', false);
    g.setBuying('', true);
    ok(!g.buying(k) && KINDS.every(q => q === k || g.buying(q)), 'the big switch remembers which of them were on');
    g.setBuying('', false);
    g.setBuying(k, true);
    ok(g.buying() && KINDS.every(q => g.buying(q) === (q === k)), 'when everything is off, switching one of them on means that one: ' + k);
    g.setBuying(k, false);
    ok(!g.buying() && !S.auto.off, 'and when the last of them goes off, the big switch says so');
    g.setBuying('', true);
    ok(KINDS.every(q => g.buying(q)), 'and it is never a switch that does nothing');
  }
  {
    const g = pond(['toadbuy']),
      a = has(g);
    ok(g.instincts().join() === 'toads' && !g.buying('up'), 'there is a switch for what you have, and not for what you have not');
    g.state.flies = 1e9;
    wait(g, 2);
    ok(grown(g, a) === 'toads', 'and only that is bought');
    const h = pond([]);
    ok(!h.instincts().length && !h.buying() && !h.saveFor('stretch') && !h.state.save, 'without an instinct there is nothing to switch off, and nothing to save up from');
  }
  // One thing you have set your heart on, of every kind. What it costs is a good deal more than the others would have left there.
  for (const [k, id, n] of [
    ['toad', 'bullfrog', 1],
    ['toad', 'redeye', 10],
    ['toad', 'axolotl', 1],
    ['up', 'blink', 1],
    ['stretch', '', 1]
  ]) {
    const g = pond(),
      S = g.state,
      what = `${n} ${k} ${id}`;
    if (id === 'axolotl') S.life.metas = 1;
    if (k === 'stretch') S.run.stretch = 24;
    g.recalc();
    ok(g.saveFor(k, id, n) && S.save.k === k && S.save.id === id && S.save.n === n, 'you can save up for ' + what);
    const c = g.goalCost(),
      a = has(g),
      had = k === 'stretch' ? S.run.stretch : k === 'up' ? 0 : g.bought(id);
    ok(c > 0 && isFinite(c), 'and it has a price: ' + what);
    S.flies = c * 0.9;
    const cheap = Math.min(...X.TOADS.filter(q => g.toadShown(q.id)).map(q => g.toadCost(q.id)));
    ok(cheap < S.flies * 0.2, 'although there is something to be had for less: ' + what);
    let most = 0;
    for (let i = 0; i < 100 && S.save && S.flies + g.derived.income * 0.2 < c; i++) {
      g.tick(0.1);
      most = Math.max(most, S.flies);
    }
    ok(S.save && !grown(g, a) && most >= c * 0.9 && !g.got.length, 'nobody buys anything else until then: ' + what + ' ' + grown(g, a));
    if (n === 1 && k !== 'toad') ok(g.buyToad('common') && S.save, 'unless you do it yourself, and you are still saving up');
    S.flies = c;
    const f0 = S.run.made;
    g.tick(0.01);
    const now = k === 'stretch' ? S.run.stretch : k === 'up' ? S.up[id] || 0 : g.bought(id);
    ok(now === had + n && !S.save, 'the moment there is enough for it, it is yours: ' + what);
    ok(g.got.length === 1 && g.got[0].k === k && g.got[0].id === id && g.got[0].n === n && g.got[0].cost === c && !g.got[0].unseen, 'and that is said, once');
    ok(S.flies <= S.run.made - f0, 'and it has been paid for');
    const b = has(g);
    S.flies = 1e12;
    wait(g, 2);
    ok(g.buying() && grown(g, b).includes('toads'), 'and everything goes on as before: ' + grown(g, b));
  }
  {
    const g = pond(),
      S = g.state;
    ok(!g.saveFor('up', 'nothing') && !g.saveFor('toad', 'nobody') && !g.saveFor('toad', 'clawed') && !g.saveFor('moon') && !S.save, 'you cannot save up for what is not for sale');
    // the big switch is about what they buy without being asked, and this has been asked for
    g.setBuying('', false);
    g.saveFor('toad', 'bullfrog');
    S.flies = g.goalCost() * 5;
    const a = has(g);
    wait(g, 2);
    ok(g.got.length === 1 && has(g).toads === a.toads + 1 && has(g).stretch === a.stretch && has(g).up === a.up, 'with the big switch off you still get the one thing you are saving up for, and nothing else');
    ok(S.auto.off === 1 && !g.buying(), 'and the switch is as you left it');
    g.setBuying('', true);
    g.saveFor('toad', 'bullfrog');
    g.stopSaving();
    S.flies = 1e9;
    wait(g, 2);
    ok(!S.save && grown(g, a) === all && g.got.length === 1, 'and you may think better of it');
  }
  {
    const g = pond(),
      S = g.state,
      T = g.data.TOADS.find(q => !g.toadShown(q.id) && q.cost > S.run.made);
    S.run.made = T.cost * g.derived.toadMul * 0.35; // not quite in the shop yet
    S.flies = 0;
    g.recalc();
    ok(!g.toadShown(T.id), 'she is not in the shop yet: ' + T.id);
    g.buff('butter', 25);
    g.recalc();
    ok(g.toadShown(T.id) && g.saveFor('toad', T.id), 'a butterfly brings her nearer, and you save up for her');
    for (const k in S.buffs) delete S.buffs[k];
    g.touch();
    g.tick(0.5);
    ok(g.toadShown(T.id) && S.save && S.save.id === T.id, 'and she does not leave when the prices go up again');
    const again = TE.createGame(JSON.parse(JSON.stringify(S)), 0);
    ok(again.state.save && again.state.save.id === T.id, 'nor when you come back later');
  }
  for (const [k, id, buy] of [
    ['toad', 'bullfrog', g => g.buyToad('bullfrog')],
    ['toad', 'redeye', g => g.buyToad('redeye', 25)],
    ['up', 'blink', g => g.buyUp('blink')],
    ['stretch', '', g => g.buyStretch()]
  ]) {
    const g = pond(),
      S = g.state;
    g.saveFor(k, id, k === 'toad' ? 3 : 1);
    S.flies = 1e12;
    const some = id === 'bullfrog'; // one of the three
    ok(buy(g) && (some ? S.save && S.save.n === 2 : !S.save), some ? 'buying one of three yourself leaves two to save up for' : 'buying it yourself is the end of it: ' + k + ' ' + id);
    g.tick(0.01);
    ok(some ? g.got.length === 1 && g.got[0].n === 2 && !S.save : !g.got.length, some ? 'and the other two come as soon as they can' : 'and nobody tells you what you have just done');
  }
  {
    // Kings are not for sale.
    const g = pond(),
      S = g.state;
    S.run.made = S.life.made = 1e40;
    for (const q of X.TOADS) S.toads[q.id] = 200;
    S.life.metas = 5;
    S.flies = 1e60;
    g.recalc();
    const kings = X.UPGRADES.filter(u => u.royal);
    ok(kings.length === 2 && kings.every(u => !g.buyUp(u.id) && !g.saveFor('up', u.id) && !S.up[u.id]), 'nobody can buy a king, or save up for one');
    ok(!g.upgradesOpen().some(u => u.royal), 'and there is none in the shop');
    wait(g, 5);
    ok(!kings.some(u => S.up[u.id]), 'not even by accident');
    const h = pond(),
      s = h.state;
    s.run.made = s.life.made = 1e40;
    s.toads.spadefoot = 60;
    s.run.king = 'dart';
    h.recalc();
    ok(h.saveFor('up', 'spadefoot.2'), 'you may save up for some more rain');
    s.run.court = { who: 'queen', ids: ['spadefoot', 'common', 'wood'] };
    s.flies = 0;
    const a = has(h);
    ok(h.crown('spadefoot'), 'and then somebody sees to it');
    h.tick(0.01);
    ok(s.save && !h.got.length && has(h).up === a.up, 'but it is real rain that wakes the mud, so you go on saving up for more of it');
    s.save = null;
    while (h.recalc().reach < h.moonM()) s.run.stretch++;
    s.run.stretch--;
    h.recalc();
    ok(h.saveFor('stretch'), 'you may save up for the last stretch');
    s.run.lift++;
    h.recalc();
    h.tick(0.01);
    ok(!s.save && !h.got.length, 'and when it is no longer to be had, you are not saving up any more');
  }
  {
    const g = pond(),
      S = g.state;
    g.saveFor('toad', 'redeye', 10);
    g.setBuying('up', false);
    g.setBuying('', false);
    const h = TE.createGame(TE.loadText(TE.saveText(S)), 0);
    ok(JSON.stringify(h.state.save) === '{"k":"toad","id":"redeye","n":10}' && h.state.auto.off === 1 && h.state.auto.up === 0, 'what you are saving up for, and the switches, are still there tomorrow');
    let got = 0;
    h.on('saved', () => got++);
    h.state.flies = h.goalCost();
    h.tick(0.01);
    ok(got === 1 && h.bought('redeye') === 20, 'and it still comes');
    const old = JSON.parse(JSON.stringify(S));
    delete old.save;
    old.auto = { toads: 0 };
    const o = TE.createGame(old, 0);
    ok(o.state.save === null && !o.state.auto.off && !o.buying('toads') && o.buying('up'), 'an older save knows nothing of it, and keeps the switches it had');
    delete old.auto;
    ok(TE.createGame(old, 0).buying('toads'), 'or has never touched one');
    for (const junk of [{ k: 'up', id: 'nothing', n: 1 }, { k: 'toad' }, { k: 'toad', id: 'redeye', n: 'x' }, {}, 'x', 7, { k: 'stretch' }]) {
      const j = TE.createGame({ ...JSON.parse(JSON.stringify(S)), save: junk, flies: 1e9 }, 0);
      wait(j, 1);
      ok(!j.state.save && isFinite(j.state.flies) && j.state.flies >= 0, 'something nobody can save up for is forgotten: ' + JSON.stringify(junk));
    }
    g.saveFor('stretch');
    g.gain(3e9);
    g.recalc();
    ok(g.metamorphose() && S.save === null, 'and a new life begins with nothing in mind');
    ok(S.auto.off === 1, 'but with the switches where they were');
  }
  {
    // The same when you are not there. One of them can be had about half way through the night, and the other not before next year.
    const night = goal => {
      const g = pond(),
        S = g.state;
      S.up.reflex1 = 1;
      g.recalc();
      S.flies = 0;
      const a = has(g);
      if (goal) ok(g.saveFor('toad', goal, 1), 'saving up for ' + goal);
      if (goal === 'bullfrog') S.toads.bullfrog = 78; // so that the next one is worth a wait
      if (goal === 'dart') S.toads.dart = 200;
      g.recalc();
      const c = g.goalCost(),
        r = g.away(8 * 3600);
      return { g, S, a, c, r, inc: g.derived.income };
    };
    const none = night(''),
      some = night('bullfrog'),
      never = night('dart');
    ok(grown(none.g, none.a) === all, 'they go shopping while you are out: ' + grown(none.g, none.a));
    ok(never.S.save && never.g.bought('dart') === 200 && !never.g.got.length && never.S.up.reflex1 && has(never.g).stretch === never.a.stretch && has(never.g).up === never.a.up, 'but not if you are saving up for something, however long it takes');
    ok(never.r.spent === 0 && never.S.flies > 0, 'and it is all still there in the morning');
    ok(some.g.got.length === 1 && some.g.got[0].unseen === true && !some.S.save && some.g.bought('bullfrog') >= 79, 'and when it can be had in the middle of the night, it is, and you are told');
    ok(grown(some.g, some.a) === all && some.r.spent > some.c, 'and then they go on without you: ' + grown(some.g, some.a));
  }
}
// 14. The frogs want a king, and in later lives a queen as well.
{
  const R = X.ROYAL,
    pond = (o = {}) => {
      // somebody who has met everybody, late in the second life, by day, with nothing else going on
      const g = fresh(),
        S = g.state;
      S.flags.bent = S.flags.night = 1;
      S.auto = { off: 1, croak: 0 };
      S.nextSpecial = S.stork = 1e9;
      S.rain = { left: 0, next: 1e9 };
      S.act.next = 1e9;
      S.up.croak1 = 1;
      S.life.caught = 100;
      for (const q of X.TOADS) S.met[q.id] = 1;
      Object.assign(S.toads, { common: 40, peeper: 30, redeye: 20, bullfrog: 12, dart: 8, wood: 6 });
      S.life.metas = 1;
      S.laid = 40;
      S.time = 0.3;
      S.run.king = 'nobody'; // not yet
      Object.assign(S, o);
      g.recalc();
      return g;
    },
    // this one, as king or as queen, without asking who offered
    give = (g, id, who = 'king') => {
      const S = g.state;
      if (who === 'king') S.run.king = '';
      S.run.court = { who, ids: [id] };
      return g.crown(id) && g.recalc();
    },
    close = (a, b) => Math.abs(a / b - 1) < 0.001,
    wait = (g, secs, dt = 0.5) => {
      for (let t = 0; t < secs; t += dt) g.tick(dt);
    };
  ok(X.ROYALS.length === 16 && X.TOADS.every(q => R[q.id]), 'every kind can reign, and a log, and a stork');

  // When. Eight lives, one after another, each a little further than the last.
  for (const sort of [1, 2, 3]) {
    seed = sort * 1000;
    const g = fresh(),
      S = g.state,
      seen = [];
    S.auto = { off: 1, croak: 0 };
    for (const q of X.TOADS) S.met[q.id] = 1;
    g.on('court', o => seen.push({ who: o.who, ids: o.ids.slice(), ripe: g.ripe(), life: S.life.metas, at: S.run.secs }));
    for (let life = 0; life < 8; life++) {
      S.toads.common = 30;
      g.recalc();
      seen.length = 0;
      let early = 0,
        crowned = 0,
        secs = 0;
      const goal = life ? g.madeFor(S.laid * 0.6 + 2) - S.life.made : X.META_AT * 2;
      for (let i = 1; i <= 400; i++) {
        g.gain(goal / 400);
        g.tick(1.01);
        if (seen.some(o => o.ripe < X.RIPE[o.who === 'king' && !life ? 'first' : o.who])) early++;
        if (S.run.court && i % 7 === 0) {
          ok(g.crown(S.run.court.ids[i % 3]), 'and one of them can be chosen');
          if (!crowned++) secs = S.run.secs;
        }
      }
      const kings = seen.filter(o => o.who === 'king'),
        queens = seen.filter(o => o.who === 'queen');
      ok(kings.length === 1 && !early, `life ${life + 1}: three kings, once, and not before it is late: ${kings.map(o => o.ripe.toFixed(3))}`);
      ok(queens.length === (life ? 1 : 0), `life ${life + 1}: ${life ? 'three queens, once' : 'and no queen in the first life'}`);
      if (life) ok(kings[0].ripe < X.RIPE.first, 'from the second life on he comes a little earlier than in the first');
      if (life) ok(queens[0].at >= secs + X.RIPE.after && queens[0].ripe >= X.RIPE.queen, `and she not before he has been king for ${X.RIPE.after} seconds`);
      ok(X.ROYAL[S.run.king] && (!life || X.ROYAL[S.run.queen]) && !S.run.court, 'then it is quiet again');
      ok(g.metamorphose() > 0 && !S.run.king && !S.run.queen && !S.run.court && !S.up.log && !S.up.stork, 'and in a new life they are gone');
      g.hatch('you', 'garden');
    }
  }
  {
    // in a very short life there is no queen, and nothing is owed to anybody
    const g = pond({ laid: 400 }),
      S = g.state;
    S.run.king = '';
    S.life.made = S.run.made = g.madeFor(S.laid * 0.2);
    wait(g, 3);
    ok(S.run.court && S.run.court.who === 'king' && g.crown(S.run.court.ids[0]), 'he has come, and it is late enough for a queen as well');
    wait(g, X.RIPE.after - 2);
    ok(X.RIPE.after >= 75 && !S.run.court, 'but nobody asks for one yet');
    ok(g.metamorphose() > 0 && !S.run.queen && !S.run.court, 'and whoever starts again now does without');
  }
  {
    const g = pond(),
      S = g.state;
    S.run.king = 'log';
    S.met = { common: 1, wood: 1 };
    S.life.made = S.run.made = 1e12;
    S.run.secs = 1e4;
    g.recalc();
    wait(g, 5);
    ok(!S.run.court && g.contenders('queen').length < 3, 'if you do not know enough of them yet, they wait');
    S.met.redeye = 1;
    wait(g, 3);
    ok(S.run.court && S.run.court.ids.length === 3, 'and come as soon as you do');
  }

  // Who. In every pond, as every animal.
  const drawn = {};
  for (const P of X.PONDS)
    for (const B of X.BODIES)
      for (const croaks of [0, 1]) {
        const g = pond({ pond: P.id, body: B.id }),
          S = g.state;
        delete S.met.goliath;
        if (!croaks) delete S.up.croak1;
        g.recalc();
        const D = g.derived,
          no = new Set(['goliath']);
        if (!g.canLick()) no.add('bullfrog');
        if (!D.canCroak) no.add('peeper');
        if (P.id === 'desert' || P.id === 'forest') no.add('spadefoot');
        let bad = '';
        for (let i = 0; i < 40; i++)
          for (const who of ['king', 'queen']) {
            const L = g.contenders(who);
            for (const id of L) drawn[who + id] = 1;
            if (L.length !== 3 || new Set(L).size !== 3 || L.some(id => !R[id] || no.has(id) || (R[id].only && R[id].only !== who))) bad = who + ' ' + L;
          }
        ok(!bad, `three different ones, all known, and all of some use, in the ${P.id} as ${B.id}: ${bad}`);
      }
  for (const q of X.ROYALS) ok(q.id === 'goliath' || (drawn['king' + q.id] && !!drawn['queen' + q.id] === !q.only), 'everybody gets a turn: ' + q.id);
  {
    const g = pond(),
      S = g.state;
    S.run.stretch = 200;
    g.recalc();
    ok(!Array.from({ length: 60 }, () => g.contenders('king')).flat().includes('flying'), 'cheap stretches are no gift to somebody who is touching the Moon');
    S.run.stretch = 3;
    g.recalc();
    let own = 0;
    S.run.king = 'dart';
    for (let i = 0; i < 1000; i++) if (g.contenders('queen').includes('dart')) own++;
    ok(own > 500 && own < 720, "more often than not one of the queens is of the king's own kind: " + own);
    S.run.king = '';
    S.run.court = { who: 'king', ids: ['dart', 'wood', 'log'] };
    ok(!g.crown('common') && !S.run.king && S.run.court, 'nobody is crowned who has not offered');
    const heard = [];
    g.on('crowned', p => heard.push(p));
    ok(g.crown('log') && !g.crown('dart') && S.run.king === 'log' && S.up.log && heard.length === 1 && heard[0].who === 'king' && !heard[0].couple, 'and nobody twice');
  }

  // What each of them brings, compared with the same pond without them.
  const away = (g, h, times) => {
    // and it is still true for somebody whose genes do the same
    for (const q of [g, h]) (q.state.genes.kaeru = 4), q.recalc();
    return g.derived.offRate === 2 && close(h.derived.offRate, times * g.derived.offRate);
  };
  const DOES = {
    common: (g, h) => close(h.derived.perSecAll, 1.5 * g.derived.perSecAll),
    peeper(g, h) {
      const n = q => {
        let n = 0;
        q.on('croak', c => (n = c.n));
        q.croak();
        return n;
      };
      const now = g.state.croak === 60 && h.state.croak === 0; // his is ready the moment he is crowned
      g.state.croak = 0;
      return now && close(h.derived.croakCool * 2, g.derived.croakCool) && close(n(h), 1.5 * n(g));
    },
    redeye(g, h) {
      const day = !g.derived.night && h.derived.night;
      g.state.time = 0.7;
      g.recalc();
      const at = h.derived.perSecAll / g.derived.perSecAll;
      wait(h, 900, 5);
      return day && close(at, 1.4) && h.derived.night;
    },
    bullfrog: (g, h) => close(h.derived.click, 2 * g.derived.click) && close(h.derived.perSecAll, g.derived.perSecAll),
    dart(g, h) {
      wait(h, 5);
      return h.state.specials.length === 1 && close(h.derived.specialEvery * 2, g.derived.specialEvery);
    },
    surinam(g, h) {
      const S = h.state,
        free = () => X.TOADS.map(q => S.free[q.id] || 0),
        own = X.TOADS.map(q => h.bought(q.id)),
        came = [];
      h.on('joined', id => came.push(id));
      wait(h, 50);
      const half = free().every((n, i) => Math.abs(n - own[i] / 2) <= 1),
        one = came.length <= 100 && came.every(id => h.bought(id)); // however many there are, only one of them is announced at a time
      wait(h, 60);
      const all = free().join() === own.join();
      wait(h, 600, 5);
      S.toads.dart++;
      wait(h, 300, 5);
      own[X.TOADS.findIndex(q => q.id === 'dart')]++;
      return half && one && all && free().join() === own.join(); // twice as many, and whoever moves in later brings one as well
    },
    wood(g, h) {
      const now = close(h.derived.perSecAll, 1.25 * g.derived.perSecAll) && g.derived.offRate === 1 && h.derived.offRate === 3;
      return now && away(g, h, 3);
    },
    cane: (g, h) => X.TOADS.every(q => (h.state.free[q.id] || 0) === (h.bought(q.id) ? 30 : 0)),
    spadefoot(g, h) {
      for (const q of [g, h]) (q.state.toads.spadefoot = 50), q.recalc();
      const mud = q => q.derived.toad.spadefoot.rule,
        now = close(h.derived.perSecAll, 1.5 * g.derived.perSecAll) && mud(h) === mud(g) && mud(g) < 1, // his own rain wakes nobody
        rains = q => q.upgradesOpen().filter(u => u.fx.some(f => /^rain\./.test(f[0]))).length;
      wait(h, 1200, 5);
      const ever = h.derived.raining && !h.state.rain.left && rains(h) === rains(g) && rains(g) > 0;
      h.state.rain.next = 1;
      wait(h, 3);
      const storm = h.state.rain.left > 0 && mud(h) >= 14; // but a real storm comes all the same, and does
      wait(h, 200);
      return !g.derived.raining && now && ever && storm && h.derived.raining && mud(h) === mud(g);
    },
    glass(g, h) {
      wait(h, 5);
      const first = h.state.specials.map(s => s.type).join();
      for (const q of [g, h]) q.buff('butter', 20);
      return first === 'horse' && !!X.BUFF[first] && close(h.derived.specialStay, g.derived.specialStay) && h.state.buffs.butter === 3 * g.state.buffs.butter;
    },
    flying: (g, h) => Math.abs(h.stretchCost() * 10 - g.stretchCost()) <= 10,
    purple(g, h) {
      const busy = close(h.derived.perSecAll, g.derived.perSecAll);
      for (const q of [g, h]) for (let i = 0; i < 21; i++) q.tick(0.5);
      const still = close(h.recalc().perSecAll, 1.75 * g.recalc().perSecAll);
      for (const q of [g, h]) q.catchFly('fly');
      return busy && still && close(h.recalc().perSecAll, g.recalc().perSecAll);
    },
    goliath: (g, h) => X.TOADS.every(q => Math.abs(h.toadCost(q.id) * 10 - g.toadCost(q.id)) <= 10),
    clawed: (g, h) => h.derived.spawnNow === Math.floor(1.25 * g.derived.x('spawn') * g.worth(g.state.life.made)) && h.derived.spawnNow > g.derived.spawnNow,
    log: (g, h) => close(h.derived.perSecAll, 1.4 * g.derived.perSecAll) && close(h.derived.click, 1.4 * g.derived.click) && h.derived.offRate === 2 && away(g, h, 2),
    stork(g, h) {
      const now = close(h.derived.perSecAll, 1.75 * g.derived.perSecAll) && close(h.derived.click, 1.75 * g.derived.click),
        S = h.state;
      wait(h, 24);
      const none = S.run.eaten;
      wait(h, 2);
      const first = S.run.eaten; // you are still looking
      wait(h, 1600, 2);
      const here = S.run.eaten,
        r = h.away(3600);
      return now && none === 0 && first === 1 && here >= 9 && here <= 14 && r.eaten >= 15 && r.eaten <= 30;
    }
  };
  for (const q of X.ROYALS)
    for (const who of q.only ? [q.only] : ['king', 'queen']) {
      const both = [pond(), pond()];
      for (const g of both) {
        g.state.life.made = 1e14;
        g.state.quiet = 0;
        g.state.croak = 60;
        g.recalc();
      }
      give(both[1], q.id, who);
      ok(DOES[q.id](...both), `${who} ${q.id} does what it says: ${q.does}`);
      ok(isFinite(both[1].state.flies) && isFinite(both[1].derived.income), q.id + ' keeps the numbers finite');
    }
  // and it is said with the right numbers, over their heads as well
  for (const q of X.ROYALS) {
    const fx = q.up ? X.UP[q.up].fx : q.fx,
      said = [...q.tag.matchAll(/[+−](\d+)%/g), ...q.does.matchAll(/(\d+)%/g)].map(m => +m[1] / 100),
      real = fx.filter(f => f[1] === 'x').flatMap(f => [f[2] - 1, 1 - f[2]]).concat(q.id === 'spadefoot' ? 0.5 : []);
    ok(said.every(v => real.some(r => Math.abs(r - v) < 0.001)), `${q.id} says the right numbers: ${q.tag}`);
    ok(q.tag.length <= 40 && q.title && !/king|queen/i.test(q.title) && q.does.length <= 100, q.id + ' fits on a phone');
    if (/twice/.test(q.tag)) ok(/twice/.test(q.does), q.id + ' says the same thing twice');
    const words = { twice: 2, 'three times': 3, 'a tenth': 0.1, thirty: 30 },
      rule = fx.flatMap(f => (f[1] === '+' ? [1 + f[2]] : [f[2]])).concat(q.now || []);
    for (const w in words) if (new RegExp('\\b' + w + '\\b', 'i').test(q.does)) ok(rule.some(r => Math.abs(r - words[w]) < 0.001), `and means it when he says ${w}: ${q.does}`);
  }
  {
    // where it always rains nothing is different for those in the mud, with a spadefoot as king or without
    const g = pond({ pond: 'forest' });
    g.state.toads.spadefoot = 50;
    ok(g.recalc().toad.spadefoot.rule === 14 && !g.state.rain.left, 'in the rainforest they are always up');
    g.state.run.king = 'spadefoot';
    ok(g.recalc().toad.spadefoot.rule === 14, 'whoever is king');
  }

  // Two of a kind.
  for (const q of X.ROYALS.filter(q => !q.only)) {
    const g = pond(),
      other = q.id === 'common' ? 'wood' : 'common';
    give(g, q.id);
    ok(!g.derived.couple, 'a king is not a couple');
    const all = g.derived.all;
    give(g, other, 'queen');
    ok(!g.derived.couple && close(g.derived.all, all), 'two of different kinds are only that: ' + q.id);
    const h = pond(),
      heard = [];
    h.on('crowned', p => heard.push(p));
    give(h, q.id);
    give(h, q.id, 'queen');
    ok(h.derived.couple && close(h.derived.all, all * X.COUPLE) && heard[1].couple, `two of the same kind, and all flies +${Math.round((X.COUPLE - 1) * 100)}%: ${q.id}`);
  }
  ok(R.spadefoot.again, 'and if it is raining already, she says so');

  // They wait for as long as it takes, whatever you do in the meantime.
  {
    const g = pond(),
      S = g.state;
    S.run.king = '';
    S.life.made = S.run.made = 1e12;
    g.recalc();
    wait(g, 3);
    const was = JSON.stringify(S.run.court);
    ok(S.run.court, 'three of them have come');
    g.away(12 * 3600);
    wait(g, 60);
    ok(JSON.stringify(S.run.court) === was, 'and are still there in the morning, the same three');
    const h = TE.createGame(TE.loadText(TE.saveText(S)), 0);
    ok(JSON.stringify(h.state.run.court) === was, 'and after a save');
    ok(h.crown(h.state.run.court.ids[1]) && h.state.run.king && !h.state.run.court, 'and one of them can still be chosen');
    const again = TE.createGame(TE.loadText(TE.saveText(h.state)), 0);
    ok(again.state.run.king === h.state.run.king && !again.state.run.court && close(again.derived.all, h.derived.all), 'and still reigns tomorrow');
    S.run.court = null;
    S.run.secs = 0;
    g.away(12 * 3600);
    ok(S.run.court && S.run.court.who === 'king', 'they also come while you are out');
    for (const junk of [{}, { who: 'king' }, { who: 'pope', ids: ['common'] }, { who: 'king', ids: [] }, { who: 'king', ids: ['nobody'] }, 'x', 7]) {
      const old = JSON.parse(JSON.stringify(S));
      old.run.court = junk;
      const j = TE.createGame(old, 0);
      ok(j.state.run.court === null, 'nobody waits who does not exist: ' + JSON.stringify(junk));
    }
  }
  // Somebody else's device still sells kings. Whoever was crowned here stays, and the other one leaves.
  for (const [king, sold] of [['common', 'stork'], ['log', 'stork'], ['stork', 'log'], ['', '']]) {
    const g = pond();
    if (king) give(g, king);
    const all = g.recalc().all,
      old = JSON.parse(JSON.stringify(g.state));
    if (sold) old.up[sold] = 1;
    const S = TE.createGame(old, 0).state;
    ok((!king || S.run.king === king) && X.ROYALS.filter(q => q.up && S.up[q.up]).length === (R[king] && R[king].up ? 1 : 0) && close(TE.createGame(old, 0).derived.all, all), `one king and no more: ${king || 'nobody'}, ${sold || 'nobody'}`);
  }
  for (const junk of [7, null, 'x', undefined]) {
    const old = JSON.parse(JSON.stringify(pond().state));
    old.run.king = 'surinam';
    old.run.joined = junk;
    const g = TE.createGame(old, 0);
    wait(g, 200);
    ok(g.state.free.common === g.state.toads.common, 'whoever joins is counted, whatever was written there: ' + junk);
  }
  // An older save, from when the log and the stork were for sale.
  for (const id of ['log', 'stork']) {
    const g = pond();
    g.state.up[id] = 1;
    g.state.life.made = g.state.run.made = 1e12;
    const old = JSON.parse(JSON.stringify(g.state));
    for (const k of ['king', 'queen', 'since', 'court', 'joined']) delete old.run[k];
    const h = TE.createGame(old, 0),
      S = h.state,
      seen = [];
    h.on('court', o => seen.push(o.who));
    ok(S.run.king === id && S.up[id], 'whoever bought him has him still: ' + id);
    wait(h, 5);
    ok(!seen.includes('king') && S.run.king === id, 'and is not asked for another one');
    h.gain(1e40);
    h.recalc();
    ok(h.metamorphose() && !S.run.king && !S.up[id], 'until this life is over');
    delete old.up[id];
    old.life.metas = 0;
    old.laid = 0;
    const j = TE.createGame(old, 0);
    wait(j, 3);
    ok(j.state.run.king === '' && j.state.run.court && j.state.run.court.who === 'king', 'and whoever had neither is asked');
  }
  // The pictures and the words. court.js needs a screen, so this only reads it.
  {
    const T = TE.text.COURT,
      t = fs.readFileSync(J('court.js'), 'utf8'),
      up = fs.readFileSync(J('icons-ups.js'), 'utf8');
    for (const q of X.ROYALS) {
      ok(X.TOAD[q.id] || new RegExp(`\\n    ${q.id}\\(c`).test(up), 'there is a picture for the card: ' + q.id);
      const first = T.CROWNED[q.id] || (TE.text.BEATS.find(b => b.id === q.id) || {}).say;
      ok(first && first.length <= 84, 'there is something to say when they are crowned: ' + q.id);
      ok((T.REIGN[q.id] || T.REIGN.all).length > 0, 'and they have something to say themselves: ' + q.id);
    }
    for (const id of Object.keys(T.CROWNED).concat(Object.keys(T.REIGN), Object.keys(T.ASKED))) ok(id === 'all' || R[id], 'nobody speaks who cannot be chosen: ' + id);
    ok(t.includes('X.COUPLE') && !/all flies \+\d/.test(t), 'and what a couple is worth is asked for, and not written down twice');
    const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'style.css'), 'utf8'),
      button = css.slice(css.indexOf('\n.choose {'), css.indexOf('}', css.indexOf('\n.choose {')));
    ok(/background: #ffe27a/.test(button) && !/tongue|d6305d/.test(button), 'a king is chosen with a golden button. Pink is for tongues, and for what costs something');
    ok(!TE.text.BEATS.some(b => /king|queen/i.test(b.id)) && T.TITLE.king && T.TITLE.queen && T.WANTED.king && T.WANTED.queen, 'king and queen are both announced');
  }
}
/* 15. The propeller beanie: it is earned by catching, takes up no room, is never lost, and changes no number. */
{
  const g = TE.createGame(null, 0),
    S = g.state,
    head = () => S.worn.join(),
    on = () => S.worn.includes('propeller');
  S.life.caught = 249;
  for (let i = 0; i < 4; i++) g.tick(1);
  ok(!S.hats.propeller && !head(), 'no propeller after 249 flies');
  S.life.caught = 250;
  for (let i = 0; i < 4; i++) g.tick(1);
  ok(S.hats.propeller && head() === 'propeller' && g.derived.hatSlots === 0, 'a propeller after 250, and it is on your head although there is no room for a hat');
  const sums = () => ['income', 'click', 'all', 'toadMul', 'specialEvery', 'offRate'].map(k => g.recalc()[k]).join(),
    was = sums();
  ok(g.wear('propeller', false) === false && on(), 'hats are for life: not even this one comes off before you are an egg');
  S.flags.egg = 1;
  g.wear('propeller', false);
  ok(!on() && S.hats.propeller, 'there you can take it off');
  ok(sums() === was, 'it changes no number');
  g.wear('propeller', true);
  for (let i = 0; i < 4; i++) g.tick(1);
  ok(!S.ach.h1, 'the wart for a hat waits for one that needs room');
  S.spawn = S.laid = 1e9;
  g.buyGene('memory');
  for (const id of ['hat1', 'hat2']) ok(g.buyGene(id) && on(), 'it stays on when there is room for more: ' + id);
  ok(g.derived.hatSlots === 2 && S.worn.includes('leaf'), 'the leaf is on as well');
  for (const h of ['top', 'cone', 'pot']) {
    g.giveHat(h);
    ok(!S.worn.includes(h), 'any other new hat waits to be put on: ' + h);
    g.wear(h, true);
    ok(on() && S.worn.filter(q => q !== 'propeller').length === Math.min(2, S.worn.length - 1) && S.worn.includes(h), 'it is never pushed off and never pushes another one off: ' + head());
  }
  ok(S.worn.length === 3, 'two hats and a propeller');
  S.flags.egg = 0;
  const kept = head(),
    all = sums();
  for (const h of Object.keys(S.hats)) ok(g.wear(h, !S.worn.includes(h)) === false, 'nobody changes hats in the middle of a life: ' + h);
  ok(g.giveHat('bowl') && head() === kept && sums() === all, 'and a new one waits for the next: ' + head());
  S.life.made = S.run.made = 1e12;
  ok(g.metamorphose(), 'a new life');
  g.hatch('you', 'garden');
  ok(on() && S.worn.length === 3, 'it comes with you into the next life: ' + head());
  g.refund();
  ok(head() === 'propeller', 'when all genes are given back it is the only one that stays');
  g.hatch('you', 'garden');
  ok(head() === 'propeller', 'and it still is after hatching');
  const again = TE.createGame(JSON.parse(JSON.stringify(S)), 0);
  for (let i = 0; i < 4; i++) again.tick(1);
  ok(again.state.worn.join() === 'propeller', 'and after a reload');
}
// 16. The first hour. How far it is to the first egg is counted down to nothing, never past it.
{
  const g = TE.createGame(null, 0),
    S = g.state;
  for (const f of [0.05, 0.3, 0.9, 0.96, 0.999]) {
    S.life.made = S.run.made = X.META_AT * f;
    const need = g.madeFor(g.recalc().spawnNow + 1) - S.life.made;
    ok(!g.derived.canMeta && Math.abs(need - X.META_AT * (1 - f)) < 1, `at ${f} of the way there are ${Math.round(X.META_AT * (1 - f))} flies to go, not ${Math.round(need)}`);
  }
  // and the same in hundredths, on the tab
  for (const [f, says] of [[0.04, 4], [0.12, 12], [0.5, 50], [0.99999, 99]]) {
    S.life.made = S.run.made = X.META_AT * f;
    ok(Math.floor(g.ripe() * 100) === says && !g.recalc().canMeta, `Genes ${says}%, and no egg yet`);
  }
  S.life.made = S.run.made = X.META_AT;
  g.recalc();
  ok(g.derived.canMeta && g.derived.spawnNow > 0 && g.madeFor(g.derived.spawnNow + 1) > S.life.made, 'and then it can be laid, and the next one is still to come');
}
// 17. The narrator. ui.js needs a page, so he is cut out of it and given a clock and somebody to talk to.
{
  const t = fs.readFileSync(J('ui.js'), 'utf8'),
    code = t.slice(t.indexOf('/* ---------- the voice'), t.indexOf('  // Change what is in a box without losing')),
    narrator = (wide, tall = 500) => {
      let now = 1e6;
      const off = new Set(['off']),
        v = { textContent: '', classList: { add: k => off.add(k), remove: k => off.delete(k), contains: k => off.has(k), toggle: () => 0 } },
        W = { scene: { H: tall, welcome: () => false }, moments: { now: null }, chase: { now: null }, box: { showing: () => false }, acts: { speaking: () => false }, strip: { telling: () => false } },
        f = new Function(
          'TE, $, clamp, document, performance, innerWidth',
          `let talk = [], talkT = 0, talkP = 0; ${code}; return { voice, speak, breaths, mute, hold, queue: () => talk }`
        )(W, () => v, (a, b, c) => Math.max(b, Math.min(c, a)), { querySelector: () => v }, { now: () => now }, wide),
        heard = []; // what there was to read, and for how long
      const go = secs => {
        for (let i = 0; i < secs * 10; i++) {
          now += 100;
          f.speak(0.1);
          const s = off.has('off') ? '' : v.textContent,
            last = heard[heard.length - 1];
          if (last && last[0] === s) last[1] += 0.1;
          else heard.push([s, 0.1]);
        }
      };
      return { ...f, W, heard, go, said: () => heard.map(h => h[0]).filter(Boolean).join(' | ') };
    },
    enough = s => 0.75 * (0.8 + s.length * 0.042); // for this long, and it has been read
  const words = 'fly toad pond moon tongue reed gnome daisy nobody somebody quietly again never wet green spoon cow hat evening'.split(' '),
    line = (id, long) => {
      let s = 'Number ' + id;
      while (s.length < long) s += ' ' + words[Math.floor(Math.random() * words.length)];
      return (s.length > 62 ? s.replace(/^(.{20,50}?) /, '$1. ') : s) + '.';
    };
  let said = 0,
    lost = '',
    twice = '',
    mixed = '',
    again = 0;
  for (let k = 0; k < 500; k++) {
    const him = narrator(k % 2 ? 390 : 1280),
      all = [];
    for (let i = 0; i < 9; i++) {
      const cue = Math.random() < 0.3,
        q = { text: line(i, 18 + Math.random() * 80), p: 1 + Math.floor(Math.random() * 4), cue, keep: Math.random() < 0.4 };
      if (him.queue().length < 5 && him.voice(q.text, q)) all.push(q);
      him.go(Math.random() * Math.random() * 9);
    }
    him.go(120);
    for (const q of all) {
      const bits = k % 2 ? him.breaths(q.text) : [q.text];
      said++;
      let last = -1;
      for (const b of bits) {
        const times = him.heard.filter(h => h[0] === b);
        if (times.length > 1) again++;
        if ((q.cue || q.keep || q.p > 3) && !times.some(h => h[1] > enough(b) - 0.21)) lost = b;
        if (times.filter(h => h[1] > enough(b) + 0.21).length > 1) twice = b;
        const at = him.heard.findIndex(h => h[0] === b && h[1] > enough(b) - 0.21);
        if (at >= 0 && at < last) mixed = b;
        last = at;
      }
    }
  }
  ok(said > 3000 && again > 100, `he has been interrupted often enough: ${again} times in ${said} remarks`);
  ok(!lost, 'nothing that matters is lost, whoever has pushed in: ' + lost);
  ok(!twice, 'and nothing is said twice that could be read the first time: ' + twice);
  ok(!mixed, 'and nobody hears the end of it first: ' + mixed);
  const talk = (list, wide = 1280) => {
    const him = narrator(wide);
    for (const [text, o, secs] of list) {
      him.voice(text, o);
      him.go(secs);
    }
    him.go(40);
    return him.said();
  };
  ok(talk([['A wart.', { p: 1 }, 0], ['A king.', { p: 6 }, 0], ['Look.', { p: 1, cue: 1 }, 0]]) === 'Look. | A king. | A wart.', 'what belongs to the picture goes first, however little it matters');
  ok(talk([['A long story about a cow and a hat.', { p: 6 }, 0.5], ['Look.', { p: 2, cue: 1 }, 0]]) === 'A long story about a cow and a hat. | Look. | A long story about a cow and a hat.', 'at once, and what nobody could read is said again');
  ok(talk([['A long story about a cow and a hat.', { p: 6 }, 2.1], ['Look.', { p: 2, cue: 1 }, 0]]) === 'A long story about a cow and a hat. | Look.', 'but not what everybody could');
  ok(talk([['Look here, there is a fly on the wall.', { p: 3, cue: 1 }, 0.5], ['And here.', { p: 3, cue: 1 }, 0]]) === 'Look here, there is a fly on the wall. | And here.', 'two pictures take turns');
  {
    const him = narrator(1280),
      tag = { p: 3, cue: 1, tag: 'wall' };
    him.voice('Look here, there is a fly on the wall.', tag);
    him.go(0.5);
    him.voice('It has gone.', tag);
    him.go(0.3);
    ok(him.said().endsWith('| It has gone.'), 'unless they are the same picture');
    ok(narrator(390, 290).mute() === false && (him.W.moments.now = {}) && him.mute() === false, 'he may speak beside a glass');
  }
  {
    // while the one with the bent wing is here
    const him = narrator(390);
    him.voice('You have a new wart. Peckish. All flies +1%.', { p: 1 });
    him.go(0.4);
    him.W.chase.now = {};
    him.voice(TE.text.SAY.bent, { p: 7, cue: 1, tag: 'chase' });
    him.voice('It gets dark.', { p: 4 });
    him.voice('There is something else.', { p: 2 });
    him.go(12);
    ok(him.said().endsWith('| ' + TE.text.SAY.bent) && him.heard[him.heard.length - 1][0] === '', 'nobody speaks of anything else in the meantime');
    him.W.chase.now = null;
    him.voice(TE.text.SAY.daisy, { p: 5 });
    him.go(30);
    ok(him.said().endsWith(`| ${TE.text.SAY.daisy} | It gets dark. | You have a new wart. Peckish. All flies +1%. | There is something else.`), 'and it is all said afterwards: ' + him.said());
  }
  {
    // The first thing you eat off a price is told even then, because he is eating it just now. Whatever else has happened has gone by afterwards.
    const him = narrator(1280);
    him.W.chase.now = {};
    him.voice(TE.text.SAY.bent, { p: 7, cue: 1, tag: 'chase' });
    him.go(3);
    him.voice(X.TOAD.peeper.hello, { p: 3, cue: 1, tag: 'peeper' });
    him.voice(TE.text.SAY.reflex, { p: 5, cue: 1, tag: 'neck' });
    him.go(4);
    him.W.chase.now = null;
    him.voice(TE.text.SAY.daisy, { p: 5 });
    him.go(20);
    ok(him.said() === [TE.text.SAY.bent, TE.text.SAY.reflex, TE.text.SAY.daisy, X.TOAD.peeper.hello].join(' | '), 'the card, then the daisy, then whoever has moved in: ' + him.said());
  }
  {
    // under the title of a film nobody begins to talk
    const him = narrator(390);
    him.voice(X.MARK.eyebrow.say, { p: 4, cue: 1 });
    him.go(1);
    him.voice(TE.text.SAY.daisy, { p: 5 });
    him.voice('You have a new wart. Peckish. All flies +1%.', { p: 1 });
    him.hold(4.1, 'alone');
    him.voice(X.TOAD.common.hello, { p: 3, cue: 1 });
    him.go(4);
    ok(him.said() === X.MARK.eyebrow.say && him.heard[him.heard.length - 1][0] === '', 'he finishes, and then the title has the sky to itself');
    him.hold(1, 'alone');
    him.voice('Still the Moon.', { p: 3, cue: 1, now: 1 });
    him.go(0.2);
    ok(him.said().endsWith('| Still the Moon.'), 'unless you have just done something to the sky');
    him.go(30);
    ok(him.said().endsWith(`| ${X.TOAD.common.hello} | ${TE.text.SAY.daisy} | You have a new wart. Peckish. All flies +1%.`), 'and nothing has got lost by waiting: ' + him.said());
    const two = narrator(390),
      long = 'This is Susan. She came with the pond. She will keep that one for you. Tap it when you want it.';
    two.voice(long, { p: 4 });
    two.go(1);
    two.hold(6.1, 'alone');
    two.go(6);
    ok(two.said() === two.breaths(long).join(' | ') && two.breaths(long).length === 2, 'nor does he stop in the middle of a remark');
  }
  {
    // on a phone nobody gets in between the two halves of a remark, unless there is something to look at, and then he begins again
    const [a, b] = ['Your tongue is longer than it was.', 'This is not how tongues work.'],
      card = 'There is a postcard for you.';
    ok(talk([[`${a} ${b}`, { p: 2, keep: 1 }, 1], [card, { p: 4 }, 0]], 390) === [a, b, card].join(' | '), 'whoever has begun finishes first');
    ok(talk([[`${a} ${b}`, { p: 2, keep: 1 }, 1], [card, { p: 4 }, 0], ['Look.', { p: 3, cue: 1 }, 0]], 390) === [a, 'Look.', card, a, b].join(' | '), 'or says all of it afterwards');
    ok(talk([[`${a} ${b}`, { p: 2, keep: 1 }, 3], ['Look.', { p: 3, cue: 1 }, 0]], 390) === [a, b, 'Look.'].join(' | '), 'and nobody cuts off the end of it');
    ok(talk([[`${a} ${b}`, { p: 2, keep: 1 }, 2.35], ['Look.', { p: 3, cue: 1 }, 0]], 390) === [a, b, 'Look.'].join(' | '), 'or gets in between just when the first half has been read');
    const glass = { p: 4, cue: 1, now: 1 };
    ok(talk([[`${a} ${b}`, { p: 2, keep: 1 }, 3], ['A daisy.', glass, 0]], 390) === [a, b, 'A daisy.', a, b].join(' | '), 'only a landmark does, and then he tells it all again');
    const two = narrator(390);
    two.voice(`${a} ${b}`, { p: 2, keep: 1 });
    two.go(1);
    two.hold(3, 'hush');
    two.go(2.8);
    ok(two.said() === a, 'he does not start on the second half when there is a glass on the water');
    two.voice('A daisy.', glass);
    two.go(20);
    ok(two.said() === [a, 'A daisy.', a, b].join(' | '), 'but afterwards: ' + two.said());
    const him = narrator(1280);
    him.voice(TE.text.SAY.daisy, { p: 5 });
    him.go(1);
    him.voice('Look.', { p: 3, cue: 1 });
    him.go(4);
    him.voice('That was you.', { p: 4, cue: 1 });
    him.go(20);
    ok(him.said() === [TE.text.SAY.daisy, 'Look.', TE.text.SAY.daisy, 'That was you.'].join(' | '), 'nor is anything cut short twice: ' + him.said());
    ok(talk([['That was air.', { p: 0.9 }, 0.2], ['Look.', { p: 3, cue: 1 }, 0]]) === 'That was air. | Look.', 'and small talk is not repeated');
  }
  {
    // Only the useful ones (Settings, Words on the pond): he still makes his remarks, but nobody sees them, and what matters does not wait for them
    for (const wide of [390, 1280]) {
      const him = narrator(wide),
        no = 'You are not heavy enough yet. You would go up.';
      him.W.scene.words = 2;
      him.voice('Taller than anyone who has ever trodden on you. ' + TE.text.SAY.daisy, { p: 4 });
      him.go(0.5);
      ok(him.said() === '', 'a remark is not to be seen: ' + him.said());
      him.voice(no, { p: 4, need: 1 });
      him.go(0.5);
      ok(him.said() === no, 'and why something does not work is, at once: ' + him.said());
      him.go(20);
      him.voice(TE.text.SAY.ready, { p: 8 });
      him.go(20);
      ok(him.said() === no + ' | ' + TE.text.SAY.ready, 'and so is the Moon: ' + him.said());
    }
  }
  {
    // a remark that is no longer true by the time there is room for it
    const him = narrator(1280);
    let flies = 3;
    him.voice('A long story about a cow and a hat.', { p: 6 });
    him.voice(TE.text.BEATS[0].say, { p: 2, keep: 1, until: () => TE.text.BEATS[0].until({ life: { caught: flies } }) });
    him.go(1);
    flies = 90;
    him.go(20);
    ok(TE.text.BEATS[0].id === 'more' && him.said() === 'A long story about a cow and a hat.', 'after ninety flies nobody has to be told that there are more');
  }
  // Every landmark has its glass open for four seconds at most, and by then the last thing about it has been there for one, or nearly.
  const him = narrator(390),
    first = s => him.breaths(s).slice(0, -1).reduce((a, b) => a + Math.max(2.4, b.length * 0.062), 0);
  for (const m of X.MARKS.concat(X.FAR, X.BEYOND)) ok(first(m.say) < 3.05, `can be read while there is something to see: ${m.id}, ${first(m.say).toFixed(1)} s`);
  for (const s of [X.MARK.eyebrow.say, TE.text.SAY.reflex, TE.text.SAY.wall, TE.text.SAY.wallGot, TE.text.SAY.bent, TE.text.SAY.daisy, TE.text.SAY.moonShort.replace('{reach}', '10 cm')])
    ok(him.breaths(s).length === 1, 'is said in one breath, also on a phone: ' + s);
}
// 18. The first evening: what is said when, and the one that gets away.
{
  require(J('chase.js')); // the rules of it. The rest needs a pond
  const T = TE.text,
    F = TE.chase,
    beat = id => T.BEATS.find(b => b.id === id),
    g = TE.createGame(null, 0),
    S = g.state;
  S.life.caught = 7;
  ok(beat('twitch').when(S, g.derived) && !beat('twitch').until(S, g.derived), 'something twitches after the sixth fly');
  S.up.reflex1 = 1;
  ok(beat('twitch').until(S, g.derived) && !beat('reflex'), 'but not when it is a reflex already. That has its own moment, when you have eaten the card');
  ok(fs.readFileSync(J('ui.js'), 'utf8').includes(`SAY.reflex, { p: eaten ? 5 : 2, cue: eaten, tag: '${beat('twitch').tag}'`), 'and what is still waiting to be said about the twitch is not said then');
  S.flags.bent = 1;
  S.life.settled = 1;
  S.run.secs = 69;
  ok(!beat('still').when(S), 'whoever sits still can wait until there is less to look at');
  S.run.secs = 71;
  ok(beat('still').when(S), 'which is after a minute and ten seconds');
  S.run.stretch = 1;
  ok(!beat('eleven').when(S), 'the first stretch licks your eyebrow, and nobody talks about anything else');
  S.run.stretch = 2;
  ok(beat('eleven').when(S) && !beat('eleven').until(S), 'the second one makes your tongue longer');
  // What he says about something waits until it can be seen, and is dropped if it has been seen to.
  S.life.nights = 1;
  const at0 = S.time;
  ok([0.57, 0.6].every(v => ((S.time = v), !beat('night').when(S))) && ((S.time = 0.65), beat('night').when(S) && !beat('night').until(S)), 'it is night when it is dark, and not when the clock says so');
  S.life.nights = 2;
  ok(!beat('night').when(S), 'and that is only news the first time');
  S.time = at0;
  S.up.croak1 = 1;
  ok(beat('croak').when(S) && !beat('croak').until(S) && ((S.life.croaks = 1), beat('croak').until(S)), 'nobody asks you to press a button that you have pressed');
  // The first thing you buy must not leave the shop with nothing in it but a heading that goes away and comes back.
  ok(X.UP.spit1.need[0] === 'caught' && X.UP.spit1.need[1] <= X.UP.reflex1.cost, 'there is something else to improve by the time that you can pay for Reflex');

  // Whoever has seen it off knows what the game is about.
  const chase = fs.readFileSync(J('chase.js'), 'utf8');
  ok(/want the Moon/.test(T.SAY.goal) && /Reach \$\{TE\.data\.MEALS\[0\]\.the\}/.test(chase) && X.MEALS[0].the === 'the Moon' && /say\(SAY\.goal/.test(chase), 'he is told that he wants the Moon, and it is written under her');
  ok(/whose\.name \+ ', '/.test(chase), 'and at the end of the ladder it says whose place that is');

  // It comes at the twentieth fly of the first life, and never in any other.
  const at = (caught, secs, o = {}) => F.due({ flags: o.flags || {}, life: { caught, metas: o.metas || 0 }, run: { secs } });
  ok(at(20, 26) && !at(19, 99) && !at(20, 20) && at(5000, 9000), 'at the twentieth, or as soon after that as there is time');
  ok(!at(20, 26, { flags: { bent: 1 } }) && !at(20, 26, { metas: 1 }) && !at(5000, 60, { metas: 17 }), 'and only on the first evening');
  const old = { life: { metas: 3, eclipses: 0 }, flags: {} };
  F.owe(old);
  ok(!old.flags.title && !F.writes(old, 'daisy') && F.writes(old, 'gnome'), 'nor does an old pond get the title, or the first letter');
  ok(F.late(old, 'daisy') && !F.late(old, 'gnome') && /TE\.chase\.late\(S, at\)/.test(fs.readFileSync(J('main.js'), 'utf8')), 'not even if it has been waiting for that all along');
  const young = { life: { metas: 0, eclipses: 0 }, flags: {} };
  F.owe(young);
  ok(young.flags.title === 1 && F.writes(young, 'daisy'), 'a young one does');
  young.flags.title = 2;
  F.owe(young);
  ok(young.flags.title === 2, 'once');
  ok(T.CARDS[0].at === 'daisy' && new Set(T.CARDS.map(c => c.at)).size === T.CARDS.length, 'the first letter comes from the daisy, and there is only one from anywhere');
  // Afterwards you are told where it is now, however quick you are.
  const L = X.MARKS.concat([X.MARK.moon]),
    where = (marks, ...got) => F.where({ run: { marks } }, L, got.map(id => ({ mark: X.MARK[id] })));
  ok(where(0) === T.SAY.daisy && where(1) === T.SAY.daisy && where(1, 'eyebrow') === T.SAY.daisy, 'it is on the daisy, and licking your own eyebrow first does not say that');
  ok(where(2) === L[2].fly && where(2, 'eyebrow', 'daisy') === '', 'or further on, and nobody says so twice');
  ok(F.short(0.1, X.MARK.moon.m) === 'short by 384,399,999.9 m' && F.short(1e6, X.MARK.moon.m) === 'short by 383,400,000 m', 'he is short by what it says: ' + F.short(0.1, X.MARK.moon.m));

  // The line from the ladder to the Moon is there for as long as that is what you are stretching for, and says how far it is.
  let seen = 0;
  X.MEALS.slice(0, 8).forEach((q, n) => {
    const g = TE.createGame(null, 0),
      S = g.state,
      line = () => F.far(S, g.recalc(), g.moonM());
    S.life.eclipses = S.course = n;
    S.life.metas = n;
    ok(n || line() === 0, 'not before there is a ladder');
    S.flags.bent = 1;
    ok(line() === q.m && !/NaN|undefined|e\+/.test(TE.dist(line())), `${q.id} is ${TE.dist(q.m)} away`);
    S.run.lift = g.stretchesTo(q.m);
    ok(g.recalc().reach >= q.m && line() === 0, 'until you can touch it');
    S.flags.moonless = 1;
    S.run.lift = 0;
    ok(line() === 0, 'and not while there is nobody');
    S.flags.moonless = 0;
    S.flags.egg = 1;
    ok(line() === 0, 'and an egg does not stretch');
    seen++;
  });
  ok(seen === 8, 'every one has been tried');

  // How long things take. They are written down where they happen.
  const read = f => fs.readFileSync(J(f), 'utf8'),
    B = eval('(' + read('moments.js').match(/const BROW = (\{[^}]+\})/)[1] + ')'),
    [, out, , stick, home] = read('page.js').match(/const OUT = ([\d.]+),\s+NEXT = ([\d.]+),\s+STICK = ([\d.]+),\s+HOME = ([\d.]+)/).map(Number);
  ok(B.wait === 1.5 && Math.abs(B.off - B.hit - 1.5) < 1e-9 && B.home > B.off, 'your tongue is on your eyebrow for a second and a half, and waits for as long at most');
  ok(B.turn >= 0.8 + 0.042 * Math.max(...[T.SAY.reflex, X.TOAD.common.hello, 'Gerald has caught one. He says you can count it.'].map(s => s.length)), 'or until what is being said about somebody else has been read');
  ok(Math.abs((out + stick + home) * 3 - 1) < 0.05 && /slow: o\.first \? 3 :/.test(read('page.js')), 'the first thing off a card takes a second');
  const sounds = new Set(fs.readdirSync(J('')).flatMap(f => [...read(f).matchAll(/^ +(\w+)\(\w+, t(?:, \w+)?\) \{/gm)].map(m => m[1])));
  for (const [, id] of read('chase.js').matchAll(/sfx\('(\w+)'/g)) ok(sounds.has(id), 'there is no such sound: ' + id);
}
// What has been cut out of paper: the table belongs to these sheets, and to no older ones.
{
  require(J('sheet-table.js'));
  const { sheets, things, casts, data, fine } = TE.sheetTable;
  // what only a large sharp screen reads (js/sheets.js) is of the same baking: one more of each, with as many pictures
  if (fine) {
    const file = path.join(__dirname, '..', 'sheets', fine);
    ok(fs.existsSync(file), 'the table of the finest sheets is there: ' + fine);
    new Function('TE', fs.readFileSync(file, 'utf8'))({
      sheets: {
        finer: F => {
          for (const n in F.sheets) ok(sheets[n] && F.sheets[n][1] > sheets[n][sheets[n].length - 1][1], n + ' has a finer sheet than the others');
          for (const id in things) if (F.sheets[things[id].in]) ok(F.at[id] && F.at[id].length === things[id].at[0].length, id + ' is on the finest sheet as well, all of its pictures');
          for (const n in F.sheets) sheets[n].push(F.sheets[n]);
          for (const id in F.at) things[id].at.push(F.at[id]);
        }
      }
    });
  }
  for (const [name, both] of Object.entries(sheets))
    for (const [f] of both) ok(fs.existsSync(path.join(__dirname, '..', 'sheets', f)), `the sheet is there: ${f}, of ${name}`);
  for (const [id, q] of Object.entries(things)) {
    const both = sheets[q.in] || [];
    ok(both.length && both.length === q.at.length, id + ' is on a sheet, and in as many sizes as there are of it');
    q.at.forEach((list, i) => ok(list.every(([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= both[i][2] && y + h <= both[i][3]), id + ' lies within its sheet'));
    ok(!q.names || (q.names.length === q.at[0].length && new Set(q.names).size === q.names.length), id + ' has a name for each of its pictures, and no two have the same');
  }
  // The planets, the Sun and the Earth have eyes of their own. They blink as the Moon always has, and never stand further open than half
  if (sheets.moon)
    for (const { id } of X.MEALS.slice(1)) {
      const F = data['planet-' + id],
        eyes = ['l', 'r'].map(s => things[`planet.${id}.eye.${s}`]);
      ok(things['planet.' + id] && things['planet.pick.' + id] && things[`planet.${id}.mouth`], id + ' is there, with a mouth, and there is a small picture of it');
      ok(F && eyes.every(q => q && q.in === things['planet.' + id].in && q.names.join() === 'shut,low,half'), id + ' has eyes of its own, on the same sheet');
      (F.moons || []).forEach((m, i) => ok(things[`planet.${id}.moon.${i + 1}`] && m.r > 0 && Math.abs(m.secs) >= 4, id + ' has company'));
      // wherever it looks, with its lids at rest or on their way down, the middle of the pupil is in the eye and not behind the lid
      const { ball, low, hang, look } = F;
      for (const a of [-1, 0, 1])
        for (const y of look.by) {
          ok(Math.hypot(a * look.out, (y - ball[0]) / ball[1]) < 1 && y > hang * (1 - (a * look.out) ** 2), id + ' keeps its pupils in its eyes');
          ok(y + low * 0.35 + look.pupil > low + hang + 0.03, id + ' has them while she blinks as well');
        }
    }
  // an animal says where everything is on it, and there is a veil for every hour and every row, or it would sit in the evening at midnight
  const HAS = ['fit', 'eyes', 'mouth', 'nose', 'belly', 'hat', 'pad', 'water', 'half', 'low', 'top'];
  for (const [id, q] of Object.entries(casts)) ok(HAS.every(k => q[k] !== undefined) && q.mouth.corners && q.mouth.root, id + ' says where everything is on it');
  const ROWS = ['hero', 'near', 'mid', 'far', 'bank'];
  if (Object.keys(casts).length)
    ok(data.light && ['dawn', 'noon', 'dusk', 'night', 'gone'].every(h => ROWS.every(z => data.light.veils[h][z])) && data.light.weather.rain && data.light.weather.after, 'light has been taken in as well');

  // A rare one is dressed by outlines that belong to the pictures of its kind (paper-kin.js). Whoever has been baked anew has to be traced anew.
  if (Object.keys(casts).length) {
    const R = data['kin-regions'];
    for (const id in casts) ok(R.spots[id + '.P.rest'] && R.rim[id + '.P.rest'] && (R.mean[id + '.P.rest'] || R.mean[id + '.far']), id + ' has places for markings: node workshop/paper/regions.js');
    for (const [id, list] of Object.entries(R.of)) {
      ok(things[id] && things[id].at[0].length === list.length, id + ' has outlines for each of its pictures, and no older ones');
      ok(list.every(q => [...q.matchAll(/([A-Z])(-?\d+)/g)].every(([, k, n]) => k === 'U' || R.line[n])), id + ' has all of its outlines');
    }
  }

  // Whoever lays a picture down asks for it by its name. If there is a mistake in it nothing complains: it is painted by hand for ever, or it is
  // the first picture and not the one that was meant. So whatever the code calls by name has to be there, as soon as anything of its family is.
  // 'sag' + level is only the beginning of a name, and then something has to begin like that.
  const parts = (s, stop) => {
    // up to the bracket that closes it, or to the next comma: what stands between them
    const list = [''];
    for (let i = 0, deep = 0, quote = ''; i < s.length; i++) {
      const ch = s[i];
      if (quote) quote = ch === quote && s[i - 1] !== '\\' ? '' : quote;
      else if (`'"\``.includes(ch)) quote = ch;
      else if ('([{'.includes(ch)) deep++;
      else if (')]}'.includes(ch) && !deep--) break;
      if (ch !== ',' || deep || quote) list[list.length - 1] += ch;
      else if (stop) break;
      else list.push('');
    }
    return list.map(q => q.trim());
  };
  // Every name in a piece of code: [the name, whether that is all of it]. Not what something is only compared with, and not the end of a sum.
  const called = code =>
    [...(code || '').matchAll(/(===? *|!== *|\+ *)?(?:'([^']*)'|`([^`$]*)([^`]*)`)( *\+)?/g)].filter(m => !m[1]).map(m => [m[2] === undefined ? m[3] : m[2], !m[4] && !m[5]]);
  const suits = ([name, all], list) => list.some(q => (all ? q === name : q.startsWith(name)));
  function misspelt(code, { things, sheets }) {
    const wrong = [],
      ids = Object.keys(things),
      firsts = (list, by) => new Set(list.map(q => q.split(by)[0])),
      families = firsts(ids, '.'),
      kinds = firsts(Object.keys(sheets), '-'),
      whole = ids.flatMap(id => id.split('.').slice(1).map((_, i, a) => id.split('.').slice(0, a.length - i).join('.'))), // you.L, for a puppet
      also = [...code.matchAll(/(\w+) = TE\.sheets\b(?!\.)/g)].map(m => m[1]);
    for (const m of code.matchAll(/([\w.]+)\.(draw|cut|has|puppet|want)\(/g)) {
      if (m[1] !== 'TE.sheets' && !also.includes(m[1])) continue;
      const a = parts(code.slice(m.index + m[0].length)),
        what = called(a[m[2] === 'draw' || m[2] === 'puppet' ? 1 : 0]);
      if (m[2] === 'want') {
        for (const q of what) if (kinds.has(q[0].split('-')[0]) && !suits(q, Object.keys(sheets))) wrong.push(q[0]);
        continue;
      }
      for (const q of what) if (families.has(q[0].split('.')[0]) && !suits(q, m[2] === 'puppet' ? whole : ids)) wrong.push(q[0]);
      if (what.some(q => !families.has(q[0].split('.')[0]))) continue; // it has not been cut yet
      const there = ids.filter(id => !what.length || what.some(([name, all]) => (all && m[2] !== 'puppet' ? id === name : id.startsWith(name)))),
        names = there.flatMap(id => things[id].names || []),
        frames = m[2] === 'cut' ? [a[2]] : [...a.join().matchAll(/\bframe: */g)].map(f => parts(a.join().slice(f.index + f[0].length), true)[0]);
      if (there.length) for (const q of frames.flatMap(called)) if (!suits(q, names)) wrong.push(what.map(w => w[0]).join('/') + ' ' + q[0]);
    }
    return wrong;
  }
  for (const f of fs.readdirSync(J(''))) {
    const wrong = misspelt(fs.readFileSync(J(f), 'utf8'), TE.sheetTable);
    ok(!wrong.length, `${f} asks for pictures nobody has cut: ${wrong.join(', ')}`);
  }
  // and it does find them
  const table = { sheets: { 'cast-L-you': [], cast: [] }, things: { 'you.L.body': { names: ['body', 'sag1', 'sag2'] }, 'you.L.eye': { names: ['shut', 'bored'] }, 'fly.grey': {} } },
    finds = (code, ...list) => ok(misspelt(code, table).join() === list.join(), `the names in "${code}": ${misspelt(code, table)}`);
  finds(`const S = TE.sheets; S.draw(c, 'you.L.body', x, f(y, 2), 9, { turn: 1, frame: a === 'no' ? 'sag1' : 'body' }); S.cut('you.L.eye', px, 'shut')`);
  finds(`TE.sheets.has('you.L.boddy') || TE.sheets.has(id + '.L.body') || TE.sheets.has('cow.body')`, 'you.L.boddy');
  finds(`TE.sheets.draw(c, 'you.L.body', x, y, 9, { frame: 'sagg1' }) || TE.sheets.draw(c, 'fly.' + kind, x, y, 9)`, 'you.L.body sagg1');
  finds(`TE.sheets.cut('you.L.' + part, 9, 'sag' + n); TE.sheets.cut('you.L.' + part, 9, 'sog' + n); TE.sheets.cut('you.M.' + part, 9)`, 'you.L. sog', 'you.M.');
  finds(`TE.sheets.puppet(c, 'you.L', x, y, 9, { eye: { frame: 'shot' } }); TE.sheets.puppet(c, 'you.K', x, y, 9)`, 'you.L shot', 'you.K');
  finds("TE.sheets.want('cast-L-yuo', 'body'); TE.sheets.want('cast-L-' + id, 'body'); TE.sheets.want('cast'); TE.sheets.cut(`you.L.${part}`, 9, `sag${n}`)", 'cast-L-yuo');
}
// 19. Who catches what (why.js). Whoever is there, whatever they have eaten and whatever the weather is: every sum on that page comes to the number
// that the rules use, and it never has to say that there is something it has not been told about.
{
  require(J('why.js'));
  const W = TE.why,
    dir = path.join(__dirname, '..', 'workshop', 'kit', 'saves');
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, // the same ponds every time
    pick = l => l[Math.floor(rnd() * l.length)],
    some = (n, k) => (rnd() < n ? k : 0),
    kinds = X.TOADS.map(q => q.id),
    wrong = {},
    say = (what, a, b, where) => {
      const off = b ? Math.abs(a / b - 1) : Math.abs(a);
      if (!(off < 1e-9)) (wrong[what] = wrong[what] || []).push(`${where}: ${a} and not ${b}`);
    },
    said = w => w.steps.map(o => [o.say, o.note, o.aside, o.who].join(' ')).join(' ');
  let words = '',
    most = 0;
  const saves = fs.existsSync(dir) ? fs.readdirSync(dir) : []; // there are none in an edition (workshop/paper/edition.js), and then it is a new pond that is mixed up
  for (const f of ['a new pond', ...saves])
    for (let i = 0; i < 25; i++) {
      const g = saves.includes(f) ? TE.createGame(TE.loadText(fs.readFileSync(path.join(dir, f), 'utf8'))) : TE.createGame(),
        S = g.state,
        D = g.derived;
      // the first time it is as it was left, and then it is mixed up
      if (i) {
        Object.assign(S, { time: rnd(), quiet: some(0.5, 200 * rnd()), body: pick(X.BODIES).id, pond: pick(X.PONDS).id });
        Object.assign(S, { galaxy: some(0.4, pick([1, 2, 3])), moons: some(0.3, 2), golden: some(0.5, 130), axo: some(0.6, 9), laid: some(0.8, 1e4) });
        S.rain.left = some(0.5, 30);
        S.buffs = some(0.5, 1) ? { [pick(X.BUFFS).id]: 9 } : {};
        S.act = { ...S.act, id: pick(X.ACTS).id, left: some(0.3, 9) };
        S.cheer = { ...S.cheer, id: pick(kinds), left: some(0.5, 9) };
        S.gild = { ...S.gild, lv: some(0.4, 2), m: some(0.4, 200) };
        S.run.king = some(0.6, pick(X.ROYALS).id) || null;
        S.run.queen = rnd() < 0.3 ? S.run.king : some(0.4, pick(X.ROYALS).id) || null;
        if (rnd() < 0.3) S.course = pick([1, 4, X.MEALS.length - 1]);
        for (const q of X.MEALS) if (rnd() < 0.3) S.meals[q.id] = pick([1, 2, 8]);
        for (const q of X.PONDS) S.stars[q.id] = Math.floor(rnd() * 4);
        for (const q of X.FAR) if (rnd() < 0.3) S.marks[q.id] = 1;
        for (const q of X.UPGRADES) if (rnd() < 0.3) S.up[q.id] = 1;
        for (const q of X.GENES) if (rnd() < 0.2) S.genes[q.id] = q.max || 1;
        for (const id of kinds) {
          if (rnd() < 0.3) S.toads[id] = pick([0, 1, 12, 340]);
          if (rnd() < 0.3) S.free[id] = pick([0, 1, 50]);
          if (rnd() < 0.2) S.giga[id] = { n: 400, m: 500, o: 300, k: 9, lv: 1 };
        }
        S.young = some(0.7, S.free.common || 0);
        if (S.rares.length) S.lead = S.rares.slice(0, 3).map(r => r.u);
        g.recalc();
      }
      const L = g.ledger(),
        at = `${f} ${i}`;
      say('everybody together', W.list(g).reduce((n, q) => n + q.v, 0), D.income, at);
      for (const q of W.list(g)) {
        if (q.id === 'you') continue;
        const w = W.why(g, q.id, L),
          one = w.steps.find(o => o.sub);
        most = Math.max(most, Math.abs(w.rest));
        words += said(w);
        say(q.id, w.steps[w.steps.length - 1].v, q.id === 'surinam' ? D.births * 60 : D.toad[q.id].total * D.toad[q.id].ice, at);
        if (q.id !== 'surinam') say(q.id + ' in the list', q.v, w.sum, at);
        if (q.id !== 'surinam' && q.n) say('one ' + q.id, one.v, D.toad[q.id].each, at);
        if (q.id === 'surinam' && w.young.n) say('her young', w.young.v, (D.toad.common.each * D.toad.common.ice * S.young), at);
      }
      for (const [id, sum] of [['pond', D.x('pond')], ['all', D.all], ['you', D.click]]) {
        const w = W.why(g, id, L);
        most = Math.max(most, Math.abs(w.rest));
        words += said(w);
        say(id, w.steps.length ? w.steps[w.steps.length - 1].v : 1, sum, at);
      }
      for (const { who, id, k } of W.led(L)) {
        const m = g.rares.leads(who) * D.x('lead.power');
        say('in charge', k, who.k === id ? m : 1 + (m - 1) / 2, at);
      }
    }
  for (const id of ['everybody together', 'in charge', 'her young', 'pond', 'all', 'you', ...kinds.flatMap(id => [id, 'one ' + id, id + ' in the list'])])
    ok(!wrong[id], `who catches what, ${id}: ${(wrong[id] || []).length} wrong, ${(wrong[id] || [])[0]}`);
  ok(most < 1e-9, 'and nothing is left over that nobody can explain: ' + most);
  ok(!/undefined|NaN|null|Infinity|\[object|!/.test(words), 'all of it in words: ' + (words.match(/.{30}(undefined|NaN|null|Infinity|\[object|!).{20}/) || [''])[0]);

  // Whatever is thought of next is on the page with its name, without anybody having to put it there
  const g = TE.createGame(),
    S = g.state,
    it = { id: 'made.up', name: 'Something new', fx: ['pond', 'all', 'hand', 'toad.peeper', 'chorus.power', 'birth.rate'].map(k => [k, 'x', 1.5]).concat([['share', '+', 0.01]]) };
  Object.assign(S.toads, { common: 40, peeper: 30, surinam: 12 });
  X.UPGRADES.push(it);
  S.up[it.id] = 1;
  const L = g.ledger();
  for (const id of ['pond', 'all', 'you', 'peeper', 'surinam']) {
    const w = W.why(g, id, L);
    ok(said(w).includes('Something new') && Math.abs(w.rest) < 1e-9, `something new is among what counts for ${id}`);
  }
  X.UPGRADES.pop();
  const odd = W.why(g, 'pond', L.concat({ k: 'pond', op: 'x', v: 3, what: 'comet', who: { name: 'A comet' } }));
  ok(said(odd).includes('A comet') && Math.abs(odd.rest - 2) < 1e-9, 'and what the rules do not know is not swept under the lily pad');
}
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(bad ? 1 : 0);
