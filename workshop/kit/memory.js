// How much room do all the pictures take? Counts every canvas and every unpacked sheet, by the dot, four bytes each, from before the game is there.
//   node workshop/kit/memory.js <edition> [what] [screens] [saves]      an edition is what workshop/paper/edition.js makes
//     sums    after 3, 10 and 40 seconds, and the most there was in the first ten (this is what it does if nothing is said)
//     table   who has made the largest ones, and which sheets are up
//     egg     the egg page, with all eight ponds to choose from
//     ponds   the eight ponds one after the other
//     tabs    all pages
//     title   the title page, and what comes after it. All the others begin in the pond
//     hours   two hours, quicker than they are, with somebody catching all the time. SECS=300 is for how long it goes on here
//   WHO=20 prints that table after each of them, twenty lines of it. TOP=20 the one for the moment when there was most of it (egg, ponds).
//   PICS=folder puts a picture of the screen in there after each of them.
//   screens: ipad11,ipad12,lap1,lap2,phone (or ipad11p, big). saves: early6,early10,mid8a,late, or any other in workshop/kit/saves
// The sharpness is held where it is, or a slow machine would be given fewer dots and look thrifty. rushed: how many times somebody had to cut from a sheet that
// was asleep, and how large the largest was: that frame had to wait for it, about three milliseconds for each megabyte. There should be none above 7.
const fs = require('fs'),
  path = require('path'),
  http = require('http'),
  SCREENS = { ipad11: [1194, 663, 2, 834, 1194], ipad11p: [834, 1050, 2, 834, 1194], ipad12: [1366, 853, 2, 1024, 1366], lap1: [1440, 800, 1, 1440, 900], lap2: [1440, 800, 2, 1440, 900], big: [1920, 1080, 2, 1920, 1080], phone: [390, 760, 3, 390, 844] },
  MB = v => (v / 1048576).toFixed(0).padStart(4);

/* ---------- in the page, before anything else ---------- */
const SPY = () => {
  const list = new Map(),
    S = (window.SPY = { cv: 0, bm: 0, peak: 0, peakCv: 0, peakAt: 0, bits: new Set(), rushed: [0, 0], who: {} }),
    count = () => {
      const all = S.cv + S.bm;
      if (all <= S.peak) return;
      if (S.top && all > S.topAt * 1.03) (S.topAt = all), (S.top = { t: S.table(), up: [...S.bits].sort((a, b) => b.b - a.b).map(q => q.u + ' ' + Math.round(q.b / 1048576)) });
      Object.assign(S, { peak: all, peakCv: S.cv, peakAt: performance.now() });
    },
    bury = new FinalizationRegistry(k => list.has(k) && ((S.cv -= list.get(k).b), list.delete(k))),
    from = () =>
      (new Error().stack.match(/[\w-]+\.js:\d+/g) || [])
        .filter((v, i, all) => i && v !== all[i - 1])
        .slice(0, 5)
        .join(' < '),
    keep = e => {
      const k = (e._k = list.size + Math.random());
      list.set(k, { r: new WeakRef(e), b: 0, from: from() });
      bury.register(e, k);
    },
    make = document.createElement.bind(document);
  document.createElement = (tag, ...a) => {
    const e = make(tag, ...a);
    if (/^canvas$/i.test(tag)) keep(e);
    return e;
  };
  for (const side of ['width', 'height']) {
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, side);
    Object.defineProperty(HTMLCanvasElement.prototype, side, {
      configurable: true,
      get: d.get,
      set(v) {
        d.set.call(this, v);
        if (!this._k) keep(this);
        const q = list.get(this._k),
          b = this.height === 150 ? 0 : this.width * this.height * 4; // the height is said last, and nobody paints on it before that
        if (!q) return;
        S.cv += b - q.b;
        q.b = b;
        count();
      }
    });
  }
  const blob = Response.prototype.blob;
  Response.prototype.blob = function () {
    return blob.call(this).then(b => Object.assign(b, { url: this.url }));
  };
  // A pattern has the picture it was made of to itself, for as long as there is somebody who holds on to it
  const C = CanvasRenderingContext2D.prototype,
    pattern = C.createPattern;
  C.createPattern = function (cv, how) {
    const p = pattern.call(this, cv, how),
      q = list.get(cv._k),
      k = 'p' + list.size + Math.random();
    if (!q) return p;
    list.set(k, { r: new WeakRef(p), b: q.b, from: 'pattern ' + from(), size: cv.width + 'x' + cv.height });
    bury.register(p, k);
    q.b = 0; // it is the same picture until somebody paints on either of them
    return p;
  };
  const bitmap = window.createImageBitmap.bind(window);
  window.createImageBitmap = (...a) =>
    bitmap(...a).then(b => {
      const q = { b: b.width * b.height * 4, u: (a[0].url || a[0].src || '').split('/').pop().replace(/\.[0-9a-f]+\.webp$/, '') },
        close = b.close.bind(b);
      S.bits.add(q);
      S.bm += q.b;
      count();
      b.close = () => {
        if (S.bits.delete(q)) S.bm -= q.b;
        close();
      };
      return b;
    });
  const lay = C.drawImage;
  C.drawImage = function (pic, ...a) {
    if (pic instanceof HTMLImageElement) {
      const m = (pic.naturalWidth * pic.naturalHeight * 4) / 1048576;
      S.rushed[0]++;
      S.rushed[1] = Math.max(S.rushed[1], m);
      const w = from().replace(/(sheets\.js:\d+ < )+/, '');
      if (!S.who[w] || S.who[w] < m) S.who[w] = m;
    }
    return lay.call(this, pic, ...a);
  };
  S.table = () => {
    const by = {};
    for (const q of list.values()) {
      const e = q.r.deref();
      if (!e || q.b < 5) continue;
      const w = (by[q.from || 'the page'] = by[q.from || 'the page'] || [0, 0, 0, '']);
      w[0] += q.b;
      w[1]++;
      if (q.b > w[2]) (w[2] = q.b), (w[3] = q.size || e.width + 'x' + e.height);
    }
    return Object.entries(by).sort((a, b) => b[1][0] - a[1][0]);
  };
};

/* ---------- opening it ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
async function open(dir, screen, save, o = {}) {
  require('./awake.js');
  const { chromium } = require('playwright'),
    [width, height, deviceScaleFactor, sw, sh] = SCREENS[screen],
    srv = http.createServer((q, r) => {
      const f = path.join(path.resolve(dir), decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      fs.readFile(f, (e, b) => {
        r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' });
        r.end(e ? '' : b);
      });
    });
  await new Promise(go => srv.listen(0, go));
  const b = await chromium.launch({ args: ['--js-flags=--expose-gc'] }),
    x = await b.newContext({ viewport: { width, height }, screen: { width: sw, height: sh }, deviceScaleFactor, hasTouch: !/^(lap|big)/.test(screen) }),
    p = await x.newPage(),
    errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.route(/fonts\.g/, r => r.abort());
  if (o.title) await p.addInitScript(() => (window.awake = false));
  if (!o.bare) await p.addInitScript(SPY);
  if (save)
    await p.addInitScript(s => localStorage.getItem('toadal-eclipse') || localStorage.setItem('toadal-eclipse', s), fs.readFileSync(path.join(__dirname, 'saves', save + '.save'), 'utf8').trim());
  await p.goto(`http://localhost:${srv.address().port}/`);
  await p.waitForFunction(() => window.TE && TE.game && TE.scene.cv, null, { timeout: 30000 });
  await p.evaluate(() => {
    Object.defineProperty(TE.scene, 'slow', { get: () => false, set() {}, configurable: true });
    Object.assign(window, { G: TE.game, S: TE.game.state, V: TE.scene });
    if (window.SPY) SPY.t0 = performance.now();
  });
  const q = {
    p,
    errors,
    wait: ms => p.waitForTimeout(ms),
    ev: (f, a) => p.evaluate(f, a),
    // so much there is, after whatever nobody holds on to any more has been swept up
    async sum(name) {
      const s = await p.evaluate(async () => {
        for (let i = 0; i < 3; i++) gc(), await new Promise(go => setTimeout(go, 60));
        const w = TE.sheets.weigh ? TE.sheets.weigh() : null;
        return { cv: SPY.cv, bm: SPY.bm, n: SPY.bits.size, peak: SPY.peak, peakCv: SPY.peakCv, at: SPY.peakAt - SPY.t0, r: SPY.rushed, w: w && [w.cuts, w.copies, w.up.length, w.bed.length] };
      });
      console.log(
        name.padEnd(34) +
          `canvases ${MB(s.cv)}  sheets ${MB(s.bm)} (${s.n})  SUM ${MB(s.cv + s.bm)} MB | at most ${MB(s.peak)} at ${(s.at / 1000).toFixed(0)} s` +
          (s.w ? ` | cuts ${MB(s.w[0])} copies ${MB(s.w[1])}, asleep ${s.w[3]}` : '') +
          ` | rushed ${s.r[0]}${s.r[0] ? ', largest ' + s.r[1].toFixed(1) : ''}`
      );
      if (process.env.PICS) await p.screenshot({ path: path.join(process.env.PICS, name.trim().replace(/\W+/g, '-') + '.jpg'), type: 'jpeg', quality: 85 });
      if (process.env.WHO) await q.table(+process.env.WHO);
      const top = process.env.TOP && (await p.evaluate(() => SPY.top));
      if (top && top.t) {
        console.log('   when there was most of it:');
        for (const [w, [b, k, , size]] of top.t.slice(0, +process.env.TOP)) console.log('  ', MB(b), 'MB', String(k).padStart(4), size.padStart(10), ' ', w);
        console.log('  ', top.up.join(', '));
      }
      return s;
    },
    // the most there has been starts anew
    afresh: () => p.evaluate(top => void Object.assign(SPY, { peak: 0, t0: performance.now(), top: top && {}, topAt: 0 }), !!process.env.TOP),
    async table(n = 24) {
      const { t, up, who } = await p.evaluate(() => ({ t: SPY.table(), up: TE.sheets.weigh ? TE.sheets.weigh().up : [], who: SPY.who }));
      for (const [w, [b, k, , size]] of t.slice(0, n)) console.log('  ', MB(b), 'MB', String(k).padStart(4), size.padStart(10), ' ', w);
      if (up.length) console.log('   up:', up.join(' '));
      for (const [w, m] of Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log('   rushed', m.toFixed(1), 'MB', w);
    },
    close: async () => {
      if (errors.length) console.log('   ERRORS', errors.length, errors[0]);
      await b.close();
      srv.close();
    }
  };
  return q;
}
const CATCH = require('./steady.js').CLICK;
async function play(o, secs) {
  for (const t = Date.now(); Date.now() - t < secs * 1000; ) {
    await o.ev(CATCH).catch(() => 0);
    await o.wait(700);
  }
}
const clear = o => o.ev(() => document.querySelectorAll('.back,.post,dialog[open]').forEach(n => (n.close ? n.close() : n.remove())));

/* ---------- what it can do ---------- */
const DO = {
  async sums(o, name) {
    await o.wait(3000);
    await o.sum(name + ' 3 s');
    await o.wait(7000);
    await o.sum(name + ' 10 s');
    await play(o, 30);
    await o.sum(name + ' 40 s');
  },
  async table(o, name) {
    await play(o, 40);
    await o.sum(name + ' 40 s');
    await o.table();
  },
  async title(o, name) {
    await o.wait(9000);
    await o.sum(name + ' title page');
    await o.ev(() => document.querySelector('[data-id=play]').click());
    await o.wait(4000);
    await o.sum('  the pond, 4 s after');
    await play(o, 36);
    await o.sum('  40 s after');
  },
  async tabs(o, name) {
    await o.wait(9000);
    await clear(o);
    await o.sum(name);
    for (const t of ['pond', 'genes', 'you', 'guide']) {
      await o.ev(t => TE.ui.show(t), t);
      await o.wait(2500);
      await o.sum('  ' + t);
    }
    for (const t of ['odd', 'up', 'cards', 'sums']) {
      await o.ev(t => (document.querySelector(`[data-g=${t}]`) || { click() {} }).click(), t);
      await o.wait(1500);
      await o.sum('  guide, ' + t);
    }
  },
  async egg(o, name) {
    await o.wait(15000);
    await clear(o);
    await o.sum(name + ' before');
    await o.ev(() => {
      Object.assign(S.genes, { bodies: 1, ponds: 1, hat1: 1 });
      for (const b of TE.data.BODIES) S.met[b.id] = 1;
      TE.game.recalc();
      TE.main.askMeta();
    });
    await o.wait(700);
    await o.afresh();
    await o.ev(() => [...document.querySelectorAll('dialog[open] button')].find(b => /Lay/.test(b.textContent)).click());
    await o.wait(7000);
    await o.sum(name + ' egg page');
    for (const id of await o.ev(() => TE.data.PONDS.map(q => q.id))) {
      await o.ev(id => document.querySelector(`#eggPond [data-p=${id}]`).click(), id);
      await o.wait(2200);
      await o.sum('  ' + id);
    }
  },
  async ponds(o, name) {
    await play(o, 12);
    await o.sum(name);
    for (const id of await o.ev(() => TE.data.PONDS.map(q => q.id))) {
      await clear(o);
      await o.afresh();
      await o.ev(id => {
        TE.lives.fast = true;
        Object.assign(S.genes, { bodies: 1, ponds: 1 });
        S.flags.egg = 1;
        TE.main.hatch(S.body, id, 0);
      }, id);
      await o.wait(1500);
      await o.ev(() => {
        for (const q of TE.data.TOADS) S.toads[q.id] = 30;
        TE.game.recalc();
        V.syncToads(true);
      });
      await play(o, 7);
      await o.sum('  ' + id);
    }
  },
  async hours(o, name) {
    await play(o, 5);
    const all = +process.env.SECS || 300;
    let done = 0;
    for (const t = Date.now(); Date.now() - t < all * 1000; ) {
      done += await o.ev(async () => {
        let n = 0;
        for (const t = performance.now(); performance.now() - t < 9000; ) {
          for (let i = 0; i < 6; i++) TE.game.tick(0.25), V.step(0.25 / 4), n++;
          await new Promise(requestAnimationFrame);
        }
        return n * 0.25;
      });
      await o.ev(CATCH).catch(() => 0);
      await clear(o);
      await o.sum(`${name} after ${(done / 60).toFixed(0)} minutes`);
    }
  }
};
module.exports = { open, play, clear, SCREENS };
if (require.main === module)
  (async () => {
    const [, , dir, what = 'sums', screens = what === 'sums' ? 'ipad11,ipad12,lap1,lap2,phone' : 'ipad11', saves = what === 'sums' ? 'early6,early10,mid8a,late' : 'late'] = process.argv;
    if (!dir || !DO[what]) return console.log('node workshop/kit/memory.js <edition> [' + Object.keys(DO).join('|') + '] [screens] [saves]');
    for (const s of screens.split(','))
      for (const save of saves.split(',')) {
        const o = await open(dir, s, save, { title: what === 'title' });
        await DO[what](o, `${s} ${save}`);
        await o.close();
      }
  })().catch(e => {
    console.log(e);
    process.exit(1);
  });
