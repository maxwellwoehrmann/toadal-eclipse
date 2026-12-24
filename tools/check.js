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
    src.includes(`'${k}'`) ||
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
  [/six times|6×/, 6],
  [/half as (?:much|often) again|half as (?:much|often|fast)? ?again/, 1.5]
];
for (const r of rows)
  if (r.does && r.fx && r.fx.length === 1 && r.fx[0][1] === 'x') {
    const v = r.fx[0][2],
      pct = r.does.match(/(\d+)% (?:more|better|sooner|again)|\+(\d+)%/),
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
for (const list of ['TOADS', 'UPGRADES', 'GENES', 'HATS', 'BODIES', 'PONDS', 'SPECIALS', 'MARKS', 'ACH']) {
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
for (const r of rows.concat(X.TOADS, X.SPECIALS, X.ACH))
  for (const k of ['name', 'does', 'joke', 'rule', 'fact', 'more', 'say', 'text'])
    if (r[k]) {
      ok(!/[!]/.test(r[k]), `${r.id}.${k} raises its voice: ${r[k]}`);
      ok(!/—/.test(r[k]), `${r.id}.${k} has a long dash`);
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
// 6. Things that were once wrong, and are not to be wrong again.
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

// And no file has two functions of the same name side by side. The second would win, and nobody would say a word.
for (const f of fs.readdirSync(path.join(__dirname, '..', 'js'))) {
  const names = [...fs.readFileSync(J(f), 'utf8').matchAll(/^ {2}(?:async )?function (\w+)\(/gm)].map(m => m[1]),
    twice = names.filter((q, i) => names.indexOf(q) !== i);
  ok(!twice.length, `${f} has two of these: ${twice.join(', ')}`);
}

// 7. The big count shows every figure up to a billion and three decimals after that, and never more than there is.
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

// 8. The evening falls on the shop, and everything written there can still be read: 4.5 to 1, at every hour, on light and dark devices.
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
console.log(bad ? `${bad} of ${n} checks failed` : `all ${n} checks passed`);
process.exit(bad ? 1 : 0);
