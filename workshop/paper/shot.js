/* Pictures of the running game, or of an edition (edition.js), without a server of your own.
     node workshop/paper/shot.js <folder> <out-> 1280x800[@2] [wait ms] name[:js] name[:js] ..
   name is one of the ponds in workshop/kit/saves (early6 mid8a first mid8b late later ..) or new. After ":" comes anything to be done in the page
   before the picture: 'late:hour(.77);tab("genes")'. There are hour(0..1: .05 dawn, .3 noon, .55 dusk, .85 night), tab(id), all() one of every kind
   and every hat, pond(id), body(id), tap(x, y) in shares of the pond, S the save, g the game, V the scene, U the page.
   Several names: they are photographed at the same time, three at once. Errors of the page are printed. */
require('../kit/awake');
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , dir, out, size, ...rest] = process.argv, [w, h, d = 1] = size.split(/[x@]/).map(Number), wait = /^\d+$/.test(rest[0]) ? +rest.shift() : 2500, saves = path.join(__dirname, '..', 'kit', 'saves');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const HELP = `(() => { const g = TE.game, S = g.state, V = TE.scene, U = TE.ui; Object.assign(window, { g, S, V, U,
  hour: t => { S.time = t; Object.defineProperty(S, 'time', { get: () => t, set() {}, configurable: true }); }, tab: k => U.show(k),
  all: () => { for (const q of TE.data.TOADS) S.toads[q.id] = Math.max(S.toads[q.id] || 0, 3); g.recalc(); V.syncToads(true); },
  body: id => { S.body = id; g.recalc(); V.hero.id = id; TE.sheets && TE.sheets.want('x'); }, pond: id => { S.pond = id; g.recalc(); },
  tap: (x, y) => { const r = V.cv.getBoundingClientRect(), e = k => V.cv.dispatchEvent(new PointerEvent(k, { clientX: r.left + r.width * x, clientY: r.top + r.height * y, bubbles: true, pointerId: 1, isPrimary: true })); e('pointerdown'); e('pointerup'); } }); })()`;
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(e ? '' : b); }); });
srv.listen(0, async () => { const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), jobs = rest.map((q, i) => [i, ...q.split(/:(.*)/s)]), one = async () => { for (let q; (q = jobs.shift()); ) { const [i, name, js] = q, x = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: w < 500, isMobile: w < 500 }), p = await x.newPage(); p.on('pageerror', e => console.log(name, 'ERROR', e.message, (e.stack || '').split('\n')[1])); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && console.log(name, m.text().slice(0, 200)));
    p.on('response', r => r.status() === 404 && console.log(name, 'not there:', r.url().replace(url, '')));
    if (name !== 'new') { const s = fs.readFileSync(path.join(saves, name + '.save'), 'utf8').trim(); await p.addInitScript(s => { try { if (!localStorage.getItem('toadal-eclipse')) localStorage.setItem('toadal-eclipse', s); } catch (e) {} }, s); }
    await p.goto(url); await p.waitForFunction(() => window.TE && TE.game && TE.scene.cv, null, { timeout: 15000 }); await p.evaluate(HELP); await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close())); if (js) await p.evaluate(js); await p.waitForTimeout(wait); const f = `${out}${i}-${name}.png`; await p.screenshot({ path: f }); console.log(f); await x.close(); } };
  await Promise.all([one(), one(), one()]).catch(e => console.log('FAIL', e.message.slice(0, 400))); await b.close(); srv.close(); });
