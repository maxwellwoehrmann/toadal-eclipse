// node render.js <name on window.SHEETS> <out.png> <width> <height> [json options]   one browser, one picture
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [, , name, out, W = '1680', H = '1600', opt = '{}'] = process.argv, dir = __dirname;
  const files = ['brush.js', 'lights.js', 'parts.js', 'you.js', 'common.js', 'peeper.js', 'redeye.js', 'dart.js', 'bullfrog.js', 'surinam.js', 'fly.js', 'letters.js', 'sky.js', 'pond.js', 'sheets.js', 'tools/dev.js'].filter(f => fs.existsSync(path.join(dir, f)));
  const b = await chromium.launch(); try {
    const p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | '))); p.on('console', m => console.log('log', m.text()));
    await p.setContent('<canvas></canvas>'); for (const f of files) await p.addScriptTag({ path: path.join(dir, f) });
    const t = Date.now(), u = await p.evaluate(([name, W, H, opt]) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: false }); if (!window.SHEETS || !window.SHEETS[name]) throw new Error('no sheet ' + name + ' in ' + Object.keys(window.SHEETS || {})); window.SHEETS[name](g, W, H, opt); return c.toDataURL('image/png'); }, [name, +W, +H, JSON.parse(opt)]);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); console.log(name, out, W + 'x' + H, (Date.now() - t) + ' ms');
  } finally { await b.close(); }
})().catch(e => { console.log('FAILED', e.message.slice(0, 900)); process.exit(1); });
