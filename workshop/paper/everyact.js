/* Every ability set off in turn, 14 giants and 36 of the hatched ones: any errors, and who still paints by hand?
     node workshop/paper/everyact.js <edition folder> [0|1]     every second one, about a minute and a half each */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const R = path.join(__dirname, '..') + '/', dir = process.argv[2];
const INIT = eval(fs.readFileSync(R + 'paper/leftovers.js', 'utf8').match(/^const INIT = (`[\s\S]*?`);\n/m)[1]);
const HELP = fs.readFileSync(R + 'paper/shot.js', 'utf8').match(/const HELP = `([\s\S]*?)`;/)[1];
const FN = `Object.assign(window, {
      free() { S.cool = {}; const t = TE.acts.now; if (t) g.rares.settle(t.t || t, 0.5); },
      rare(v, m, kind) { const r = S.rares.find(r => S.lead.includes(r.u) && (!kind || r.k === kind)) || S.rares.find(r => S.lead.includes(r.u)) || S.rares[0]; if (!S.lead.includes(r.u)) S.lead = [r.u, ...S.lead]; if (kind) r.k = kind; r.e = [v, m]; g.recalc(); delete S.cool['rare.' + r.u]; return 'rare.' + r.u; },
      mix(v, m, kind) { free(); const k = rare(v, m, kind); const t = g.rares.cast(k); if (!t) console.error('no cast ' + v + ' ' + m); return t; },
      giant(id, n) { free(); S.giga = S.giga || {}; S.giga[id] = S.giga[id] || { n: 1000, m: 500, o: 120, k: 4, lv: n || 1 }; g.recalc(); const t = g.rares.cast('giga.' + id); if (!t) console.error('no cast ' + id); return t; },
      croak() { const t = TE.acts.now; TE.acts.press(); },
    });`;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(e ? '' : b); }); });
const V6 = ['storm', 'frost', 'ember', 'moon', 'gold', 'moss'], K = ['common', 'peeper', 'wood', 'redeye', 'glass', 'dart', 'bullfrog', 'surinam', 'spadefoot', 'cane', 'purple', 'flying', 'goliath', 'clawed'];
const jobs0 = [...K.map(k => `giant('${k}', 2)`), ...V6.flatMap(a => V6.map(b => `mix('${a}','${b}')`))];
const jobs = jobs0.filter((j, i) => i % 2 === +(process.argv[3] || 0));
srv.listen(0, async () => { const b = await chromium.launch(), all = {}, errs = {}, done = [];
  const one = async pond => { const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); let now = ''; p.on('pageerror', e => { errs[now + ': ' + e.message.slice(0, 160) + (e.stack || '').split('\n')[1]] = 1; }); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && (errs[now + ': ' + m.text().slice(0, 160)] = 1));
    await p.addInitScript(s => { try { if (!localStorage.getItem('toadal-eclipse')) localStorage.setItem('toadal-eclipse', s); } catch (e) {} }, fs.readFileSync(R + 'kit/saves/' + pond + '.save', 'utf8').trim()); await p.addInitScript(INIT);
    await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.TE && TE.game && TE.scene.cv); await p.evaluate(HELP); await p.evaluate(FN.replace('Object.assign', 'document.querySelectorAll("dialog[open]").forEach(d => d.close()); Object.assign')); await p.waitForTimeout(4000);
    for (let j; (j = jobs.shift()); ) { now = j; await p.evaluate(() => { for (const k in __left) delete __left[k]; }); await p.evaluate('free()'); await p.waitForTimeout(1600); await p.evaluate(j); for (let i = 0; i < 6; i++) { await p.waitForTimeout(400); await p.mouse.click(250 + 70 * i, 220 + 20 * (i % 3)).catch(() => {}); if (i % 2) await p.evaluate(() => TE.acts.press && TE.acts.press()).catch(() => {}); }
      const l = await p.evaluate(() => __left); for (const k in l) { const q = (all[k] = all[k] || { n: 0, in: new Set() }); q.n += l[k][0]; q.in.add(j); } done.push(j); } await p.close(); };
  await Promise.all(['g-the-giants', 'g-the-giants', 'g-two-to-breed'].map(one));
  console.log(done.length, 'acts set off; errors:', Object.keys(errs).join('\n') || 'none'); for (const [k, q] of Object.entries(all).sort((a, b) => b[1].n - a[1].n).slice(0, 40)) console.log(String(q.n).padStart(6), k, '[' + [...q.in].slice(0, 6).join(' ') + (q.in.size > 6 ? ' .. ' + q.in.size : '') + ']'); await b.close(); srv.close(); process.exit(0); });
