// my own harness: one browser, saves put in before the page loads
const { chromium } = require('playwright'), fs = require('fs');
const L = exports;
L.sv = n => fs.readFileSync(__dirname + '/saves/' + n + '.save', 'utf8').trim();
L.dec = t => JSON.parse(Buffer.from(t.slice(6), 'base64').toString('utf8'));
L.enc = s => 'TOAD1.' + Buffer.from(JSON.stringify(s), 'utf8').toString('base64');
// quiet: no guests, no weather, no night, nothing that happens by itself, unless a test wants it
L.edit = (n, fn = () => {}) => { const s = L.dec(n.startsWith('TOAD1.') ? n : L.sv(n)); s.last = Date.now(); s.guestIn = 1e9; fn(s); return L.enc(s); };
L.calmly = s => { s.nextSpecial = 1e9; s.specials = []; s.rain = { left: 0, next: 1e9 }; s.time = 0.3; s.act = { id: '', left: 0, next: 1e9 }; s.buffs = {}; };
L.unking = s => { delete s.up.stork; delete s.up.log; s.run.king = ''; s.run.queen = ''; s.run.court = null; };
L.three = (ids = ['common', 'dart', 'cane'], who = 'king', king) => s => { L.unking(s); L.calmly(s); s.run.court = { who, ids }; if (king) { s.run.king = king; if (king === 'log' || king === 'stork') s.up[king] = 1; } if (who === 'queen') { s.life.metas = Math.max(1, s.life.metas); s.laid = Math.max(s.laid, 5); } s.flags.b_court_king = 1; s.flags.b_court_queen = 1; for (const k of [...ids, king]) if (k && k !== 'log' && k !== 'stork') s.met[k] = 1; };
L.run = async (fn, opts = {}) => {
  const b = await chromium.launch(opts.launch || {}); let bad = 0; const T0 = Date.now();
  const open = async (text, { w = 390, h = 844, dpr = 1, port = process.env.PORT || 8165, wait = 700, touch, ctx, reduced, dark, mobile, clear = true } = {}) => {
    const own = ctx || await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch !== undefined ? touch : w < 640, isMobile: !!mobile, reducedMotion: reduced ? 'reduce' : 'no-preference', colorScheme: dark ? 'dark' : 'light' });
    const p = await own.newPage(); p.setDefaultTimeout(9000); p.errs = [];
    p.on('pageerror', e => { p.errs.push(e.message); console.log('   PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')); });
    p.on('console', m => { if (/error|warning/.test(m.type()) && !/AudioContext|ERR_|Failed to load|willReadFrequently/.test(m.text())) console.log('   console', m.type(), m.text().slice(0, 300)); });
    if (text) { await p.goto(`http://localhost:${port}/README.md`); await p.evaluate(([t, c]) => { if (c) localStorage.clear(); localStorage.setItem('toadal-eclipse', t); }, [text, clear]); }
    await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(wait); return p; };
  const ok = (c, m, x) => { if (!c) bad++; console.log((c ? '  ok   ' : '  FAIL ') + m + (x === undefined ? '' : ' ' + JSON.stringify(x))); };
  const guard = setTimeout(() => { console.log('OUT OF TIME'); b.close().finally(() => process.exit(3)); }, (opts.secs || 68) * 1000);
  try { await fn({ b, open, ok }); } catch (e) { console.log('STOP', (e.stack || String(e)).split('\n').slice(0, 5).join(' | ')); bad++; }
  clearTimeout(guard); console.log(bad ? bad + ' failed' : 'all fine', ((Date.now() - T0) / 1000).toFixed(1) + ' s'); await b.close(); };
L.look = p => p.evaluate(() => { const S = TE.game.state, V = TE.scene, box = document.querySelector('#court'), w = box.querySelector('.wanted'), P = document.querySelector('#p-pond'); const r = n => { if (!n) return null; const a = n.getBoundingClientRect(); return [Math.round(a.left), Math.round(a.top), Math.round(a.width), Math.round(a.height)]; }; return { king: S.run.king, queen: S.run.queen, court: S.run.court && S.run.court.who + ':' + S.run.court.ids, card: r(w), folded: !!w && w.classList.contains('folded'), aria: w && w.querySelector('h2 button') && w.querySelector('h2 button').getAttribute('aria-expanded'), lines: [...box.querySelectorAll('.reign')].map(n => n.innerText), scroll: Math.round(P.scrollTop), panel: r(P), dot: document.querySelector('#tabs [data-tab=pond]').classList.contains('new'), voice: document.querySelector('#voice').classList.contains('off') ? '' : document.querySelector('#voice').textContent, others: V.others.map(q => q.id + (q.going ? '-going' : '') + (q.trip ? '-trip' : '')).join(), reign: V.toads.filter(q => q.reigns).map(q => q.reigns + '=' + q.id).join(), says: V.says.map(q => q.text || q.t || '').join('|') }; });
L.at = (p, id) => p.evaluate(id => { const V = TE.scene, r = V.cv.getBoundingClientRect(), q = V.others.find(q => q.id === id) || V.toads.find(q => q.reigns && q.id === id); if (!q) return null; const a = V.where(q); return [r.left + a.x, r.top + a.y - q.size * 0.45]; }, id);
// the same page with a line changed, in memory only: L.patch(ctx, 'ui.js', [[from, to], ...])
L.patch = async (ctx, file, list, port = process.env.PORT || 8165) => { await ctx.route(`http://localhost:${port}/js/${file}*`, async r => { const a = await r.fetch(); let t = await a.text(); for (const [x, y] of list) { if (!t.includes(x)) throw Error('not found: ' + x); t = t.replace(x, () => y); } await r.fulfill({ response: a, body: t }); }); };
// a real finger, through the browser's own input
L.finger = async p => { const c = await p.context().newCDPSession(p), sleep = ms => p.waitForTimeout(ms), send = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  return { tap: async (x, y, ms = 60) => { await send('touchStart', [[x, y]]); await sleep(ms); await send('touchEnd', []); },
    swipe: async (x, y0, y1, ms = 160, n = 8) => { await send('touchStart', [[x, y0]]); for (let i = 1; i <= n; i++) { await send('touchMove', [[x, y0 + ((y1 - y0) * i) / n]]); await sleep(ms / n); } await send('touchEnd', []); }, send, sleep }; };
