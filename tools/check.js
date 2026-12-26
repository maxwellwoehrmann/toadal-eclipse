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
  ...X.BUFFS,
  ...X.ACTS,
  ...X.MOONS,
  ...X.PONDS,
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
  if (r.does && r.fx && r.fx.length === 1 && r.fx[0][1] === 'x') {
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
  g.gain(3e9);
  g.recalc();
  const a = g.derived.spawnNow;
  ok(a >= 9, 'spawn after a billion: ' + a);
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
  ok(!g.isReady() && !g.eatMoon(), 'too light to pull');
  S.run.made = 7e27;
  ok(g.isReady() && g.eatMoon() === 1 && S.golden === 1, 'the first Moon brings one golden toad');
  ok(S.flags.moonless, 'and the sky is empty');
  g.putBack('paper');
  ok(!S.flags.moonless && g.moonM() > 7e8, 'the next one is further away');
  let tot = 0;
  const G = TE.createGame(null, 0);
  G.state.run.stretch = 400;
  G.state.run.made = 1e300;
  for (let i = 0; i < 16; i++) {
    G.recalc();
    tot += G.eatMoon() || 0;
  }
  ok(G.state.golden > 1500, 'sixteen Moons make more golden toads than were ever counted: ' + G.state.golden);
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
  for (const m of X.MARKS.concat(X.BEYOND)) {
    if (m.id === 'eyebrow' || m.id === 'moon') continue; // your own face, and the ending
    const v = TE.views.V[m.id];
    ok(v && typeof v.back === 'function' && v.at.length === 3 && v.lick.length === 3 && v.lick.every(p => on(p)), 'can be licked: ' + m.id);
    ok(v && (X.BEYOND.includes(m) ? !v.fly : on(v.fly)), 'the fly has been there, or has not: ' + m.id);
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
{
  const g = fresh(),
    S = g.state,
    w = g.moonW();
  S.life.eclipses = 1;
  g.recalc();
  ok(g.moonW() / w >= 50, 'the second Moon is a good deal heavier than the first');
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
  const elsewhere = [...X.UPGRADES, ...X.GENES, ...X.MOONS, ...X.PAIRS].map(q => q.name.toLowerCase()),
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
    how = { lids: ['Three'], away: ['Three'], army: ['1,120', k], awayArmy: ['1,120', k] },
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
        ['ink', 'tongue-pale'],
        ['soft', 'card'],
        ['soft', 'lift'],
        ['soft', 'bank'],
        ['leaf', 'card'],
        ['news', 'bank']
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
    q.state.golden = 50;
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
      const stop = Math.min(own * X.CALL[2], X.NEED * 2 ** lv);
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
    for (const k of ['common', 'redeye']) S.free[k] = X.NEED * 2;
    ok(R.merge('common') && ((S.free.common = X.NEED * 2), R.merge('common')) && R.merge('redeye'), 'two giga frogs');
    const big = D.toad.common.giga;
    g.gain(1e30);
    g.recalc();
    g.metamorphose();
    ok(Object.keys(S.giga).join() === 'common' && S.giga.common.lv === 1 && D.toad.common.giga < big && R.need('common') === Math.round(X.NEED * 1.6), 'the one that has been one for longest comes with you, and has shrunk');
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
        ok(need === X.NEED * 2 ** lv && m >= need, `${kind}: number ${lv + 1} takes ${need}`);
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
        S.free[kind] = X.NEED * 2 * 2 ** lv;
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
    ok(S.me === a.u && !S.lead.length && S.body === 'you' && g.derived.x('croak.power') === 1.5, 'you may be one of them, and a rare common toad is a toad');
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
    for (const [k, i] of [['peeper', 0], ['redeye', 1]]) R.lead(rare(g, 5, k, { n: { quick: 5, strong: 5 } }).u, i);
    S.me = rare(g, 5, 'dart', { n: { quick: 5 } }).u;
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
      () => g.wear(one(['top', 'snail']), Math.random() < 0.5)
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
    had = { scene: TE.scene, audio: TE.audio, answers: TE.answers, giants: TE.giants },
    files = [...fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/src="js\/([\w-]+)\.js"/g)].map(m => m[1]);
  TE.scene = { join: none, stage: {}, puffUp: none, dpr: 1 };
  TE.audio = { SFX: {}, kit: {} };
  TE.answers = { THINGS: [], inOrder: none };
  for (const f of [...files.slice(0, files.indexOf('light')), 'giants']) require(J(f + '.js')); // everybody who draws a toad
  const V = TE.scene,
    kinds = X.ABILITIES.map(q => q.id);
  for (const [W, H, hudW, hudH] of [[390, 380, 230, 62], [360, 300, 240, 62], [840, 800, 390, 93], [760, 414, 390, 93], [476, 390, 300, 62], [1400, 1100, 420, 93]]) {
    const U = Math.min(W, H * 1.15),
      at = `${W} by ${H}`;
    Object.assign(V, { W, H, U, hz: H / W > 1.25 ? 0.6 : 0.55, lane: true, hudW, hudH, moon: { x: 0.79, y: Math.min(0.25, Math.max(0.17, 0.115 + (0.1 * U) / H)), r: 0.1 } });
    const mx = 0.79 * W,
      my = V.moon.y * H,
      mr = 0.1 * U;
    for (let k = 1; k <= 14; k++)
      for (const lv of [1, 2, 9]) {
        const P = TE.giants.places(kinds.slice(0, k).map((id, spot) => ({ id, spot, hill: spot % 4 === 3, k: spot % 4 === 3 ? 1 : 1.2 * TE.giants.grownBy(lv) }))),
          list = Object.entries(P).map(([id, p]) => ({ ...p, up: kinds.indexOf(id) % 4 === 3 ? 0.985 : TE.giants.shape(id).top }));
        ok(list.length === k, `${at}: there is a place for each of ${k}`);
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
  Object.assign(TE, had);
}
// 11. What happens in the sky: js/swarms.js moves it about, but what it is worth is decided here.
{
  const g = fresh(),
    S = g.state;
  S.toads.common = 40;
  S.flags.bent = 1;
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
  for (const f of ['art', 'backdrop', 'ponds-a', 'ponds-b']) require(J(f + '.js'));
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
                return /Gradient/.test(k) ? { addColorStop() {} } : k === 'getImageData' ? { data: new Uint8Array(a[2] * a[3] * 4) } : { a: 1, b: 0 };
              },
        set: (t, k, v) => ((t[k] = v), true)
      }
    );
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  for (const f of ['toads', 'variants', 'eggs']) require(J(f + '.js'));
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
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(bad ? 1 : 0);
