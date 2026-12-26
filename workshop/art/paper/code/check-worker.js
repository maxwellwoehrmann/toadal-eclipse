// node check-worker.js : paints the screen on the page and in a worker, compares the pixels, and writes every drawing as a sprite with its foot point
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const dir = __dirname, first = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'), 'utf8')), skip = ['run.js', 'check-worker.js'], all = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !skip.includes(f)), code = [...first, ...all.filter(f => !first.includes(f)).sort()].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');
  const b = await chromium.launch(), guard = setTimeout(() => { console.log('too slow, stopped'); b.close().finally(() => process.exit(2)); }, 55000);
  try { const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.setContent('<!doctype html><body></body>'); await p.addScriptTag({ content: code });
    const r = await p.evaluate(async code => {
      const t0 = performance.now(), c = PICS.screen({ S: 2 }), A = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, page = performance.now() - t0;
      const src = code + ';onmessage = e => { try { const t = performance.now(), c = PICS.screen({ S: 2 }), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; postMessage({ d, ms: performance.now() - t }); } catch (x) { postMessage({ err: x.message }); } };', w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))), m = await new Promise((ok, no) => { w.onmessage = e => ok(e.data); w.onerror = e => no(new Error(e.message)); w.postMessage(0); }); w.terminate(); if (m.err) return { err: m.err };
      let n = 0, max = 0; for (let i = 0; i < A.length; i++) { const q = Math.abs(A[i] - m.d[i]); if (q > 2) n++; if (q > max) max = q; } return { page: Math.round(page), worker: Math.round(m.ms), different: n / A.length, max }; }, code);
    console.log(JSON.stringify(r));
    // the climber comes in two halves, because his reed goes between them
    const names = await p.evaluate(() => [...Object.keys(FAMILY).flatMap(n => n === 'redeye1' ? ['FAMILY.redeye1/back', 'FAMILY.redeye1/front'] : ['FAMILY.' + n]), 'YOU.sit', 'YOU.strike', ...Object.keys(FLY).map(n => 'FLY.' + n), 'MOON.moon']), foot = {}; fs.rmSync(path.join(dir, '../out/sprites'), { recursive: true, force: true }); fs.mkdirSync(path.join(dir, '../out/sprites'), { recursive: true });
    for (const f of names) { const o = await p.evaluate(f => { const [g, part] = f.split('/'), c = PICS.sprite({ f: g, S: 2, k: 1, arg: { tongue: 0, part } }); return { u: c.toDataURL('image/png').split(',')[1], w: c.width / 2, h: c.height / 2, foot: c.foot }; }, f), n = f.split('.').pop().replace('/', '-'), file = (f.startsWith('FLY') ? 'fly-' : f.startsWith('YOU') ? 'you-' : '') + n; fs.writeFileSync(path.join(dir, '../out/sprites', file + '.png'), Buffer.from(o.u, 'base64')); foot[file] = { w: o.w, h: o.h, foot: o.foot.map(v => Math.round(v * 10) / 10) }; }
    fs.writeFileSync(path.join(dir, '../out/sprites/foot.json'), JSON.stringify(foot, null, 1)); console.log(names.length, 'sprites'); } catch (e) { console.log('FAIL', e.message.slice(0, 400)); process.exitCode = 1; }
  clearTimeout(guard); await b.close();
})();
