// Is everything that one file calls on another really there? PORT=8151 DIR=../wt-all node members.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const dir = path.resolve(process.env.DIR || '../wt-all', 'js'), want = {};
  const add = (o, n, f, call) => { const k = o + '.' + n; (want[k] = want[k] || { o, n, call: false, f: new Set() }).f.add(f); want[k].call = want[k].call || call; };
  for (const f of fs.readdirSync(dir)) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    const scene = /\bV = TE\.scene\b/.test(t), audio = /\bA = TE\.audio\b/.test(t), ui = /\bU = TE\.ui\b/.test(t);
    for (const m of t.matchAll(/\bTE\.(\w+)\.(\w+)\b(\()?/g)) add('TE.' + m[1], m[2], f, !!m[3]);
    if (scene) for (const m of t.matchAll(/(?<![\w.$])V\.(\w+)\(/g)) add('TE.scene', m[1], f, true);
    if (audio) for (const m of t.matchAll(/(?<![\w.$])A\.(\w+)\(/g)) add('TE.audio', m[1], f, true);
    if (ui) for (const m of t.matchAll(/(?<![\w.$])U\.(\w+)\(/g)) add('TE.ui', m[1], f, true);
    if (f === 'scene.js') for (const m of t.matchAll(/(?<![\w.$])S\.(\w+)\(/g)) add('TE.scene', m[1], f, true);
  }
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('PAGE ERR', e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8151}/`); await p.waitForTimeout(1500);
  const bad = await p.evaluate(list => list.filter(q => { const o = q.o.split('.').slice(1).reduce((a, k) => a && a[k], TE); return !o || (q.call ? typeof o[q.n] !== 'function' : !(q.n in o)); }).map(q => `${q.o}.${q.n}${q.call ? '()' : ''}   in ${q.f}`), Object.values(want).map(q => ({ ...q, f: [...q.f].join(' ') })));
  console.log(Object.keys(want).length, 'names looked at,', bad.length, 'not there'); bad.forEach(q => console.log('  ' + q)); await b.close();
})();
