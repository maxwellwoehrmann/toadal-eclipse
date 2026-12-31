/* Safari may stop the program that paints for it, and then every picture is empty while the page goes on (js/lost.js). Here that is done on purpose, and it is
   looked at whether everything comes back:  node workshop/kit/lost.js <edition folder> [scene ..]        all of them if none is named: see SCENES
     SHOTS=<folder>   keeps the pictures: before, after, and a third one with what is not the same if there is anything
     TIMES=2          loses everything so often before it looks again
   For each scene: the clock is stopped, a picture is taken, everything is lost, and once it has been noticed there is a second one. It says how much of it in a
   thousand is not the same, and next to it how much was not the same anyway, without a loss. Then which canvas of the page has stayed empty, and who has laid
   down a picture after that which was made before it, with the lines it came from. Both of these have to be nobody. Whoever lays down a new one with nothing on
   it is told as well, but somebody who has just taken off his hats is allowed to do that.
     node workshop/kit/lost.js <edition folder> odd [which ..]     loses them at bad moments (five times, while a sheet is being unpacked, in the finale), and in
                                                                   a browser that always says its pictures are empty: see FILMS at the end, and there
                                                                   are pages, browser and acts as well (the last one takes five minutes)
     NONE=1           nothing is lost in the films, to have pictures to hold next to the others */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const [, , dir, ...names] = process.argv, SHOTS = process.env.SHOTS, TIMES = +process.env.TIMES || 1;

/* ---------- in the page, before the game ---------- */
const SPY = () => {
  const cvs = [], bits = [], pats = [], dead = new WeakSet(), used = new WeakSet(), C = CanvasRenderingContext2D.prototype, H = HTMLCanvasElement.prototype, get = H.getContext;
  const L = (window.LOST = { held: false, now: 0, count: 0, after: false, seen: {}, bare: {}, empty: false, slow: 0, errors: [] });
  const from = () => new Error().stack.split('\n').filter(l => /js\//.test(l)).slice(0, 4).map(l => (l.match(/([\w-]+\.js:\d+)/) || [])[1]).join(' < ');
  const always = {},
    blank = new WeakMap(),
    made = new WeakMap(),
    note = what => L.after && (L.seen[what + ' ' + from()] = 1);
  addEventListener('error', e => /ResizeObserver loop/.test(e.message) || L.errors.push(e.message)); // that one is always there, and nothing is wrong
  const err = console.error;
  console.error = (...a) => (L.errors.push(String((a[0] && a[0].stack) || a[0]).slice(0, 300)), err(...a));
  // whoever is made
  const make = document.createElement;
  document.createElement = function (...a) {
    const e = make.apply(this, a);
    if (e instanceof HTMLCanvasElement) cvs.push(new WeakRef(e));
    return e;
  };
  const cib = window.createImageBitmap;
  window.createImageBitmap = (...a) =>
    new Promise(go => setTimeout(go, L.slow)).then(() => cib.apply(window, a)).then(b => {
      bits.push(new WeakRef(b));
      L.unpacked = (L.unpacked || 0) + 1;
      return b;
    });
  // In Safari an opaque canvas is only one that nobody can see through, and an empty one can be seen through all the same
  H.getContext = function (t, o) {
    return get.call(this, t, o && { ...o, alpha: true });
  };
  // whoever is painted on is there again
  const alive = cv => (dead.delete(cv), used.add(cv));
  for (const k of ['width', 'height']) {
    const d = Object.getOwnPropertyDescriptor(H, k);
    Object.defineProperty(H, k, { ...d, set(v) { d.set.call(this, v); dead.delete(this); used.delete(this); blank.delete(this); L.count && made.set(this, from()); } });
  }
  for (const k of ['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText', 'putImageData', 'clearRect']) {
    const f = C[k];
    C[k] = function (...a) {
      if (k === 'clearRect') dead.delete(this.canvas);
      else alive(this.canvas);
      return f.apply(this, a);
    };
  }
  const none = get.call(make.call(document, 'canvas'), '2d').canvas, draw = C.drawImage, pat = C.createPattern;
  C.drawImage = function (pic, ...a) {
    if (dead.has(pic) && (used.has(pic) || pic instanceof ImageBitmap)) {
      note('laid down');
      if (pic instanceof ImageBitmap) return;
    } else if (pic instanceof HTMLCanvasElement && !used.has(pic) && pic.width > 1) {
      // A new one, but nobody has painted it, and that not only once. Some do that all the time
      const who = from(),
        n = (blank.get(pic) || 0) + 1;
      blank.set(pic, n);
      if (!L.count) always[who] = 1;
      else if (n > 2 && !always[who]) L.after && (L.bare[`made by ${made.get(pic)}, laid down by ${who}`] = 1);
    } else alive(this.canvas);
    return draw.call(this, pic, ...a);
  };
  C.createPattern = function (pic, ...a) {
    const p = pat.call(this, pic, ...a);
    if (dead.has(pic) && used.has(pic)) note('a pattern of one');
    if (p) pats.push(new WeakRef(p));
    return p;
  };
  for (const k of ['fillStyle', 'strokeStyle']) {
    const d = Object.getOwnPropertyDescriptor(C, k);
    Object.defineProperty(C, k, { ...d, set(v) { dead.has(v) && note('a pattern'); d.set.call(this, dead.has(v) ? 'rgba(0,0,0,0)' : v); } });
  }
  const read = C.getImageData;
  C.getImageData = function (...a) {
    const q = read.apply(this, a);
    if (L.empty && this.canvas.width === 4) q.data.fill(0); // a browser that never tells
    return q;
  };
  // and all of them are lost
  L.go = () => {
    L.after = false;
    L.seen = {};
    for (const cv of new Set([...document.querySelectorAll('canvas'), ...cvs.map(r => r.deref()).filter(Boolean)])) {
      const c = get.call(cv, '2d');
      c.save();
      c.resetTransform();
      c.globalCompositeOperation = 'copy';
      c.globalAlpha = 1;
      draw.call(c, none, 0, 0);
      c.restore();
      if (cv.width > 1) dead.add(cv);
    }
    for (const r of [...bits, ...pats]) r.deref() && dead.add(r.deref());
    L.count++;
  };
  const where = cv => (cv.parentNode.className || cv.parentNode.id || cv.parentNode.tagName) + '>' + (cv.id || cv.className || 'canvas'),
    seen = cv => used.has(cv) && cv.clientWidth && cv.checkVisibility();
  L.left = () => [...document.querySelectorAll('canvas')].filter(cv => dead.has(cv) && seen(cv)).map(where);
  L.none = () => [...document.querySelectorAll('canvas')].filter(cv => !cv.anew && cv !== TE.scene.cv && seen(cv)).map(where);
  // the clock stands still, and the page is painted by hand
  const raf = window.requestAnimationFrame.bind(window), date = Date.now;
  let list = [], off = 0, stood = 0;
  window.requestAnimationFrame = fn => (L.held ? list.push(fn) : raf(t => (L.held ? list.push(fn) : fn((L.now = t)))));
  Date.now = () => (L.held ? stood : date() - off);
  L.hold = on => {
    const { speed } = TE.sheetTable.data.water.sheets; // the water takes a step whenever it is later than it was, and nobody can take it back
    if (on) L.speed = speed.splice(0, 9, 0, 0, 0, 0, 0);
    else speed.splice(0, 9, ...L.speed);
    if (on) stood = Date.now();
    else off = date() - stood;
    L.held = on;
    if (!on) for (const fn of list.splice(0)) window.requestAnimationFrame(fn);
  };
  L.frames = n => {
    while (n--) for (const fn of list.splice(0)) fn(L.now);
  };
  const rest = ms => new Promise(go => setTimeout(go, ms));
  // Whatever is only painted now and then has its turn, and after that it is the same moment as before
  L.settle = async (n = 6) => {
    const V = TE.scene;
    while (n--) {
      L.frames(10);
      V.t += 1;
      L.frames(5);
      V.t -= 1;
      L.frames(5);
      await rest(250);
    }
  };
  // Until somebody has noticed, and it is done. The page goes on being painted
  L.back = async (from, ms = 15000) => {
    const end = performance.now() + ms;
    while (TE.lost.n === from && performance.now() < end) L.held && L.frames(1), await rest(30);
    // It has been empty for two seconds, and nobody minds if somebody needs one more to get his sheets up
    for (let i = 0; i < 40 && !L.slow; i++) L.held && L.frames(1), await rest(30);
    L.after = true;
    return TE.lost.n - from;
  };
  L.rest = rest;
};
const HELP = () => {
  const g = TE.game, S = g.state, V = TE.scene, U = TE.ui;
  if (S.life.caught) for (const m of g.ladder) S.marks[m.id] = 1; // the landmarks have been licked, or one of them is over everything else
  Object.assign(window, { g, S, V, U,
    hour: t => { S.time = t; Object.defineProperty(S, 'time', { get: () => t, set() {}, configurable: true }); },
    pond: id => { S.pond = id; g.recalc(); },
    // the last button on the page that says so, and somebody who taps the sky every other second
    press: re => [...document.querySelectorAll('button')].filter(b => re.test(b.textContent.trim()) && b.clientWidth).pop().click(),
    pull: () => setInterval(() => ((V.keyHeld = true), setTimeout(() => (V.keyHeld = false), 250)), 2000),
    egg: () => { S.genes.bodies = S.genes.ponds = S.genes.hat1 = 1; for (const b of TE.data.BODIES) S.met[b.id] = 1; for (const h of ['leaf', 'agaric', 'cap', 'crown']) S.hats[h] = 1; g.recalc(); TE.main.askMeta(); setTimeout(() => press(/Lay/), 300); },
    // what has been eaten: so many out of the sky
    eaten: n => { S.course = n; for (const q of TE.data.MEALS.slice(0, n)) S.meals[q.id] = 1; S.life.eclipses = n; S.golden = n; g.recalc(); },
    // twelve rares of all sorts, three of them in charge, and two on an egg
    rares: () => { TE.data.TOADS.slice(0, 12).forEach((q, i) => g.rares.join(g.rares.make(i % 5, q.id))); S.rares.slice(0, 3).forEach(r => g.rares.lead(r.u)); g.gain(S.flies * 1e6); g.rares.lay(S.rares[4].u, S.rares[9].u); g.recalc(); },
    page: k => { U.show('guide'); const b = [...document.querySelectorAll('#p-guide button')].find(b => new RegExp(k, 'i').test(b.textContent)); b && b.click(); } });
};
/* ---------- the scenes ---------- */
// save, what is done in the page, how long it takes to be there, and awake: false if one is to see the title
const SCENES = {
  first: ['', '', 3000],
  early: ['early6', 'hour(.3)', 3000],
  mid: ['mid8a', 'hour(.55)', 3500],
  late: ['late', 'hour(.85)', 4000],
  between: ['late', 'hour(.44)', 4000], // two hours at once
  rain: ['late', 'hour(.3); TE.weather && TE.weather.now ? TE.weather.now("rain") : 0', 4000],
  'tab-pond': ['late', 'U.show("pond")', 3500],
  'tab-genes': ['g-twentieth-life', 'U.show("genes")', 3500],
  'tab-rares': ['g-twentieth-life', 'rares(); U.show("rares")', 5000],
  'a-rare': ['g-twentieth-life', 'rares(); U.show("rares"); TE.rarepage.card(S.rares[6].u)', 5000],
  'tab-you': ['late', 'U.show("you")', 3500],
  'guide-toads': ['late', 'U.show("guide")', 3500],
  'guide-odd': ['late', 'page("odd|flies")', 3500],
  'guide-cards': ['late', 'page("post|card")', 3500],
  'guide-rares': ['g-twentieth-life', 'rares(); page("rare")', 5000],
  title: ['g-eighth-life', '', 4500, false], // not one that is between two hours: there the reeds keep the first of them if the second comes late, until something else is lost
  'title-new': ['', '', 4500, false],
  egg: ['late', 'egg()', 7000],
  golf: ['late', 'pond("golf"); hour(.3)', 4000],
  desert: ['late', 'pond("desert"); hour(.55)', 4000],
  forest: ['late', 'pond("forest"); hour(.3)', 4000],
  drain: ['late', 'pond("drain"); hour(.85)', 4000],
  moat: ['late', 'pond("moat"); hour(.55)', 4000],
  frozen: ['late', 'pond("frozen"); hour(.3)', 4000],
  tarn: ['late', 'pond("tarn"); hour(.05)', 4000],
  planets: ['g-twentieth-life', 'eaten(4); hour(.85)', 5000],
  space: ['g-twentieth-life', 'eaten(10); S.flags.adrift = 1; TE.void.resume()', 6000],
  inside: ['g-twentieth-life', 'S.galaxy = 2; TE.scene.moon.gone = false; hour(.55); g.recalc()', 5000],
  giants: ['g-the-giants', 'hour(.3)', 9000],
  box: ['g-twentieth-life', 'S.box.have = 1; g.recalc(); TE.box.open()', 5000]
};
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
// So many dots in a thousand may be others. A reed that is laid a dot lower is 0.32, and the fly on the ladder, if it is missing, 0.4. The giants do
// something else by then.
const LIMIT = { all: 0.35, giants: 3 };
module.exports = { SPY, HELP, SCENES };
if (require.main !== module) return;
if (!dir) return console.log('node workshop/kit/lost.js <edition folder> [scene ..]\n' + Object.keys(SCENES).join(' '));

const { chromium } = require('playwright');
(async () => {
  const srv = http.createServer((q, r) => fs.readFile(path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, b) => (r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url)] || 'text/html' }), r.end(e ? '' : b))));
  await new Promise(go => srv.listen(0, go));
  const b = await chromium.launch();
  let bad = 0;
  const open = async ([save, js, ms, awake = true], first) => {
    const x = await b.newContext({ viewport: { width: 1194, height: 663 }, screen: { width: 1194, height: 834 }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true }), p = await x.newPage();
    p.on('pageerror', e => console.log('  ERROR', e.message.slice(0, 200)));
    await p.route(/fonts\.g/, r => r.abort());
    await p.addInitScript(SPY);
    if (first) await p.addInitScript(first);
    if (awake) await p.addInitScript(() => (window.awake = true));
    if (save) await p.addInitScript(s => localStorage.getItem('toadal-eclipse') || localStorage.setItem('toadal-eclipse', s), fs.readFileSync(path.join(__dirname, 'saves', save + '.save'), 'utf8').trim());
    await p.goto(`http://localhost:${srv.address().port}/`);
    await p.waitForFunction(() => window.TE && TE.game && TE.scene.cv, null, { timeout: 30000 });
    await p.evaluate(HELP);
    await p.evaluate(() => (document.querySelectorAll('dialog[open]').forEach(d => d.close()), document.querySelectorAll('.back,.post,.wallfly').forEach(n => n.remove())));
    if (js) await p.evaluate(js);
    await p.waitForTimeout(ms);
    return p;
  };
  // so many dots in a thousand are not the same, where, and a picture of them
  const other = async (p, A, B) => {
    const q = await p.context().newPage(), r = await q.evaluate(async ([a, b]) => {
      const [x, y] = await Promise.all([a, b].map(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), k = c.getContext('2d'); k.drawImage(i, 0, 0); return k.getImageData(0, 0, i.width, i.height); }));
      // eight by eight dots at a time: a line of the water that has moved by one of them is no loss
      let n = 0, l = 1e9, t = 1e9, r = 0, u = 0; const { width: w, height: h, data: d } = x, e = y.data, Z = 8;
      for (let Y = 0; Y < h; Y += Z) for (let X = 0; X < w; X += Z) {
        const all = []; for (let j = Y; j < Math.min(h, Y + Z); j++) for (let i = X; i < Math.min(w, X + Z); i++) all.push((j * w + i) * 4);
        const off = [0, 1, 2].some(k => Math.abs(all.reduce((v, i) => v + d[i + k] - e[i + k], 0) / all.length) > 12);
        if (off) n++, (l = Math.min(l, X)), (r = Math.max(r, X + Z)), (t = Math.min(t, Y)), (u = Math.max(u, Y + Z));
        for (const i of all) for (const k of [0, 1, 2]) d[i + k] = off ? (k ? d[i + k] * 0.3 : 255) : 200 + d[i + k] * 0.2;
      }
      const c = Object.assign(document.createElement('canvas'), { width: w, height: x.height }); c.getContext('2d').putImageData(x, 0, 0);
      return { much: (n / Math.ceil(w / Z) / Math.ceil(h / Z)) * 1000, at: n ? [l, t, r, u] : null, pic: c.toDataURL().split(',')[1] };
    }, [A.toString('base64'), B.toString('base64')]);
    await q.close();
    return r;
  };
  const bare = async p => { for (const l of await p.evaluate(() => Object.keys(LOST.bare))) console.log('     nothing on it:', l); };
  const shot = p => p.screenshot({ animations: 'disabled', caret: 'hide' });
  const look = async (name, scene) => {
    const p = await open(scene);
    await p.evaluate(() => (LOST.hold(true), LOST.settle()));
    const none = await shot(p);
    // a small picture that is painted again has to look as it did, and some have been waiting for that (a sheet has come since)
    const small = () => p.evaluate(() => (document.querySelectorAll('canvas').forEach(cv => cv.anew && cv.anew()), LOST.settle(3)));
    await small();
    const A = await shot(p);
    // and twice, because what has been put on top of it may only come back once
    await small();
    const twice = await other(p, A, await shot(p));
    let n = 0;
    for (let i = 0; i < TIMES; i++) n += await p.evaluate(() => { const { n } = TE.lost; LOST.go(); return LOST.back(n); });
    await p.evaluate(() => LOST.settle(10));
    const B = await shot(p), same = await other(p, none, A), r = await other(p, A, B), left = await p.evaluate(() => LOST.left()), old = await p.evaluate(() => Object.keys(LOST.seen));
    await p.evaluate(() => (LOST.hold(false), LOST.rest(1200)));
    const errors = await p.evaluate(() => LOST.errors), fine = n >= TIMES && r.much <= Math.max(LIMIT[name] || LIMIT.all, same.much) && twice.much < 0.1 && !left.length && !old.length && !errors.length;
    if (!fine) bad++;
    console.log(`${fine ? 'ok ' : 'NO '} ${name.padEnd(13)} not the same: ${r.much.toFixed(2)} in a thousand (without a loss ${same.much.toFixed(2)})${r.at && r.much > 0.1 ? ' at ' + r.at.join() : ''}${twice.much ? `, twice ${twice.much.toFixed(2)} at ` + twice.at.join() : ''}${n < TIMES ? ' NOT NOTICED' : ''}`);
    for (const l of left) console.log('     still empty:', l);
    for (const l of old.slice(0, 12)) console.log('     from before:', l);
    for (const l of errors) console.log('     error:', l);
    await bare(p);
    if (SHOTS) for (const [k, v] of [['before', A], ['after', B], ...(fine ? [] : [['other', Buffer.from(r.pic, 'base64')]])]) fs.writeFileSync(path.join(SHOTS, `${name}-${k}.png`), v);
    await p.context().close();
  };
  if (names[0] === 'odd') await odd();
  else for (const n of names.length ? names : Object.keys(SCENES)) SCENES[n] ? await look(n, SCENES[n]).catch(e => (bad++, console.log('NO ', n, e.message.slice(0, 300)))) : console.log('there is no', n);
  await b.close();
  srv.close();
  console.log(bad ? bad + ' of them have not come back' : 'everything has come back');
  process.exit(bad ? 1 : 0);

  // Bad moments. what is going on, and after how many ms it is lost, each time from the last one
  async function odd() {
    const FILMS = {
      'five times': ['late', 'hour(.3)', 3500, [100, 1300, 1300, 1300, 1300]],
      unpacking: ['late', 'LOST.slow = 400; hour(.85)', 3500, [100, 700, 700]], // a sheet takes half a second, and before they are all there it happens again
      landmark: ['late', 'const m = TE.data.MARKS; TE.moments.reach(m.find(q => q.id === "moon") || m[m.length - 4]); TE.moments.reach(m[6]); TE.moments.reach(m[12])', 1500, [100, 1500, 2500, 2500]],
      croak: ['g-the-giants', 'S.cool = {}; TE.strip.croak()', 300, [100, 1200]],
      giants: ['g-the-giants', 'S.cool = {}; TE.strip.use("giga." + Object.keys(S.giga)[0])', 900, [100, 2500]],
      box: ['g-twentieth-life', 'S.box.have = 3; g.recalc(); TE.box.open()', 1500, [100, 1500, 2500]],
      'last evening': ['late', 'TE.main.askMeta(); setTimeout(() => press(/Lay/), 300)', 1300, [100, 1500, 2500, 3000]],
      hatching: ['late', 'S.flags.egg = 1; TE.main.hatch(S.body, "desert", 0)', 300, [100, 1000, 1500]],
      moon: ['mid8b', 'S.flags.ready = 0; S.run.stretch = 99; S.run.made = 7e27; S.life.made = 9e27; g.recalc(); g.isReady = () => true; TE.finale.play(); pull()', 3000, [100, 3000, 3000, 3000, 3000, 4000, 4000]],
      earth: ['mid8b', 'eaten(9); S.golden = 0; S.gild = { lv: 1, m: 100, told: 1 }; S.flags.came = 10; S.flags.moonless = 1; S.flags.ready = 0; S.flung = { at: S.life.secs - 9000, m: 0, w: 70 }; S.run.lift = g.stretchesTo(1e13) + 1; S.run.made = 1e200; g.recalc(); const again = setInterval(() => { TE.void.eat(); if (!document.querySelector("dialog[open]")) return; clearInterval(again); press(/^Eat it$/); pull(); }, 500)', 6000, [100, 4000, 5000, 6000, 6000, 6000, 6000]]
    };
    const tell = (ok, name, more = '') => (ok || bad++, console.log(`${ok ? 'ok ' : 'NO '} ${name.padEnd(13)} ${more}`));
    for (const [name, [save, js, ms, when]] of Object.entries(FILMS)) {
      if (names[1] && !names.slice(1).includes(name)) continue;
      const p = await open([save, js, ms]), says = {};
      let n = 0;
      for (const [i, t] of when.entries()) {
        await p.waitForTimeout(t);
        if (SHOTS) fs.writeFileSync(path.join(SHOTS, `odd-${name.replace(' ', '-')}-${i}a.png`), await shot(p));
        n += process.env.NONE ? 1 : await p.evaluate(() => { const { n } = TE.lost; LOST.go(); return LOST.back(n, 8000); });
        if (process.env.NONE) await p.waitForTimeout(700);
        if (name !== 'unpacking') await p.waitForTimeout(700);
        if (SHOTS) fs.writeFileSync(path.join(SHOTS, `odd-${name.replace(' ', '-')}-${i}b.png`), await shot(p));
        const [left, old] = await p.evaluate(() => [LOST.left(), Object.keys(LOST.seen)]);
        if (name !== 'unpacking' || i === when.length - 1) for (const l of left) says[`${i}: still empty: ${l}`] = 1;
        if (name !== 'unpacking') for (const l of old) says[`${i}: from before: ${l}`] = 1;
      }
      await p.waitForTimeout(3000);
      // and by now nobody has any of the old ones, however long his sheets have taken
      for (const l of await p.evaluate(async () => { for (const k in LOST.seen) delete LOST.seen[k]; await LOST.rest(700); return Object.keys(LOST.seen); })) says['at last from before: ' + l] = 1;
      for (const l of [...(await p.evaluate(() => LOST.left())).map(l => 'at last empty: ' + l), ...(await p.evaluate(() => LOST.errors)).map(l => 'error: ' + l)]) says[l] = 1;
      tell(n >= when.length && !Object.keys(says).length, name, `lost ${when.length} times, ${n} times painted again`);
      for (const l of Object.keys(says)) console.log('     ' + l);
      await bare(p);
      await p.context().close();
    }
    // All the pages one after another, lost on each of them, and then all of them again: also what was put away when it happened has to be there
    if (!names[1] || names.includes('pages')) {
      const p = await open(['g-twentieth-life', 'rares(); for (const q of TE.data.TOADS.slice(0, 9)) S.giga[q.id] = { n: 1000, m: 500, o: 120, k: 4, lv: 2 }; for (const m of g.ladder) if (!S.cards.includes(m.id)) S.cards.push(m.id); eaten(3); U.show("guide")', 3000]), says = {};
      const pages = await p.evaluate(() => ['pond', 'rares', 'genes', 'you', ...[...document.querySelectorAll('#chips button')].filter(b => !b.hidden).map(b => '#' + b.dataset.g)]);
      const turn = async k => {
        await p.evaluate(k => (k[0] === '#' ? (U.show('guide'), document.querySelector(`#chips [data-g="${k.slice(1)}"]`).click()) : U.show(k)), k);
        await p.waitForTimeout(500);
      };
      for (const again of [0, 1])
        for (const k of pages) {
          await turn(k);
          if (!again) await p.evaluate(() => { const { n } = TE.lost; LOST.go(); return LOST.back(n, 8000); });
          await p.waitForTimeout(400);
          const [left, old, none] = await p.evaluate(() => [LOST.left(), Object.keys(LOST.seen), LOST.none()]);
          for (const l of left) says[`${k}: still empty${again ? ' when one comes back to it' : ''}: ${l}`] = 1;
          for (const l of old) says[`${k}: from before: ${l}`] = 1;
          for (const l of none) says[`${k}: nobody knows how to paint it again: ${l}`] = 1;
          if (SHOTS) fs.writeFileSync(path.join(SHOTS, `page-${k.replace('#', '')}-${again}.png`), await shot(p));
        }
      for (const l of await p.evaluate(() => LOST.errors)) says['error: ' + l] = 1;
      tell(!Object.keys(says).length, 'pages', pages.join(' '));
      for (const l of Object.keys(says)) console.log('     ' + l);
      await bare(p);
      await p.context().close();
    }
    // Every ability of the giants, and one of each verb of the rares, lost in the middle of it. Five minutes, so it only comes if it is named: odd acts, or odd acts wood storm+frost
    if (names.includes('acts')) {
      const V6 = ['storm', 'frost', 'ember', 'moon', 'gold', 'moss'], says = {};
      const p = await open(['g-the-giants', 'rares(); S.auto.power = 0; S.lead = [S.rares[0].u]', 3000]), kinds = await p.evaluate(() => TE.data.TOADS.map(q => q.id));
      let n = 0;
      const jobs = [...kinds, ...V6.map((v, i) => v + '+' + V6[(i * 2 + 1) % 6])], only = names.filter(n => jobs.includes(n));
      for (const k of only.length ? only : jobs) {
        const on = await p.evaluate(async k => {
          const [a, b] = k.split('+'), key = b ? 'rare.' + S.rares[0].u : 'giga.' + a;
          if (b) S.rares[0].e = [a, b];
          else S.giga[a] = { n: 1000, m: 500, o: 120, k: 4, lv: 2 };
          g.recalc();
          for (let i = 0; i < 100; i++) {
            S.cool = {};
            if (!TE.acts.now && !TE.acts.full() && TE.strip.use(key)) { await LOST.rest(300); if (TE.acts.now) return true; }
            await LOST.rest(200);
          }
          return false;
        }, k);
        if (!on) { says[k + ': did not begin'] = 1; continue; }
        n++;
        await p.waitForTimeout(900);
        await p.evaluate(() => { const { n } = TE.lost; LOST.go(); return LOST.back(n, 8000); });
        await p.waitForTimeout(900);
        for (const l of await p.evaluate(() => [...LOST.left().map(l => 'still empty: ' + l), ...Object.keys(LOST.seen).map(l => 'from before: ' + l)])) says[k + ': ' + l] = 1;
        if (SHOTS) fs.writeFileSync(path.join(SHOTS, `act-${k}.png`), await shot(p));
      }
      for (const l of await p.evaluate(() => LOST.errors)) says['error: ' + l] = 1;
      tell(!Object.keys(says).length, 'acts', n + ' of them');
      for (const l of Object.keys(says)) console.log('     ' + l);
      await bare(p);
      await p.context().close();
    }
    if (names[1] && !names.includes('browser')) return;
    // nobody loses anything: nothing is done, and it costs nothing
    let p = await open(['late', '', 3000]);
    const cost = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 200; i++) TE.lost.look(); return (performance.now() - t) / 200; });
    await p.waitForTimeout(3000);
    tell((await p.evaluate(() => TE.lost.n)) === 0, 'healthy', `a look at the witness takes ${cost.toFixed(3)} ms, once a second`);
    // away: nothing happens as long as nobody can see it, and then once and not three times
    await p.evaluate(() => (Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }), LOST.go()));
    await p.waitForTimeout(3000);
    const away = await p.evaluate(() => TE.lost.n);
    await p.evaluate(() => (delete document.hidden, document.dispatchEvent(new Event('visibilitychange')), window.dispatchEvent(new Event('pageshow')), window.dispatchEvent(new Event('focus'))));
    await p.waitForTimeout(4000);
    const n = await p.evaluate(() => TE.lost.n), left = await p.evaluate(() => LOST.left());
    tell(!away && n > 0 && n < 3 && !left.length, 'away', `while away ${away} times, afterwards ${n}`);
    // from now on it always says that it is empty
    await p.evaluate(() => (LOST.empty = true));
    await p.waitForTimeout(12000);
    const some = await p.evaluate(() => TE.lost.n) - n;
    await p.waitForTimeout(5000);
    const more = (await p.evaluate(() => TE.lost.n)) - n - some, errors = await p.evaluate(() => LOST.errors);
    tell(some > 0 && some < 12 && !more && !errors.length, 'always empty', `painted again ${some} times, and then ${more}` + errors.join());
    await p.context().close();
    // and one that has said so from the beginning
    p = await open(['late', '', 0], () => (LOST.empty = true));
    await p.waitForTimeout(5000);
    tell((await p.evaluate(() => TE.lost.n)) === 0, 'never there', 'nobody has looked');
    await p.context().close();
  }
})();
