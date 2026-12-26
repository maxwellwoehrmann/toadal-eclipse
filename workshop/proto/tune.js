// Fits prices and rates so the first life hits a target timeline. node tune.js seconds
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const bot = require('/home/user/toadal-eclipse/tools/bot.js'), X = globalThis.TE.data;
const BASE = { cost: Object.fromEntries(X.TOADS.map(t => [t.id, t.cost])), rate: Object.fromEntries(X.TOADS.map(t => [t.id, t.rate])), up: Object.fromEntries(X.UPGRADES.map(u => [u.id, u.cost])) };
// name: [start, spread]
const P0 = { c0: 10, rc: 8, r0: .3, rr: 4.4, u1: 1.5, u2: 2, u3: 2, hero: 1.5, st: 12, sg: 1.95, meta: 2e6, ru: 1 };
const FIRST7 = ['common', 'peeper', 'redeye', 'bullfrog', 'dart', 'surinam', 'wood'];
function patch(q) {
  FIRST7.forEach((id, i) => { const t = X.TOAD[id]; t.cost = q.c0 * Math.pow(q.rc, i); if (id !== 'surinam') t.rate = q.r0 * Math.pow(q.rr, i); });
  for (const u of X.UPGRADES) { const t = X.TOAD[u.who]; if (t && FIRST7.includes(u.who)) { const base = BASE.up[u.id] / BASE.cost[u.who]; u.cost = t.cost * base * (u.tier === 1 ? q.u1 : u.tier === 2 ? q.u2 : q.u3); } else if (u.who === 'you' || u.who === 'croak' || u.who === 'pond' || u.who === 'cow') u.cost = u.id === 'reflex1' ? 10 : BASE.up[u.id] * q.hero; }
  X.STRETCH.cost = q.st; X.STRETCH.grow = q.sg; X.META_AT = q.meta;
}
const TARGET = { 'up reflex1': 8, 'toad common': 16, 'toad peeper': 65, 'mark daisy': 100, 'toad redeye': 150, 'mark gnome': 235, 'toad bullfrog': 285, 'toad dart': 440, 'mark cattail': 480, 'toad surinam': 640, 'mark giraffe': 760, 'toad wood': 860, meta: 1020 };
function score(q, detail) {
  patch(q); let err = 0; const rows = {};
  for (const seed of [3, 11]) { const r = bot.play({ style: 'active', hours: .5, seed, over: { lps: 1.6, sweepLps: 3.2 }, until: g => g.state.life.metas > 0 }); const seen = {}; for (const e of r.log) { const k = e.w === 'meta' ? 'meta' : e.w + ' ' + e.x; if (!(k in seen)) seen[k] = e.t; }
    for (const k in TARGET) { const t = seen[k] || 2400, e = Math.log(t / TARGET[k]); err += e * e * (k === 'meta' ? 4 : k.startsWith('up') ? .3 : 1); (rows[k] = rows[k] || []).push(Math.round(t)); } }
  return detail ? { err, rows } : err;
}
if (!isMainThread) { parentPort.on('message', q => parentPort.postMessage({ q, s: score(q) })); }
else (async () => {
  const secs = +process.argv[2] || 50, start = process.argv[3] ? JSON.parse(require('fs').readFileSync(process.argv[3])) : P0; let best = start, bs = score(start), sig = .22, tries = 0, wins = 0; const t0 = Date.now(), W = Array.from({ length: 4 }, () => new Worker(__filename));
  const mutate = () => { const q = { ...best }; for (const k in q) if (Math.random() < .6) q[k] *= Math.exp((Math.random() + Math.random() + Math.random() - 1.5) * sig * (k === 'sg' ? .15 : k === 'meta' ? 2 : 1)); return q; };
  console.log('start', bs.toFixed(2));
  await Promise.all(W.map(w => new Promise(done => { w.on('message', m => { tries++; if (m.s < bs) { bs = m.s; best = m.q; wins++; sig = Math.min(.4, sig * 1.15); } else sig = Math.max(.02, sig * .985); if (Date.now() - t0 > secs * 1000) { w.terminate(); done(); } else w.postMessage(mutate()); }); w.postMessage(mutate()); })));
  const d = score(best, true); console.log('best', bs.toFixed(3), 'after', tries, 'tries', wins, 'wins'); console.log(JSON.stringify(best)); for (const k in d.rows) console.log(k.padEnd(16), String(TARGET[k]).padStart(5), '->', d.rows[k].join(' ')); require('fs').writeFileSync('/tmp/claude-0/s/994539699558/scratchpad/proto/best.json', JSON.stringify(best));
})();
