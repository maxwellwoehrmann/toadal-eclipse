// node paint/bake.js <group,group|all> [small|large]     paints the parts of the game with the artist's code and writes them to out/<set>/<name>.png with out/<set>/<group>.json
// A part is a job in SHEETS (sheets.js): it is painted twice as large as it is needed, halved, cut to its size, and its origin is kept as whole pixels.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [, , want = 'all', set = 'small'] = process.argv, dir = __dirname, out = path.join(dir, '../out', set), t0 = Date.now();
  const first = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'), 'utf8')), skip = ['run.js', 'check-worker.js', 'bake.js', 'cuts.js'], all = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !skip.includes(f));
  const files = [...first.filter(f => all.includes(f)), ...all.filter(f => !first.includes(f) && f !== 'sheets.js').sort(), 'sheets.js'];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--no-proxy-server', '--disable-component-update', '--disable-background-networking'] }), p = await b.newPage({ viewport: { width: 300, height: 200 } }), guard = setTimeout(() => { console.log('too slow, stopped'); b.close().finally(() => process.exit(2)); }, 580000);
  p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | '))); p.on('console', m => console.log(m.text()));
  try {
    await p.setContent('<!doctype html><body></body>');
    for (const f of files) await p.addScriptTag({ content: fs.readFileSync(path.join(dir, f), 'utf8') + '\n//# sourceURL=' + f });
    const names = await p.evaluate(([want, set]) => SHEETS.names(want, set), [want, set]);
    const index = {}; let n = 0, kb = 0;
    for (const [group, name] of names) {
      const r = await p.evaluate(([name, set]) => SHEETS.paint(name, set), [name, set]);
      if (!r) continue; const { png, ...rest } = r;
      if (png) { const buf = Buffer.from(png.split(',')[1], 'base64'); fs.writeFileSync(path.join(out, name + '.png'), buf); kb += buf.length / 1024; }
      (index[group] = index[group] || {})[name] = rest; n++;
    }
    for (const g in index) { const f = path.join(out, g + '.json'); fs.writeFileSync(f, JSON.stringify(index[g], null, 0)); }
    console.log(n + ' parts, ' + kb.toFixed(0) + ' KB as PNG, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  } catch (e) { console.log('FAIL', e.message.split('\n').slice(0, 10).join('\n')); process.exitCode = 1; }
  clearTimeout(guard); await b.close();
})();
