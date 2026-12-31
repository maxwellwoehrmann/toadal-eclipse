/* Is everybody worth having, and is there always something to do?   node workshop/kit/fair.js [folder] [games: 6] [other numbers, as in pace.js]   (two at a time, two minutes)
   The same bot as in pace.js, up to the first Moon. What it says:
   waits     in each of the first four lives the longest time in which nothing was bought, and the longest in which nothing could be bought and nothing happened either
             (nothing happened: no odd fly, landmark, hat, wart, bet, midges, rain, night, king)
   pond      who catches how much of it, while the pond makes so many flies a second (powers of ten). young: those out of the Surinam toad's back, who are in 'common' as well
   to x2     what the button in the shop promises for the whole pond, and what it costs in seconds of what the pond makes
   new       the longest time without an improvement that helps this kind by name, as a share of the life, in lives 7 to 13: the middle one, and (in how many lives in ten it is
             more than a third). Then the same with every crowd that doubles it. It counts from the first one to the end of the life, for kinds that have one in its first half
   a night   how much of the pond is common toads before eight hours away and after them */
'use strict';
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'),
  path = require('path');
const FROM = [8, 10, 11, 12, 13, 14, 16, 18, 20, 23];
if (!isMainThread) {
  const { dir, seed, other } = workerData,
    bot = require(path.resolve(dir, 'tools/bot.js')),
    TE = globalThis.TE,
    X = TE.data,
    IDS = X.TOADS.map(q => q.id),
    out = { seed, lives: [], waits: [], bands: {}, ups: [], nights: [] };
  for (const k in other) {
    const way = k.split('.'),
      last = way.pop(),
      at = way.reduce((o, q) => o && o[q], X);
    if (!at || at[last] === undefined) throw new Error('there is no such number: ' + k);
    at[last] = other[k];
  }
  let on = false,
    next = 0,
    quiet = 0,
    dead = 0,
    was = 0,
    life = 0,
    wait = null,
    night = 0;
  const NEWS = ['special', 'mark', 'hat', 'ach', 'rain', 'dusk', 'court', 'crowned', 'full', 'croak', 'milestone', 'box', 'hatched', 'opened', 'ripe'];
  const seen = (id, l) => (out.ups[l] = out.ups[l] || {})[id] || (out.ups[l][id] = []);
  const r = bot.play({
    style: 'active',
    hours: 9,
    seed,
    court: seed % 2 ? 'best' : 'random',
    until: g => {
      const S = g.state,
        t = S.life.secs,
        l = S.life.metas;
      if (!on) {
        on = true;
        for (const k of ['toad', 'stretch', 'upgrade']) g.on(k, p => p && p.gift || ((quiet = S.life.secs), (dead = S.life.secs)));
        for (const k of NEWS) g.on(k, () => (dead = S.life.secs));
        // an improvement counts for whoever it helps by name as well
        g.on('upgrade', u => new Set([u.who, ...u.fx.map(f => f[0].slice(5))]).forEach(id => X.TOAD[id] && seen(id, S.life.metas).push(S.run.secs)));
        g.on('milestone', q => X.TOAD[q.id] && seen('2 ' + q.id, S.life.metas).push(S.run.secs));
      }
      if (l !== life || !wait) {
        life = l;
        quiet = dead = t;
        wait = out.waits[l] = { buy: 0, at: 0, dead: 0, when: 0 };
      }
      if (l < 4) {
        if (t - quiet > wait.buy) (wait.buy = t - quiet), (wait.at = S.run.secs);
        if (t - was >= 1) {
          was = t;
          const can = IDS.concat('axolotl').some(id => g.toadShown(id) && g.toadCost(id) <= S.flies) || g.stretchCost() <= S.flies || g.upgradesOpen().some(u => g.upCost(u) <= S.flies);
          if (can) dead = t;
          if (t - dead > wait.dead) (wait.dead = t - dead), (wait.when = S.run.secs);
        }
      }
      if (t >= next) {
        next = t + 15;
        g.recalc();
        const D = g.derived,
          p = Math.log10(Math.max(1, D.income));
        let i = -1;
        while (i < FROM.length - 1 && p >= FROM[i + 1]) i++;
        if (i >= 0) {
          const b = (out.bands[i] = out.bands[i] || { n: 0, share: {}, two: {}, young: 0 });
          b.n++;
          b.young += (D.toad.common.each * (S.young || 0)) / D.perSecAll;
          for (const id of IDS) {
            b.share[id] = (b.share[id] || 0) + D.toad[id].total / D.perSecAll;
            if (!S.toads[id]) continue;
            const k = g.toTwice(id);
            (b.two[id] = b.two[id] || []).push([g.wouldAdd(id, k) * 100, g.toadCost(id, k) / D.income]);
          }
          // a night away, once every fourth power of ten
          if (i >= 1 && i <= 7 && S.run.secs > 200 && night !== i + 1) {
            night = i + 1;
            const dice = Math.random,
              h = TE.createGame(JSON.parse(JSON.stringify(S)), 0),
              part = q => (q.recalc(), q.derived.toad.common.total / q.derived.perSecAll),
              before = part(h);
            h.away(8 * 3600);
            out.nights.push([i, before, part(h)]);
            Math.random = dice;
          }
        }
        out.last = S.run.secs;
      }
      return S.flags.ready;
    }
  });
  out.t = r.t;
  out.lives = r.runs.map(q => q.secs).concat(out.last || 0);
  parentPort.postMessage(out);
} else {
  const dir = process.argv[2] || '.',
    many = +process.argv[3] || 6,
    other = JSON.parse(process.argv[4] || '{}'),
    out = [];
  let seed = 0;
  const go = async () => {
    while (seed < many) {
      const n = ++seed;
      out.push(await new Promise((yes, no) => new Worker(__filename, { workerData: { dir, seed: n, other } }).on('message', yes).on('error', no)));
    }
  };
  const mid = a => {
      const s = a.slice().sort((x, y) => x - y);
      return s.length ? s[s.length >> 1] : NaN;
    },
    n = v => (v !== v ? '-' : v >= 1e4 ? v.toExponential(0).replace('+', '') : v >= 10 ? '' + Math.round(v) : v.toFixed(1));
  Promise.all([go(), go()]).then(() => {
    const ms = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
    console.log(`the Moon after ${out.map(q => (q.t / 3600).toFixed(2)).sort().join(' ')} hours; lives 1 to 6: ${[0, 1, 2, 3, 4, 5].map(i => (mid(out.map(q => q.lives[i])) / 60).toFixed(1)).join(', ')} minutes`);
    for (let i = 0; i < 4; i++) {
      const w = out.map(q => q.waits[i]).filter(Boolean),
        a = w.reduce((m, q) => (q.buy > m.buy ? q : m)),
        b = w.reduce((m, q) => (q.dead > m.dead ? q : m));
      console.log(`waits, life ${i + 1}: nothing bought for ${mid(w.map(q => q.buy)).toFixed(0)} s, at most ${a.buy.toFixed(0)} (until ${ms(a.at)}); nothing at all for ${mid(w.map(q => q.dead)).toFixed(0)} s, at most ${b.dead.toFixed(0)} (until ${ms(b.when)})`);
    }
    const ids = Object.keys(out[0].bands[0].share),
      bands = FROM.map((_, i) => i).filter(i => out.some(q => q.bands[i])),
      sum = (i, f) => out.reduce((s, q) => s + (q.bands[i] ? f(q.bands[i]) : 0), 0),
      row = (name, f) => console.log(name.padEnd(10) + bands.map(i => String(f(i)).padStart(12)).join(''));
    row('pond, %', i => `1e${FROM[i]}${FROM[i + 1] ? '-' + FROM[i + 1] : '+'}`);
    row('minutes', i => (sum(i, b => b.n) / 4 / out.length).toFixed(0));
    for (const id of ids) if (id !== 'surinam') row(id, i => ((100 * sum(i, b => b.share[id])) / sum(i, b => b.n)).toFixed(1));
    row('young', i => ((100 * sum(i, b => b.young)) / sum(i, b => b.n)).toFixed(1));
    console.log('to x2: the pond gets so much more, for so many seconds of flies');
    for (const id of ids)
      if (id !== 'surinam')
        row(id, i => {
          const a = out.flatMap(q => (q.bands[i] && q.bands[i].two[id]) || []);
          return a.length < sum(i, b => b.n) / 3 ? '-' : `+${n(mid(a.map(q => q[0])))}%/${n(mid(a.map(q => q[1])))}`;
        });
    console.log('new: the longest time without an improvement, lives 7 to 13');
    const gaps = (id, more) => {
      const a = [];
      for (const q of out)
        for (let l = 6; l < 13; l++) {
          const len = q.lives[l],
            up = q.ups[l] && q.ups[l][id],
            ts = up && up.concat((more && q.ups[l]['2 ' + id]) || []).sort((x, y) => x - y);
          if (!len || len < 300 || l >= q.lives.length || !up || up[0] > len / 2) continue;
          a.push(Math.max(...ts.concat(len).slice(1).map((v, i) => v - ts[i])) / len);
        }
      return a.length ? `${mid(a).toFixed(2)} (${((10 * a.filter(v => v > 1 / 3).length) / a.length).toFixed(1)})` : '';
    };
    for (const id of ids) if (gaps(id)) console.log(id.padEnd(10), gaps(id).padEnd(14), 'or a doubling', gaps(id, true));
    console.log('a night: common toads before and after, %   ' + [1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = out.flatMap(q => q.nights.filter(v => v[0] === i));
      return a.length ? `1e${FROM[i]}: ${(100 * mid(a.map(v => v[1]))).toFixed(0)} > ${(100 * mid(a.map(v => v[2]))).toFixed(0)}` : '';
    }).filter(Boolean).join('   '));
  });
}
