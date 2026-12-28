/* Press on everything in three ponds, and drag now and then: is there an error?   node workshop/paper/press.js <folder> [save ...] */
require('../kit/awake');
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(); await Promise.all((process.argv.length > 3 ? process.argv.slice(3) : ['late', 'early6', 'mid8b']).map(async save => { const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(), err = {}; p.on('pageerror', e => { err[e.message + ' ' + (e.stack.split('\n')[1] || '').trim().split('/').pop()] = 1; });
  await p.addInitScript(s => { if (!localStorage.getItem('toadal-eclipse')) localStorage.setItem('toadal-eclipse', s); }, fs.readFileSync(__dirname + '/../kit/saves/' + save + '.save', 'utf8').trim()); await p.goto('file://' + require('path').resolve(process.argv[2]) + '/index.html'); await p.waitForTimeout(6000); await p.mouse.click(420, 400); await p.waitForTimeout(600);
  let n = 0; for (let y = 90; y < 790; y += 70) for (let x = 40; x < 830; x += 62) { await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(25); if (n % 5 === 0) await p.mouse.move(x + 50, y - 40, { steps: 3 }); await p.mouse.up(); n++; }
  console.log(save, n, 'presses, errors:', Object.keys(err).join(' | ') || 'none'); })); await b.close(); })();
