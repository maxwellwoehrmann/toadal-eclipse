/* Is the pond still there tomorrow? The game in real browsers, closed and opened again.
     node workshop/kit/keeps.js <folder of the game, any build> [chromium|webkit] [names of tests ..]      without a browser: both, without names: all of them
   The game is in a frame of another site, as on claude.ai (localhost holds a frame of 127.0.0.1), unless a test says "plain". webkit is Safari's engine, WebKitGTK
   (what it needs: safari/wk.js). It shares the part of Safari that keeps things, and nothing of what an iPhone does with an app nobody looks at.
   It does not touch the folder: a few lines are put into index.html on its way to the browser. Exit code 1 if anything is lost. The rules without a browser: ../proto/ponds/i.js */
'use strict';
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const args = process.argv.slice(2), GAME = path.resolve(args.shift() || path.join(__dirname, '../..')), ENGINES = args.filter(a => /^(chromium|webkit)$/.test(a)), ONLY = args.filter(a => !ENGINES.includes(a));
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' }, sleep = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'toadal-eclipse', OLD = fs.readFileSync(path.join(__dirname, 'saves/mid8a.save'), 'utf8').trim(); // 11,547 flies caught

/* ---------- the page tells us what it sees, and does what we say. The same way in both browsers, as only one of them can be driven without forgetting everything ---------- */
let trick = '', topDo = '', pages = [];
const inside = () => `awake = true; WAS = (() => { try { return (localStorage.getItem('${KEY}') || '').length } catch (e) { return e.name } })();
(() => { const id = Math.random().toString(36).slice(2), trick = '${trick}', C = window.CacheStorage && CacheStorage.prototype, no = f => { for (const k of ['match', 'open', 'delete']) C[k] = f; };
if (trick === 'never') no(() => new Promise(() => {})); if (trick === 'throws') no(() => Promise.reject(new Error('no')));
if (trick === 'late') { if (!sessionStorage.once) { sessionStorage.once = 1; for (const k of ['', '-b', '-c']) localStorage.removeItem('${KEY}' + k); } const m = C.match; C.match = function (...a) { return new Promise(r => setTimeout(r, 4000)).then(() => m.apply(this, a)); }; }
if (/^broken/.test(trick)) { const m = C.match; C.match = function (u, o) { return trick === 'broken' || String(u).endsWith(trick.slice(6)) ? Promise.resolve(new Response('TOAD1.eyJ2IjoxLCJib3Ju')) : m.call(this, u, o); }; }
if (trick === 'brokenhere') for (const k of ['', '-b', '-c']) localStorage.setItem('${KEY}' + k, 'TOAD1.eyJ2IjoxLCJib3Ju');
let asleep = false; const hello = q => fetch('/hello?' + id + '&' + q).catch(() => {}); hello('new'); addEventListener('pageshow', e => { if (e.persisted) { asleep = false; hello('back'); } });
const go = async () => { if (!asleep) try { const q = await (await fetch('/next?' + id)).json(); if (q.src) { let a; try { a = await (0, eval)('(' + q.src + ')')(q.arg); } catch (e) { a = 'OOPS ' + e.message; } if (a === 'sleep') asleep = true; await fetch('/done?' + id, { method: 'POST', body: JSON.stringify(a === undefined ? null : a) }); } } catch (e) {} setTimeout(go, 120); }; go(); })();`;
const around = `<!DOCTYPE html><title>somebody else's page</title><body style="margin:0"><script>const q = new URLSearchParams(location.search), one = () => { const f = document.createElement('iframe'); f.src = q.get('f'); f.sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups'; f.style = 'border:0;width:49vw;height:100vh'; document.body.append(f); };
if (q.get('f')) one(); setInterval(async () => { const t = await (await fetch('/top')).text().catch(() => ''); if (t) (0, eval)(t); }, 200);</script>`;
const server = http.createServer((q, r) => {
  const u = new URL(q.url, 'http://' + q.headers.host), id = u.search.slice(1).split('&')[0], say = (t, type = 'text/plain') => { r.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); r.end(t); };
  if (u.pathname === '/top') { say(topDo); topDo = ''; return; }
  if (u.hostname === 'localhost' && u.pathname === '/around') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(around); } // no-store, and Chromium would not put it to sleep
  if (u.pathname === '/hello') { const p = pages.find(p => p.id === id); if (p) p.back = true; else pages.push({ id, src: '', got: null, at: Date.now() }); return say(''); }
  const p = pages.find(p => p.id === id);
  if (u.pathname === '/next') { if (!p) return say('{}'); p.seen = Date.now(); const s = p.src; p.src = ''; return say(JSON.stringify({ src: s, arg: p.arg })); }
  if (u.pathname === '/done') { let b = ''; q.on('data', d => (b += d)); q.on('end', () => { say(''); if (p && p.got) p.got(JSON.parse(b)); }); return; }
  const f = path.join(GAME, u.pathname.replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); if (!e && f.endsWith('index.html')) d = Buffer.from(String(d).replace(/<head>/i, m => m + '<script>' + inside() + '</script>')); r.end(d); });
});
const ask = (p, f, arg) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('the page says nothing')), 30000); p.arg = arg; p.got = a => { clearTimeout(t); p.got = null; typeof a === 'string' && a.startsWith('OOPS') ? no(new Error(a)) : ok(a); }; p.src = String(f); });
const until = async (f, ms = 30000) => { const t = Date.now(); for (;;) { const a = await f(); if (a) return a; if (Date.now() - t > ms) return null; await sleep(150); } };
const fresh = async n => { const p = await until(() => pages[n]); if (!p) throw new Error('no page came'); if (!(await ask(p, async () => { for (let i = 0; i < 250; i++) { if (window.TE && TE.game && TE.main) return 1; await new Promise(r => setTimeout(r, 100)); } return 0; }))) throw new Error('no game'); return p; };

/* ---------- two browsers, each with a drawer of its own that stays when it is closed ---------- */
const MB = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';
let screenAt = null;
const browsers = {
  async chromium(url, home, o = {}) {
    const { chromium } = require('playwright');
    fs.mkdirSync(home + '/Default', { recursive: true });
    if (o.block) fs.writeFileSync(home + '/Default/Preferences', JSON.stringify({ profile: { cookie_controls_mode: 1, block_third_party_cookies: true } }));
    const srv = await chromium.launchPersistentContext(home, { channel: 'chromium', headless: true, viewport: { width: 1000, height: 760 }, ignoreDefaultArgs: ['--disable-back-forward-cache'] });
    const p = srv.pages()[0] || (await srv.newPage());
    p.goto(url).catch(() => {});
    return { page: p, close: () => srv.close(), async kill() { for (const id of ours(home)) try { process.kill(id, 'SIGKILL'); } catch (e) {} await srv.close().catch(() => {}); } };
  },
  async webkit(url, home, o = {}) {
    if (!screenAt) { const n = 1300 + (process.pid % 600); screenAt = { n, x: spawn('Xvfb', [':' + n, '-screen', '0', '1100x860x24'], { stdio: 'ignore' }) }; await sleep(1000); }
    const env = { ...process.env, DISPLAY: ':' + screenAt.n, LIBGL_ALWAYS_SOFTWARE: '1', HOME: home, XDG_DATA_HOME: home + '/data', XDG_CACHE_HOME: home + '/cache', XDG_CONFIG_HOME: home + '/config' };
    for (const k of ['HTTP_PROXY', 'HTTPS_PROXY', 'http_proxy', 'https_proxy']) delete env[k];
    const b = spawn(MB, ['--enable-itp', ...(o.private ? ['--private'] : []), url], { env, stdio: 'ignore' }), gone = new Promise(r => b.on('exit', r));
    const all = how => { for (const id of ours(home)) try { process.kill(id, how); } catch (e) {} };
    return { close: async () => { b.kill('SIGTERM'); await gone; await sleep(1500); all('SIGKILL'); }, kill: async () => { all('SIGKILL'); b.kill('SIGKILL'); await gone; await sleep(300); } };
  }
};
// whoever has this drawer in his command or in his surroundings is one of ours, and nobody else is
const ours = home => fs.readdirSync('/proc').filter(d => /^\d+$/.test(d) && +d !== process.pid).filter(d => { try { return fs.readFileSync(`/proc/${d}/cmdline`, 'utf8').includes(home) || fs.readFileSync(`/proc/${d}/environ`, 'utf8').includes(home); } catch (e) { return false; } }).map(Number);

/* ---------- what somebody does ---------- */
const look = p => ask(p, async () => { const box = []; for (const n of [0, 1]) try { const r = await Promise.race([caches.match('/toadal-eclipse/pond-' + n), new Promise((a, b) => setTimeout(b, 500))]); box.push(r ? TE.loadText(await r.text()).life.caught : 0); } catch (e) { box.push('-'); } let here; try { const t = localStorage.getItem('toadal-eclipse'); here = t ? TE.loadText(t).life.caught : 0; } catch (e) { here = '-'; } return { caught: TE.game.state.life.caught, was: WAS, here, box, asks: [...document.querySelectorAll('dialog[open] h2')].map(n => n.textContent).join() }; });
const play = (p, n) => ask(p, n => { const S = TE.game.state; S.life.caught = n; S.life.made = S.run.made = 9000 + n; S.life.secs = Math.max(S.life.secs, 700); S.guestIn = 1e9; }, n);
// it does that by itself, every twelve seconds of the pond, and on a slow machine those take longer
const put = async (p, n, here) => { const q = await until(async () => { const q = await look(p); return (here ? q.here >= n : q.box.some(b => b >= n)) && q; }, 60000); if (!q) throw new Error('it does not put it away'); return q; };
const press = (p, id, text) => ask(p, async ([id, text]) => { TE.main.options(); const t = document.querySelector('#saveText'); if (text) t.value = text; document.querySelector(id).click(); await new Promise(r => setTimeout(r, 400)); const y = [...document.querySelectorAll('dialog[open] button')].find(b => /^(Forget it all|Replace it)$/.test(b.textContent)); setTimeout(() => y.click(), 50); return y.textContent; }, [id, text]);
const settings = p => ask(p, async () => { TE.main.options(); const n = document.querySelector('#saveWhere') || [...document.querySelectorAll('dialog p.soft')].pop(); await new Promise(r => setTimeout(r, 900)); const t = n.textContent; document.querySelectorAll('dialog[open]').forEach(d => d.close()); return t; });

const TESTS = {
  // closed as one should, and then with the plug pulled out
  async frame(t) { let p = await t.open(); await play(p, 500); t.ok('put away by itself', await put(p, 500)); t.note(await settings(p)); await t.close(); p = await t.open(); let q = await look(p); t.ok('closed and opened: the pond is there', q.caught >= 500, q); t.note('the browser itself still had ' + q.was + ' letters of it'); await play(p, 800); await put(p, 800); await t.kill(); p = await t.open(); q = await look(p); t.ok('killed and opened: the pond is there', q.caught >= 800, q); },
  async plain(t) { let p = await t.open({ plain: 1 }); await play(p, 500); await put(p, 500); t.note(await settings(p)); await t.close(); p = await t.open({ plain: 1 }); let q = await look(p); t.ok('closed and opened: the pond is there', q.caught >= 500, q); await play(p, 800); await put(p, 800); await t.kill(); p = await t.open({ plain: 1 }); q = await look(p); t.ok('killed and opened: the pond is there', q.caught >= 800, q); },
  async forget(t) { let p = await t.open(); await play(p, 500); await put(p, 500); await press(p, '#bWipe'); p = await t.again(); let q = await look(p); t.ok('forgotten: one toad, one fly', q.caught === 0 && !q.box.some(b => b > 40), q); await t.close(); p = await t.open(); q = await look(p); t.ok('  still forgotten after a restart', q.caught === 0, q); },
  async paste(t) { let p = await t.open(); await play(p, 50000); await put(p, 50000); await press(p, '#bLoad', OLD); p = await t.again(); let q = await look(p); t.ok('pasted: it is that pond', q.caught >= 11547 && q.caught < 50000 && !q.asks, q); await t.kill(); p = await t.open(); q = await look(p); t.ok('  and after a restart', q.caught >= 11547 && q.caught < 50000 && !q.asks, q); },
  async two(t) { let p = await t.open(); await play(p, 500); await put(p, 500); topDo = 'one()'; const b = await t.again(); let q = await look(b); t.ok('a second one opened: it has the pond', q.caught >= 500, q); await play(b, 900); await put(b, 900); q = await look(p); t.ok('  the first one has stopped, and says so', /somewhere else/.test(q.asks), q); await ask(p, () => (TE.game.state.life.caught = 7000, TE.main.save())); await sleep(13000); q = await look(b); t.ok('  and writes nothing', q.here < 7000 && !q.box.some(n => n >= 7000), q); await t.close(); p = await t.open(); q = await look(p); t.ok('  after a restart it is the second one', q.caught >= 900 && q.caught < 7000, q); },
  async broken(t) { let p = await t.open(); await play(p, 500); await put(p, 500); await sleep(13000); await t.close(); for (const how of ['brokenhere', 'broken0', 'broken1']) { trick = how; p = await t.open(); const q = await look(p); t.ok(how + ': the other one is used', q.caught >= 500, q); trick = ''; await sleep(500); await t.close(); } },
  async silent(t) { let p = await t.open({ plain: 1 }); await play(p, 500); await put(p, 500); await t.close(); for (const how of ['never', 'throws']) { trick = how; p = await t.open({ plain: 1 }); let q = await look(p); t.ok(how + ': the browser has it, and the game begins', q.caught >= 500, q); await play(p, 600); q = await put(p, 600, 1); t.ok('  and goes on being saved', q.here >= 600, q); t.note(await settings(p)); await t.close(); } trick = ''; p = await t.open({ plain: 1 }); const q = await look(p); t.ok('the larder is itself again: the later one counts', q.caught >= 600 && !q.asks, q); },
  // the browser has lost it, and the larder takes four seconds to say that it has not
  async late(t) { let p = await t.open(); await play(p, 500); await put(p, 500); await t.close(); trick = 'late'; p = await t.open(); let q = await ask(p, () => TE.game.state.life.caught); t.ok('it begins without waiting for ever', q === 0, q); p = await t.again(); q = await look(p); t.ok('  and then the old pond is fetched', q.caught >= 500 && !q.asks, q); trick = ''; },
  async blocked(t) { if (t.engine !== 'chromium') return t.note('cannot be switched off here'); const p = await t.open({ block: 1 }); const q = await look(p); t.ok('nothing may be kept: it plays all the same', q.was === 'SecurityError' && q.caught === 0, q); t.note(await settings(p)); },
  async private(t) { if (t.engine !== 'webkit') return t.note('see blocked'); const p = await t.open({ private: 1 }); await play(p, 500); const q = await put(p, 500); t.ok('a private window: it plays', q.caught >= 500, q); t.note(await settings(p)); },
  // away with this tab's page, the game again in the same tab, and then the Back button, twice
  async back(t) { let p = await t.open(); await play(p, 500); await put(p, 500); const first = p; await ask(p, () => 'sleep'); topDo = `location.href = '/around?else'`; await sleep(2500); topDo = `location.href = ${JSON.stringify(t.url({}).replace(/^http:\/\/[^/]+/, ''))}`; p = await t.again(); await play(p, 900); await put(p, 900); await ask(p, () => 'sleep'); topDo = 'history.go(-2)'; await until(() => first.back || pages[t.at + 1], 12000); if (!first.back) return t.note('this browser did not put the page to sleep, it loaded it anew: nothing to see'); p = await t.again(); await sleep(13500); const q = await look(p); t.ok('the old page fetches the newer pond instead of writing over it', q.caught >= 900 && !q.box.some(b => b && b < 900), q); },
  // out of a folder, by double click
  async folder(t) { if (t.engine !== 'chromium') return t.note('only in chromium'); const { chromium } = require('playwright'), url = 'file://' + GAME + '/index.html', home = t.home; let got = [], oops = []; for (const n of [0, 1]) { const c = await chromium.launchPersistentContext(home, { channel: 'chromium', headless: true }), p = await c.newPage(); p.on('pageerror', e => oops.push(e.stack.split('\n').slice(0, 5).join(' < '))); await p.addInitScript(() => (window.awake = true)); await p.goto(url); await p.waitForFunction(() => window.TE && TE.game && TE.main, null, { timeout: 30000 }); got.push(await p.evaluate(() => [TE.game.state.life.caught, TE.larder ? TE.larder.here : false])); await p.evaluate(() => { TE.game.state.life.caught = 500; TE.game.state.life.made = 9000; TE.main.save(); TE.main.options(); }); t.note(await p.evaluate(() => [...document.querySelectorAll('dialog p.soft')].pop().textContent)); await c.close(); } t.ok('out of a folder: as it always was, and without a larder', got[0][0] === 0 && got[1][0] >= 500 && !got[1][1], got); if (oops.length) t.note('an error that has nothing to do with it: ' + oops[0].slice(0, 160)); }
};

// stopped halfway, by timeout for instance: nobody is left behind
let drawer = '';
for (const how of ['SIGTERM', 'SIGINT']) process.on(how, () => { if (drawer) for (const id of ours(drawer)) try { process.kill(id, 'SIGKILL'); } catch (e) {} if (screenAt) screenAt.x.kill(); process.exit(1); });

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port, GAMEAT = `http://127.0.0.1:${port}/`;
  let bad = 0;
  for (const engine of ENGINES.length ? ENGINES : ['chromium', 'webkit']) {
    if (engine === 'webkit' && !fs.existsSync(MB)) { console.log('webkit: not installed, not tried'); continue; }
    for (const name of ONLY.length ? ONLY : Object.keys(TESTS)) {
      const home = fs.mkdtempSync(path.join(os.tmpdir(), 'keeps-')), began = Date.now();
      let b = null;
      drawer = home;
      const t = {
        engine, home, at: 0,
        ok: (what, yes, more) => { if (!yes) bad++; console.log(`${yes ? 'ok  ' : 'FAIL'} ${engine} ${name}: ${what}${yes ? '' : '   ' + JSON.stringify(more)}`); },
        note: s => console.log(`     ${engine} ${name}: "${s}"`),
        url: o => (o.plain ? GAMEAT : `http://localhost:${port}/around?f=${encodeURIComponent(GAMEAT)}`),
        async open(o = {}) { t.at = pages.length; b = await browsers[engine](t.url(o), home, o); return fresh(t.at); },
        again: () => fresh(++t.at), // the page after this one
        close: async () => { const q = b; b = null; if (q) await q.close(); }, kill: async () => { const q = b; b = null; if (q) await q.kill(); }
      };
      try { await TESTS[name](t); } catch (e) { t.ok(e.message.split('\n')[0], false, trick); }
      trick = ''; topDo = '';
      try { await t.kill(); } catch (e) {}
      fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
      console.log(`     ${engine} ${name}: ${Math.round((Date.now() - began) / 1000)} s`);
    }
  }
  if (screenAt) screenAt.x.kill();
  server.close();
  console.log(bad ? bad + ' of them wrong' : 'nothing is lost');
  process.exit(bad ? 1 : 0);
})();
