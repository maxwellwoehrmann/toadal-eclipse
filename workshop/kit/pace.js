/* How long is the road to the first Moon?   node workshop/kit/pace.js [folder] [games: 20] [other numbers]   (whole games, two at a time, about two minutes)
   Other numbers are for trying things out without touching a file, by their place in js/data.js:   '{"MOON_FLIES": 1e29, "STRETCH.grow": 2, "TOADS.0.cost": 15}'
   What is measured: tools/bot.js, active. Somebody who is there all the time and gets everything the game really gives: warts, odd flies, the fly on the wall, midges,
   fly-pasts, bets, burps, boxes. Not the parcel, which is only there at Christmas. The bot shops better than people do, so for them it is rather longer.
   The owner chose four hours on 31 December 2026 (it had been three and a half, measured with a bot that knew nothing of warts and gifts; by today's it was a good deal less).
   ok: the middle one of all the games is between 3.6 and 4.4 hours, and the middle first life between 9 and 13 minutes. One game is as good as useless, they differ by an
   hour and more; it says how far the middle one may be out (two times in three). Half of the games crown whoever is worth most, the others draw lots. */
'use strict';
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'),
  path = require('path');
if (!isMainThread) {
  const { dir, seed, other } = workerData,
    bot = require(path.resolve(dir, 'tools/bot.js'));
  for (const k in other) {
    const way = k.split('.'),
      last = way.pop(),
      at = way.reduce((o, q) => o && o[q], globalThis.TE.data);
    if (!at || at[last] === undefined) throw new Error('there is no such number: ' + k);
    at[last] = other[k];
  }
  const r = bot.play({ style: 'active', hours: 9, seed, court: seed % 2 ? 'best' : 'random', until: g => g.state.flags.ready });
  parentPort.postMessage({ seed, t: r.t, lives: r.runs.map(q => q.secs), there: !!r.g.state.flags.ready, warts: r.g.derived.warts });
} else {
  const dir = process.argv[2] || '.',
    many = +process.argv[3] || 20,
    other = JSON.parse(process.argv[4] || '{}'),
    out = [];
  let seed = 0;
  const next = async () => {
    while (seed < many) {
      const n = ++seed;
      out.push(await new Promise((yes, no) => new Worker(__filename, { workerData: { dir, seed: n, other } }).on('message', yes).on('error', no)));
    }
  };
  const mid = a => {
    const s = a.slice().sort((x, y) => x - y),
      i = s.length >> 1;
    return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2;
  };
  // How far the middle one moves if the games are drawn again: a thousand times, out of the ones there are.
  const wander = a => {
    const m = [...Array(1000)].map(() => mid(a.map(() => a[Math.floor(Math.random() * a.length)])));
    return Math.sqrt(m.reduce((s, v) => s + (v - mid(a)) ** 2, 0) / m.length);
  };
  Promise.all([next(), next()]).then(() => {
    const hours = out.map(q => q.t / 3600),
      life = i => out.map(q => q.lives[i] / 60).filter(v => v),
      h = mid(hours),
      f = mid(life(0)),
      ok = h >= 3.6 && h <= 4.4 && f >= 9 && f <= 13 && out.every(q => q.there);
    console.log(
      `${ok ? 'ok  ' : 'FAIL'} the Moon after ${h.toFixed(2)} hours (3.6 to 4.4; give or take ${wander(hours).toFixed(2)}), the first life ${f.toFixed(1)} minutes (9 to 13)\n` +
        `     lives 2 to 6: ${[1, 2, 3, 4, 5].map(i => mid(life(i)).toFixed(1)).join(', ')} minutes; the Moon in life ${mid(out.map(q => q.lives.length + 1))}, with ${mid(out.map(q => q.warts))} warts\n` +
        `     all: ${hours.sort((x, y) => x - y).map(v => v.toFixed(2)).join(' ')}`
    );
    process.exit(ok ? 0 : 1);
  });
}
