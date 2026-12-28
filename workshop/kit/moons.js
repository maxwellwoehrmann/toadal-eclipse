/* The road after the first Moon: how long until every next one, and until there are a hundred golden toads.
   node workshop/kit/moons.js [folder] [seeds: 1,2,3] [style: active, mixed, idle] [hours: 16] [stay: see tools/bot.js] [how many golden toads: 100]
   It has to stay between five and seven hours from the first Moon to the hundredth golden toad, for somebody who is there and plays (tools/bot.js).
   A row is one game: the first Moon in hours and the life it was in, then minutes from each Moon to the next, then the whole of it, and how many genes there
   were at each Moon; and for how many minutes she could be reached and was still too heavy. */
'use strict';
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'),
  path = require('path');
const hours = s => (s / 3600).toFixed(2);
if (isMainThread) {
  const [, , dir = '.', seeds = '1,2,3', style = 'active', most = '16', stay, toads = '100'] = process.argv,
    jobs = seeds.split(',').map(Number),
    all = [];
  const next = async () => {
    while (jobs.length) {
      const seed = jobs.shift();
      all.push(
        await new Promise((yes, no) => {
          const w = new Worker(__filename, { workerData: { dir: path.resolve(dir), seed, style, most: +most, stay: +stay || 0, toads: +toads } });
          w.on('message', yes);
          w.on('error', no);
        })
      );
      const r = all[all.length - 1];
      console.log(`${seed}  first ${hours(r.at[0])} h, life ${r.life[0]}  then ${r.at.slice(1).map((t, i) => Math.round((t - r.at[i]) / 60)).join(' ')} min  ` +
        `${r.full ? `there after ${hours(r.full - r.at[0])} h, life ${r.life[r.life.length - 1]}` : `not there by ${hours(r.t)} h (${r.golden})`}  genes ${r.genes.join(' ')} of ${r.of}  too heavy for ${r.late.join(' ')}`);
    }
  };
  Promise.all([next(), next(), next()]).then(() => {
    const L = all.map(r => (r.full ? (r.full - r.at[0]) / 3600 : Infinity)).sort((a, b) => a - b),
      mid = L[Math.floor(L.length / 2)];
    console.log(`the middle one: ${mid.toFixed(2)} h  ${style !== 'active' || toads !== '100' || (mid >= 5 && mid <= 7) ? 'ok' : 'NOT between five and seven hours'}`);
  });
} else {
  const { dir, seed, style, most, stay, toads } = workerData,
    bot = require(path.join(dir, 'tools', 'bot.js')),
    X = globalThis.TE.data,
    out = { at: [], life: [], genes: [], late: [], of: X.GENES.reduce((n, q) => n + (q.max || 1), 0), full: 0 };
  let far = 0,
    heavy = 0;
  const r = bot.play({
    ...{ style, hours: most, seed, stay, court: seed % 2 ? 'best' : 'random' },
    until: g => {
      const S = g.state;
      if (S.flags.moonless) return false;
      if (!far && g.derived.reach >= g.moonM()) far = S.life.secs; // a new life starts from the bottom again, but once is enough to know
      if (!heavy && S.run.made >= g.moonW()) heavy = S.life.secs;
      if (!g.isReady()) return false;
      g.eatMoon();
      out.late.push(Math.round((heavy - far) / 60)); // how many minutes she was still too heavy after she could be reached
      far = heavy = 0;
      out.at.push(S.life.secs);
      out.life.push(S.life.metas + 1);
      out.genes.push(Object.values(S.genes).reduce((a, b) => a + b, 0));
      if (S.golden + (S.gild ? S.gild.m : 0) > toads - 1) return (out.full = S.life.secs);
      g.putBack(['honey', 'super', 'blue', 'harvest', 'paper'][(seed + S.life.eclipses) % 5]);
      return false;
    }
  });
  parentPort.postMessage({ ...out, t: r.g.state.life.secs, golden: r.g.state.golden });
}
