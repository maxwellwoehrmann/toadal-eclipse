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
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(bad ? 1 : 0);
