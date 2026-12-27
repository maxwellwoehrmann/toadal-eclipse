/* Checks the rules without a screen: node tools/check.js
   No upgrade may promise something the engine does not do, and nothing may lose a save. */
'use strict';
const fs = require('fs'),
  path = require('path'),
  J = f => path.join(__dirname, '..', 'js', f);
for (const f of ['format', 'data', 'text', 'core']) require(J(f + '.js'));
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
const src = ['core.js', 'scene.js', 'ui.js', 'main.js', 'finale.js'].map(f => fs.readFileSync(J(f), 'utf8')).join('\n'),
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
  for (const b of X.BUFFS) ok(new RegExp('\\n    ' + b.id + ': \\{').test(show), 'there is something to see when you have eaten this: ' + b.id);
  const g = fresh();
  ok(g.catchString([0, 2, 2, 1]).over === 2, 'the ones that were upside down are counted');
}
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
  ok(X.UP.share1.does.includes(`adds ${200 * X.SHARE}% of what the pond makes`), 'as it says');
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
    for (let i = 0; i < 200; i++) {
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
    ok(full === 200 && tied > 110 && tied < 190, `after a night away there are often two in the web that belong together: ${tied} of 200`);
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
      if (axo || !T.rate) ok(k === 0, `${T.id} never doubles, so nobody says so`);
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
// 12. What a finger finds in the water. The ponds are painted with a pen that leaves no mark, to hear what is standing where.
{
  const pen = new Proxy(
    { canvas: { width: 700, height: 700 } },
    { get: (t, k) => (k in t ? t[k] : /Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => ({ a: 1 })), set: (t, k, v) => ((t[k] = v), true) }
  );
  globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  for (const f of ['art', 'sheet-table', 'sheets', 'paper-pond', 'paper-ponds', 'backdrop', 'ponds-a', 'ponds-b']) require(J(f + '.js'));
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
  g.wear('propeller', false);
  ok(!on() && S.hats.propeller, 'you can take it off');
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
        W = { scene: { H: tall, welcome: () => false }, moments: { now: null }, chase: { now: null } },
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
  for (const m of X.MARKS.concat(X.BEYOND)) ok(first(m.say) < 3.05, `can be read while there is something to see: ${m.id}, ${first(m.say).toFixed(1)} s`);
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

  // The line from the ladder to the Moon is there for as long as that is the Moon you are stretching for, and says how far it is.
  let seen = 0;
  for (const type of ['', ...X.MOONS.map(m => m.id)])
    for (let n = type ? 1 : 0; n < 34; n += type ? 4 : 1) {
      const g = TE.createGame(null, 0),
        S = g.state,
        line = () => F.far(S, g.recalc(), g.moonM());
      S.life.eclipses = n;
      S.life.metas = n;
      ok(n || line() === 0, 'not before there is a ladder');
      S.flags.bent = 1;
      S.moonType = type;
      const m = g.recalc() && g.moonM();
      ok(line() === m && Math.abs(m / (X.MARK.moon.m * 2 ** n * g.derived.x('moon.near')) - 1) < 1e-9 && !/NaN|undefined|e\+/.test(TE.dist(line())), `after ${n} of them it is ${TE.dist(m)} away ${type}`);
      S.run.lift = Math.ceil(Math.log(m / g.derived.reach) / Math.log(g.derived.ratio)) + 2;
      ok(g.recalc().reach >= m && line() === 0, 'until you can touch it');
      S.flags.moonless = 1;
      S.run.lift = 0;
      ok(line() === 0, 'and not while it is in your stomach');
      S.flags.moonless = 0;
      S.flags.egg = 1;
      ok(line() === 0, 'and an egg does not stretch');
      seen++;
    }
  ok(seen > 60, 'every Moon has been tried');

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
  const { sheets, things, casts, data } = TE.sheetTable;
  for (const [name, both] of Object.entries(sheets))
    for (const [f] of both) ok(fs.existsSync(path.join(__dirname, '..', 'sheets', f)), `the sheet is there: ${f}, of ${name}`);
  for (const [id, q] of Object.entries(things)) {
    const both = sheets[q.in] || [];
    ok(both.length && both.length === q.at.length, id + ' is on a sheet, and in as many sizes as there are of it');
    q.at.forEach((list, i) => ok(list.every(([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= both[i][2] && y + h <= both[i][3]), id + ' lies within its sheet'));
    ok(!q.names || (q.names.length === q.at[0].length && new Set(q.names).size === q.names.length), id + ' has a name for each of its pictures, and no two have the same');
  }
  // an animal says where everything is on it, and there is a veil for every hour and every row, or it would sit in the evening at midnight
  const HAS = ['fit', 'eyes', 'mouth', 'nose', 'belly', 'hat', 'pad', 'water', 'half', 'low', 'top'];
  for (const [id, q] of Object.entries(casts)) ok(HAS.every(k => q[k] !== undefined) && q.mouth.corners && q.mouth.root, id + ' says where everything is on it');
  const ROWS = ['hero', 'near', 'mid', 'far', 'bank'];
  if (Object.keys(casts).length)
    ok(data.light && ['dawn', 'noon', 'dusk', 'night', 'gone'].every(h => ROWS.every(z => data.light.veils[h][z])) && data.light.weather.rain && data.light.weather.after, 'light has been taken in as well');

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
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(bad ? 1 : 0);
