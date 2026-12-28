/* Every ability set off in turn by its button, 14 giants and 36 of the hatched ones: does each of them start, does it come to an end, any errors, and
   who still paints by hand?
     node workshop/paper/everyact.js <edition folder> [0|1] [390x844]     every second one, a minute or so each if the machine has nothing else to do,
                                                                              and three if it has. 390 wide is a telephone, with a finger
     ONLY=peeper,storm+moon node workshop/paper/everyact.js <edition folder>     only these
   The pond has a clock of its own here. It goes on by a tenth of a second at a time, waits for every sheet that is on its way, and every second time it is
   painted. So a busy machine makes this slower, and nothing else. (It used to wait 1.6 s by the clock on the wall for the one before to be over. Where a
   picture takes a third of a second that is less than half a second in the pond, and the next one was sent away: "no cast", for nothing.)
   Whether there is room for the next one is asked of the game (TE.acts.full). After each giant the clawed frog is pressed until it is let in, because
   that is what a player does, and it has to show something as well. Exit code 1 if anything did not start, was over at once, never ended or broke. */
require('../kit/awake');
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const R = path.join(__dirname, '..') + '/', dir = process.argv[2], half = process.argv.slice(3).find(a => /^[01]$/.test(a)), [W, H] = (process.argv.slice(3).find(a => /^\d+x\d+$/.test(a)) || '1280x800').split('x').map(Number), thumb = W < 500;
const INIT = eval(fs.readFileSync(R + 'paper/leftovers.js', 'utf8').match(/^const INIT = (`[\s\S]*?`);\n/m)[1]);
const HELP = fs.readFileSync(R + 'paper/shot.js', 'utf8').match(/const HELP = `([\s\S]*?)`;/)[1];
// Everything that asks what time it is asks this: the pictures, the pond, and the sound.
const CLOCK = `(() => { let t = 1000, id = 0; const q = new Map(), from = Date.now(); performance.now = () => t; Date.now = () => Math.round(from + t - 1000);
  if (window.BaseAudioContext) Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => t / 1000 });
  window.requestAnimationFrame = f => { q.set(++id, f); return id; }; window.cancelAnimationFrame = i => q.delete(i);
  let coming = 0; for (const k of ['fetch', 'createImageBitmap']) { const was = window[k]; window[k] = (...a) => { const p = was.apply(window, a), here = () => coming--; coming++; p.then(here, here); return p; }; }
  window.rest = ms => new Promise(r => setTimeout(r, ms));
  window.TICK = async (n = 1) => { while (n--) { t += 100; const l = [...q.values()]; q.clear(); for (const f of l) f(t); await rest(0); for (let i = 0; i < 200 && coming; i++) await rest(10); } }; })()`;
const FN = `Object.assign(window, {
  rare(v, m) { const r = S.rares.find(r => S.lead.includes(r.u)) || S.rares[0]; if (!S.lead.includes(r.u)) S.lead = [r.u, ...S.lead]; r.e = [v, m]; g.recalc(); return 'rare.' + r.u; },
  giant(id) { S.giga[id] = S.giga[id] || { n: 1000, m: 500, o: 120, k: 4, lv: 2 }; g.recalc(); return 'giga.' + id; },
  // what is in the way, in words
  why() { const A = TE.acts, n = A.now, on = Object.keys(V.stage).filter(k => k !== 'acts' && V.stage[k]()); return [n ? n.key + ' has been on for ' + (V.t - n.began).toFixed(1) + ' s of ' + n.time : A.full() ? 'there is no room' : 'there is room', V.hushed > V.t && 'the flies are hushed', on.length && 'going on: ' + on, document.querySelector('dialog[open]') && 'a dialog is open'].filter(Boolean).join(', '); },
  // until there is room for another one, by asking. '' if there is, and otherwise what has not come to an end in a minute of the pond
  async room() { for (let i = 0; i < 600; i++) { if (!TE.acts.now && !TE.acts.full()) return ''; await TICK(); } return why(); },
  // its button, in the middle of what can be seen of the row, or what lies on it. When the row has only just come, the shop is still making room for it
  async button(key) { let no = ''; for (let i = 0; i < 30; i++) { S.cool = {}; TE.strip.draw(); const b = [...document.querySelectorAll('#strip [data-key]')].find(b => b.dataset.key === key); no = 'it has no button';
    if (b) { b.scrollIntoView({ inline: 'center', block: 'nearest' }); const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, on = document.elementFromPoint(x, y); if (b.contains(on) && !TE.acts.full()) return [x, y]; no = 'there is something on its button: ' + (on ? on.outerHTML.slice(0, 80) : 'the edge of the window'); }
    await rest(60); await TICK(); } return no; },
  // one tenth of a second after the button: is it on?
  async started(key) { const t = window.LAST; window.LAST = null; if (!t) return TE.acts.now ? why() : 'the press came to nothing, ' + why() + (document.querySelector('#slip[data-how=word]') ? ', it said: ' + document.querySelector('#slip').textContent : ''); window.MINE = t; await TICK(); return t.done ? 'over at once, and nothing to be seen' : TE.acts.now !== t ? 'something else is on: ' + why() : TE.acts.speaking() ? '' : 'nothing says that it is on'; },
  // to the end of it. '' if it has come to one by itself
  async end() { const t = window.MINE; for (let i = 0; i < 600 && !t.done; i++) await TICK(); return !t.done ? 'it does not end' : t.over - t.began > t.time + 4 ? 'it never said that it was done' : ''; },
  // "Same again", over and over from the moment that somebody else has finished
  async same() { const key = giant('clawed'); S.cool = {}; window.LAST = null; for (let i = 0; i < 200; i++) { if (TE.strip.use(key)) break; await TICK(); } const no = await started(key); if (no) return no; await TICK(12); if (MINE.done) return 'over after a second'; g.rares.settle(MINE, 0.5); return ''; },
});
g.on('cast', t => t.auto || (window.LAST = t)); g.on('castEnd', p => (p.cast.over = V.t));
S.giga = S.giga || {}; S.auto.power = 0; S.told.ab = 1; for (const a in TE.data.VERBS) for (const b in TE.data.MODS) S.told['ab.' + a + '.' + b] = 1; for (const q of TE.data.ABILITIES) S.told['ab.' + q.id] = 1;
Object.defineProperty(V, 'slow', { get: () => false, set() {} }); /* a tenth of a second a picture is not the machine's fault */
{ const paint = V.draw; let n = 0; V.draw = () => (n++ % 2 ? 0 : paint()); }`;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain' }); r.end(e ? '' : b); }); });
const V6 = ['storm', 'frost', 'ember', 'moon', 'gold', 'moss'], K = ['common', 'peeper', 'wood', 'redeye', 'glass', 'dart', 'bullfrog', 'surinam', 'spadefoot', 'cane', 'purple', 'flying', 'goliath', 'clawed'];
const all50 = [...K, ...V6.flatMap(a => V6.map(b => a + '+' + b))], jobs = process.env.ONLY ? process.env.ONLY.split(',') : all50.filter((j, i) => half === undefined || i % 2 === +half);
if (jobs.includes('clawed')) jobs.unshift(...jobs.splice(jobs.indexOf('clawed'), 1)); // first, because then there is nothing it could copy, and it does its own
const many = jobs.length;
srv.listen(0, async () => { const b = await chromium.launch(), paints = {}, errs = {}, not = [], done = [], from = Date.now();
  const one = async pond => { const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: thumb, isMobile: thumb })).newPage(); let now = 'loading'; p.on('pageerror', e => { errs[now + ': ' + e.message.slice(0, 160) + (e.stack || '').split('\n')[1]] = 1; }); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load|AudioContext encountered/.test(m.text()) && (errs[now + ': ' + m.text().slice(0, 160)] = 1));
    // (There is no sound card in here, and now and then the browser minds. That is no mistake of the page's.)
    await p.addInitScript(CLOCK); await p.addInitScript(s => { try { if (!localStorage.getItem('toadal-eclipse')) localStorage.setItem('toadal-eclipse', s); } catch (e) {} }, fs.readFileSync(R + 'kit/saves/' + pond + '.save', 'utf8').trim()); await p.addInitScript(INIT);
    await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.TE && TE.game, null, { polling: 100 });
    for (let i = 0; i < 300 && !(await p.evaluate(() => TICK().then(() => !!TE.scene.cv && !!TE.scene.W))); i++) await p.waitForTimeout(30);
    await p.evaluate(HELP); await p.evaluate(FN); await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
    await p.evaluate(() => TICK(120)); // whoever has just come is let in, and the first sheets are here
    const press = (x, y) => (thumb ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
    for (let j; (j = jobs.shift()); ) { now = j; const no = w => { not.push(j + ': ' + w); return true; };
      const busy = await p.evaluate(() => { for (const k in __left) delete __left[k]; return room(); }); if (busy) { no('did not start, because the one before does not end: ' + busy); break; } // and nothing after it would, either
      const at = await p.evaluate(async j => { window.KEY = j.includes('+') ? rare(...j.split('+')) : giant(j); const at = await button(KEY); window.LAST = null; return at; }, j);
      if (typeof at === 'string') { no('did not start: ' + at); continue; }
      await press(...at); const bad = await p.evaluate(() => started(KEY)); if (bad) { no('did not start: ' + bad); continue; }
      done.push(j);
      // Some taps on the pond, and its own button again, for whoever wants that. Whoever says "Touch nothing" gets no taps
      if (j !== 'glass') for (let i = 0; i < 6; i++) { await p.evaluate(() => TICK(4)); await press(W * (thumb ? 0.2 + 0.1 * i : 0.2 + 0.055 * i), H * (thumb ? 0.2 : 0.275) + 20 * (i % 3)); if (i % 2) await p.evaluate(() => TE.acts.press()); }
      const slow = await p.evaluate(() => end()); if (slow) no(slow);
      if (!j.includes('+') && j !== 'clawed') { const s = await p.evaluate(() => same()); if (s) no('and "Same again" after it: ' + s); }
      const l = await p.evaluate(() => __left); for (const k in l) { const q = (paints[k] = paints[k] || { n: 0, in: new Set() }); q.n += l[k][0]; q.in.add(j); } }
    now = 'at the end'; const left = await p.evaluate(() => room()); if (left) not.push('at the end: ' + left); await p.close(); };
  await Promise.all(['g-the-giants', 'g-two-to-breed'].map(o => one(o).catch(e => not.push('the page has stopped: ' + e.message.split('\n')[0]))));
  for (const j of jobs) not.push(j + ': nobody got as far as this one');
  console.log(`${done.length} of ${many} started, at ${W}x${H}${thumb ? ' with a finger' : ''}, in ${Math.round((Date.now() - from) / 1000)} s`); if (not.length) console.log('NOT AS IT SHOULD BE:\n  ' + not.join('\n  '));
  console.log('errors:', Object.keys(errs).join('\n') || 'none'); for (const [k, q] of Object.entries(paints).sort((a, b) => b[1].n - a[1].n).slice(0, 40)) console.log(String(q.n).padStart(6), k, '[' + [...q.in].slice(0, 6).join(' ') + (q.in.size > 6 ? ' .. ' + q.in.size : '') + ']');
  await b.close(); srv.close(); process.exit(not.length || Object.keys(errs).length || done.length < many ? 1 : 0); });
