// What a tap is worth against the pond, minute by minute in the first life. node firstlife.js <folder> [share] [seeds]
const path = require('path'), dir = path.resolve(process.argv[2]), share = +(process.argv[3] || 0), seeds = +(process.argv[4] || 5);
const bot = require(dir + '/tools/bot.js'), X = globalThis.TE.data; const out = [], ends = [];
for (let s = 1; s <= seeds; s++) { const rows = {}; const r = bot.play({ style: 'active', hours: 1, seed: s, until: g => { const S = g.state, D = g.derived; if (share && !g._p) { g._p = 1; } const m = Math.floor(S.run.secs / 30); if (!rows[m] && !S.life.metas) rows[m] = [D.click, D.perSecAll, S.run.caught || S.life.caught]; return S.life.metas > 0; } }); ends.push((r.t / 60).toFixed(1)); out.push(rows); }
const mid = a => a.sort((x, y) => x - y)[a.length >> 1];
for (let m = 0; m < 26; m++) { const v = out.map(o => o[m]).filter(Boolean); if (!v.length) continue; console.log(`${(m / 2).toFixed(1)} min: a tap ${mid(v.map(q => q[0])).toExponential(2)}, the pond a second ${mid(v.map(q => q[1])).toExponential(2)}, a tap is ${(mid(v.map(q => q[0] / (q[1] || 1))) * 1000).toFixed(1)} ms of the pond, caught ${mid(v.map(q => q[2]))}`); }
console.log('first life ends after', ends.join(' '));
