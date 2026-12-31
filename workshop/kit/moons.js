/* The road after the first Moon: how long until each of the planets, the Sun and the Earth has been eaten.
   node workshop/kit/moons.js [folder] [seeds: 1,2,3] [style: active, mixed, idle] [hours: 24] [stay: see tools/bot.js]
   It has to stay between ten and fourteen hours from the first Moon to the Earth, for somebody who is there, plays, and gets all that the game gives (tools/bot.js).
   Two games at a time, about three minutes for three of them.
   A row is one game: the first Moon in hours and the life it was in, then for each of the others minutes from the one before, how many lives that took, and
   what it was waiting for at the end: (t) for the tongue, (f) for the flies, with the minutes it had to wait after the other one was there; and when, on the
   way there, each thing was licked for the first time. */
'use strict';
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'),
  path = require('path');
const hours = s => (s / 3600).toFixed(2);
if (isMainThread) {
  const [, , dir = '.', seeds = '1,2,3', style = 'active', most = '24', stay] = process.argv,
    jobs = seeds.split(',').map(Number),
    all = [];
  const next = async () => {
    while (jobs.length) {
      const seed = jobs.shift();
      all.push(
        await new Promise((yes, no) => {
          const w = new Worker(__filename, { workerData: { dir: path.resolve(dir), seed, style, most: +most, stay: +stay || 0 } });
          w.on('message', yes);
          w.on('error', no);
        })
      );
      const r = all[all.length - 1];
      console.log(`${seed}  the Moon ${hours(r.at[0].t)} h, life ${r.at[0].life}  ` + r.at.slice(1).map((q, i) => `${q.id} ${Math.round((q.t - r.at[i].t) / 60)} (${q.life - r.at[i].life}, ${q.why}${q.wait}${q.on.length ? '; ' + q.on.join(' ') : ''})`).join('  ') +
        `  ${r.full ? `there after ${hours(r.full - r.at[0].t)} h, life ${r.at[r.at.length - 1].life}` : `NOT there by ${hours(r.t)} h`}  genes ${r.at.map(q => q.genes).join(' ')} of ${r.of}  flies 1e${r.at.map(q => q.w).join(' ')}`);
    }
  };
  Promise.all([next(), next()]).then(() => {
    const L = all.map(r => (r.full ? (r.full - r.at[0].t) / 3600 : Infinity)).sort((a, b) => a - b),
      mid = L[Math.floor(L.length / 2)];
    console.log(`the middle one: ${mid.toFixed(2)} h  ${style !== 'active' || (mid >= 10 && mid <= 14) ? 'ok' : 'NOT between ten and fourteen hours'}`);
  });
} else {
  const { dir, seed, style, most, stay } = workerData,
    bot = require(path.join(dir, 'tools', 'bot.js')),
    X = globalThis.TE.data,
    out = { at: [], of: X.GENES.reduce((n, q) => n + (q.max || 1), 0), full: 0 };
  let far = 0,
    heavy = 0,
    on = null;
  const FAR = new Set(X.FAR.concat(X.BEYOND).map(m => m.id));
  const r = bot.play({
    ...{ style, hours: most, seed, stay, court: seed % 2 ? 'best' : 'random' },
    until: g => {
      const S = g.state;
      if (!on) {
        on = [];
        g.on('mark', p => p.first && FAR.has(p.mark.id) && on.push(p.mark.id + ' ' + Math.round((S.life.secs - out.at[out.at.length - 1].t) / 60)));
      }
      if (g.gild()) return false;
      const q = g.meal();
      if (!q) return false;
      if (g.derived.reach < g.moonM()) far = 0;
      else if (!far) far = S.life.secs;
      if (S.run.made < g.moonW()) heavy = 0;
      else if (!heavy) heavy = S.life.secs;
      if (!g.isReady()) return false;
      const last = Math.max(far, heavy);
      out.at.push({ id: q.id, t: S.life.secs, life: S.life.metas + 1, why: far >= heavy ? 't' : 'f', wait: Math.round((last - Math.min(far, heavy)) / 60), genes: Object.values(S.genes).reduce((a, b) => a + b, 0), w: Math.round(Math.log10(g.moonW())), on });
      on = [];
      far = heavy = 0;
      g.eat();
      if (q.id === 'earth') return (out.full = S.life.secs);
      return false;
    }
  });
  parentPort.postMessage({ ...out, t: r.g.state.life.secs });
}
