// How long a frame takes, with its painting.   node frames.js out.json old=http://localhost:8571/ [new=http://localhost:8572/] secs=60 sizes=390x844@2,1280x800@1 ponds=late,new rounds=1 [query=?paper]
// Each size and each pond is played in turn on every address, with a tap every two thirds of a second. The painting that a canvas puts off is done, and counted, by
// reading one dot at the end of each frame. Chance starts from the same number everywhere. A line for each run, and everything in out.json.
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), S = require('./scenes.js');
const args = process.argv.slice(2), out = args.shift(), o = { secs: 60, sizes: '390x844@2,1280x800@1,1280x800@2,1920x1080@1,1920x1080@2', ponds: 'late,new', rounds: 1 }, at = [];
for (const a of args) { const i = a.indexOf('='), k = a.slice(0, i), v = a.slice(i + 1); k in o ? (o[k] = v) : at.push([k, v]); }
const early = () => {
  let s = 4711;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const raf = window.requestAnimationFrame.bind(window), T = (window.__T = { js: [], full: [], gap: [], first: 0, long: [] });
  let last = 0, cv;
  window.requestAnimationFrame = f => raf(t => {
    const a = performance.now();
    f(t);
    const m = performance.now();
    cv = cv || document.querySelector('#scene');
    if (cv) cv.getContext('2d').getImageData(0, 0, 1, 1);
    const b = performance.now();
    if (!T.first) T.first = b;
    if (last) T.gap.push(a - last);
    last = a;
    T.js.push(m - a);
    T.full.push(b - a);
  });
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) T.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); } catch (e) {}
};
const stats = a => { const s = [...a].sort((x, y) => x - y), q = f => +s[Math.min(s.length - 1, Math.floor(s.length * f))].toFixed(1); return { mid: q(.5), p95: q(.95), p99: q(.99), top: q(1), over50: a.filter(v => v > 50).length, n: a.length }; };
(async () => {
  const all = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : [];
  for (const size of o.sizes.split(',')) for (const pond of o.ponds.split(',')) for (let r = 0; r < o.rounds; r++) for (const [name, url] of at) {
    const [w, h, d] = size.split(/[x@]/).map(Number), b = await chromium.launch(), x = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: w < 600 }), p = await x.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(40000);
    await p.addInitScript(early); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700);
    if (pond === 'late') await S.deep(p);
    await p.waitForTimeout(2500);
    const box = await p.evaluate(() => { const T = __T; T.js.length = T.full.length = T.gap.length = T.long.length = 0; const r = TE.scene.cv.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    const t0 = Date.now(); let i = 0;
    while (Date.now() - t0 < o.secs * 1000) {
      const X = box[0] + box[2] * (.12 + .7 * ((i * .618) % 1)), Y = box[1] + box[3] * (.14 + .4 * ((i * .414) % 1)); i++;
      w < 600 ? await p.touchscreen.tap(X, Y) : await p.mouse.click(X, Y);
      await p.waitForTimeout(667);
    }
    const T = await p.evaluate(() => ({ js: __T.js, full: __T.full, gap: __T.gap, first: __T.first, long: __T.long, toads: TE.scene.toads.length, flies: TE.scene.flies.length, slow: !!TE.scene.slow }));
    const row = { name, size, pond, round: r, full: stats(T.full), js: stats(T.js), gap: stats(T.gap), first: Math.round(T.first), long: T.long.length, longest: Math.max(0, ...T.long.map(l => l[1])), toads: T.toads, flies: T.flies, slow: T.slow, load: +os.loadavg()[0].toFixed(1), when: new Date().toISOString().slice(11, 19), errs };
    all.push(row); fs.writeFileSync(out, JSON.stringify(all, null, 1));
    console.log(`${name.padEnd(5)} ${size.padEnd(12)} ${pond.padEnd(5)} painted ${String(row.full.mid).padStart(5)} / ${String(row.full.p95).padStart(5)} / ${String(row.full.p99).padStart(5)}  worst ${String(row.full.top).padStart(6)}  over 50: ${row.full.over50}  js ${row.js.mid} / ${row.js.p95}  gap ${row.gap.mid} / ${row.gap.p95}  frames ${row.full.n}  first ${row.first}  toads ${row.toads}${row.slow ? ' SLOW' : ''}  load ${row.load}${errs.length ? '  ERRORS ' + errs.slice(0, 2).join(' | ') : ''}`);
    await b.close();
  }
})();
