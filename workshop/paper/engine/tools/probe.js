// What else is measured (PLAN.md 4.9), on every address in turn.   node probe.js out.json old=http://localhost:8571/ [new=...] what=first,toad,memory,change,touch
//   first   the first picture: when it is on the screen, and how much was loaded until then; the middle one of seven
//   toad    what one large toad costs, and one small one, in several poses
//   memory  all canvases that are still in use, and all pictures, after half a minute of the late pond
//   change  the longest frame while the hour changes, while a kind arrives, while another body is chosen
//   touch   everybody in the late pond: of the dots where he is the one who is seen, how many answer for him
const { chromium } = require('playwright'), fs = require('fs'), S = require('./scenes.js');
const args = process.argv.slice(2), out = args.shift(), o = { what: 'first,toad,memory,change,touch' }, at = [];
for (const a of args) { const i = a.indexOf('='), k = a.slice(0, i), v = a.slice(i + 1); k in o ? (o[k] = v) : at.push([k, v]); }
const seed = () => { let s = 4711; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const timed = () => {
  const raf = window.requestAnimationFrame.bind(window), T = (window.__T = { full: [], first: 0 }); let cv;
  window.requestAnimationFrame = f => raf(t => { const a = performance.now(); f(t); cv = cv || document.querySelector('#scene'); if (cv) cv.getContext('2d').getImageData(0, 0, 1, 1); const b = performance.now(); if (!T.first) T.first = b; T.full.push(b - a); });
};
const kept = () => {
  const all = (window.__cv = []), make = document.createElement.bind(document), Off = window.OffscreenCanvas;
  document.createElement = (n, x) => { const e = make(n, x); if (String(n).toLowerCase() === 'canvas' || String(n).toLowerCase() === 'img') all.push(new WeakRef(e)); return e; };
  if (Off) window.OffscreenCanvas = function (w, h) { const e = new Off(w, h); all.push(new WeakRef(e)); return e; };
  const Im = window.Image; window.Image = function (...a) { const e = new Im(...a); all.push(new WeakRef(e)); return e; };
  const bm = window.createImageBitmap; if (bm) window.createImageBitmap = (...a) => bm(...a).then(e => (all.push(new WeakRef(e)), e));
};
const page = async (b, url, w, h, d, init, late = true) => { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: w < 600 })).newPage(); p.setDefaultTimeout(40000); p.on('pageerror', e => console.log('  ERROR', e.message)); await p.addInitScript(seed); if (init) await p.addInitScript(init); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700); if (late) { await S.deep(p); await p.waitForTimeout(1500); } return p; };
const mid = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)], r1 = v => +v.toFixed(2);
const DO = {
  async first(url) {
    const res = {};
    for (const [w, h, d] of [[390, 844, 2], [1280, 800, 1]]) {
      const t = [], kb = [];
      for (let i = 0; i < 7; i++) { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d })).newPage(); const got = []; p.on('response', async r => { const at = Date.now(); try { got.push([at, (await r.body()).length]); } catch (e) {} }); await p.addInitScript(timed); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(900); const [f, zero] = await p.evaluate(() => [__T.first, performance.timeOrigin]); t.push(f); kb.push(got.filter(g => g[0] <= zero + f).reduce((n, g) => n + g[1], 0) / 1024); await b.close(); }
      res[`${w}x${h}@${d}`] = { ms: Math.round(mid(t)), from: Math.round(Math.min(...t)), to: Math.round(Math.max(...t)), KB: Math.round(mid(kb)) };
    }
    return res;
  },
  async toad(url) {
    const res = {};
    for (const [w, h, d] of [[390, 844, 2], [1280, 800, 1], [1920, 1080, 2]]) {
      const b = await chromium.launch(), p = await page(b, url, w, h, d);
      res[`${w}x${h}@${d}`] = await p.evaluate(() => {
        window.requestAnimationFrame = () => 0;
        const V = TE.scene, c = V.c, D = TE.toads.drawToad, h = V.hero, q = V.toads.find(q => q.id === 'common'), out = {}, look = { x: 0.3, y: -0.4 };
        const run = (name, f, n = 200) => { const one = () => { c.getImageData(0, 0, 1, 1); const t = performance.now(); for (let i = 0; i < n; i++) f(i); c.getImageData(0, 0, 1, 1); return (performance.now() - t) / n; }; one(); const a = [one(), one(), one(), one(), one()].sort((x, y) => x - y); out[name] = +a[2].toFixed(3); };
        const big = pose => i => D(c, 'you', h.x, h.y, h.size, { look, t: 1 + i * 0.016, squash: Math.sin(i / 9) * 0.05, ...pose }, V.dpr, 'hero', 1), small = pose => i => D(c, 'common', q.x, q.y, q.size, { look, t: 1 + i * 0.016, squash: Math.sin(i / 9) * 0.05, ...pose }, V.dpr, 'far', 1);
        run('you', big({})); run('you, mouth open', big({ open: 1, awake: true })); run('you, warts and two hats', big({ hats: ['cone', 'leaf'], warts: 20 })); run('you, a hat that moves', big({ hats: ['snail'] }));
        run('common', small({})); run('common, mouth open', small({ open: 1 })); run('common, puffed', small({ puff: 1 }));
        out.sizes = [Math.round(h.size), Math.round(q.size)];
        return out;
      });
      await b.close();
    }
    return res;
  },
  async memory(url) {
    const res = {};
    for (const [w, h, d] of [[390, 844, 2], [1280, 800, 1], [1920, 1080, 2]]) {
      const b = await chromium.launch({ args: ['--js-flags=--expose-gc'] }), p = await page(b, url, w, h, d, kept);
      const sum = () => p.evaluate(async () => { for (let i = 0; i < 3; i++) { gc(); await new Promise(r => setTimeout(r, 120)); } let n = 0, px = 0, im = 0; const big = [], all = new Set([...document.querySelectorAll('canvas')]); for (const r of __cv) { const e = r.deref(); if (e) all.add(e); } for (const e of all) { const a = e.naturalWidth === undefined ? e.width * e.height : e.naturalWidth * e.naturalHeight; if (e.naturalWidth !== undefined) im += a; else { n++; px += a; big.push([e.width, e.height]); } } return { canvases: n, MB: +(px * 4 / 1048576).toFixed(1), pictures: +(im * 4 / 1048576).toFixed(1), largest: big.sort((a, b) => b[0] * b[1] - a[0] * a[1]).slice(0, 8).map(q => q.join('x')).join(' ') }; });
      await p.waitForTimeout(12000); const a = await sum();
      await p.evaluate(() => { for (const t of ['pond', 'genes', 'you', 'guide']) setTimeout(() => TE.ui.show(t), 300); }); await p.waitForTimeout(6000); const c = await sum();
      res[`${w}x${h}@${d}`] = { late: a, 'after every tab': c }; await b.close();
    }
    return res;
  },
  async change(url) {
    const res = {};
    for (const [w, h, d] of [[390, 844, 2], [1280, 800, 1]]) {
      const b = await chromium.launch(), p = await page(b, url, w, h, d, timed), row = (res[`${w}x${h}@${d}`] = {});
      const watch = async (name, ms, fn) => { await p.waitForTimeout(400); await p.evaluate(() => { __T.full.length = 0; }); await p.evaluate(fn); await p.waitForTimeout(ms); const a = await p.evaluate(() => __T.full), s = [...a].sort((x, y) => x - y); row[name] = { longest: r1(s[s.length - 1]), p95: r1(s[Math.floor(s.length * 0.95)]), mid: r1(s[Math.floor(s.length / 2)]), over50: a.filter(v => v > 50).length, n: a.length }; };
      await watch('nothing', 6000, () => {});
      await watch('the hour changes', 24000, () => { TE.game.state.time = 0.575; });
      await watch('a kind arrives', 2500, () => { const V = TE.scene; V.toads = V.toads.filter(q => q.id !== 'peeper'); V.syncToads(false); });
      await watch('another body', 2500, () => { TE.scene.makeHero('goliath'); });
      await watch('and back', 2500, () => { TE.scene.makeHero('you'); });
      await b.close();
    }
    return res;
  },
  async touch(url) {
    const res = {};
    for (const [w, h, d] of [[390, 844, 2], [1280, 800, 1]]) {
      const b = await chromium.launch(), p = await page(b, url, w, h, d);
      res[`${w}x${h}@${d}`] = await p.evaluate(() => {
        window.requestAnimationFrame = () => 0;
        const V = TE.scene, W = Math.round(V.W), H = Math.round(V.H), seen = new Int16Array(W * H).fill(-1), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true });
        const all = [...V.toads.filter(q => !q.on && !q.up), ...V.others, V.hero].sort((a, b) => a.v - b.v);
        all.forEach((q, i) => { const p = V.where(q); c.clearRect(0, 0, W, H); TE.toads.drawToad(c, q.id, p.x, p.y, q.size, { hats: q.hats, t: 1 }, 1, V.S ? '' : 'near', 1); const a = c.getImageData(0, 0, W, H).data, muddy = !q.hero && (q.id === 'spadefoot' || q.id === 'purple'); for (let k = 0; k < W * H; k++) if (a[k * 4 + 3] > 128 && !(muddy && Math.floor(k / W) > q.y)) seen[k] = i; });
        const tot = all.map(() => 0), hit = all.map(() => 0); let empty = 0, false1 = 0; const near = all.map(() => 0);
        for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const i = seen[y * W + x], q = V.toadAt(x, y); if (i < 0) { empty++; if (q) false1++; } else { tot[i]++; if (q === all[i]) hit[i]++; } }
        const by = {}; all.forEach((q, i) => { const k = q.hero ? 'you' : q.id, b = (by[k] = by[k] || [0, 0]); b[0] += hit[i]; b[1] += tot[i]; });
        const s = (a, b) => +(100 * a / Math.max(1, b)).toFixed(1);
        return { animals: all.length, 'the one who is seen answers': s(hit.reduce((a, b) => a + b), tot.reduce((a, b) => a + b)), 'somebody answers where nobody is seen, share of the empty dots': s(false1, empty), kinds: Object.fromEntries(Object.entries(by).map(([k, [a, b]]) => [k, s(a, b)])) };
      });
      await b.close();
    }
    return res;
  }
};
(async () => { const all = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {}; for (const w of o.what.split(',')) for (const [name, url] of at) { const t = Date.now(), r = await DO[w](url); (all[name] = all[name] || {})[w] = r; fs.writeFileSync(out, JSON.stringify(all, null, 1)); console.log(name, w, `(${Math.round((Date.now() - t) / 1000)} s)`, JSON.stringify(r, null, 1)); } })();
