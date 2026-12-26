/* node bake.js s|l [group ...]   paints the sheets of one size and packs them.   s: a phone at double density (one unit of him is 1.16 pixels) ; l: a large window at double density (2.6)
   Every sprite is painted in exactly the size in which it is shown, cut to what is on it, and laid into one sheet per group. What the page has to know goes into <size>.json:
   name -> [x, y, w, h in the sheet, and where that corner lies seen from its anchor], all in pixels of the sheet. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const FILES = ['brush.js', 'lights.js', 'parts.js', 'you.js', 'hero.js', 'common.js', 'peeper.js', 'redeye.js', 'dart.js', 'bullfrog.js', 'surinam.js', 'fly.js', 'letters.js', 'sky.js', 'pond.js', 'scene.js', 'sprites.js'];
const PY = '/tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python';
(async () => {
  const [, , size = 's', ...want] = process.argv, out = path.join(__dirname, '../page/sheets'), tmp = path.join(__dirname, '../look/raw'); fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(out, { recursive: true });
  const jf = path.join(out, size + '.json'), J = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf)) : { sheets: {} };
  const b = await chromium.launch(); try {
    const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | '))); p.on('console', m => console.log('log', m.text())); await p.setContent('<canvas></canvas>');
    for (const f of FILES) if (fs.existsSync(path.join(__dirname, f))) await p.addScriptTag({ path: path.join(__dirname, f) });
    const names = await p.evaluate(() => Object.keys(SPRITES)); for (const g of want.length ? want : names) { const t = Date.now();
      const r = await p.evaluate(([group, size]) => { const G = SPRITES[group], pack = [], q = size === 'l' ? 1 : 0, list = G.list(q), raw = {};
        for (const s of list) { const k = s.k ?? (G.k[q]), [x0, y0, x1, y1] = s.box, pad = 3, ox = Math.ceil(-x0 * k) + pad, oy = Math.ceil(-y0 * k) + pad, W = ox + Math.ceil(x1 * k) + pad, H = oy + Math.ceil(y1 * k) + pad, c = Ink.make(W, H), g = c.getContext('2d', { willReadFrequently: true });
          Ink.light = s.light || G.light || [0.5, -0.866]; Ink.rim = null; Ink.fine = 1; g.setTransform(k, 0, 0, k, ox, oy); s.paint(g, k); Ink.fine = 1; Ink.rim = null; Lt.veil(0);
          const d = g.getImageData(0, 0, W, H).data, o = s.base && raw[s.base]; if (list.some(q => q.base === s.name)) raw[s.name] = d; let a = W, b = H, e = -1, f = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (o ? Math.abs(d[i] - o[i]) + Math.abs(d[i + 1] - o[i + 1]) + Math.abs(d[i + 2] - o[i + 2]) + Math.abs(d[i + 3] - o[i + 3]) > 12 : d[i + 3] > 2) { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; } }
          if (e < 0) { console.log('empty: ' + s.name); continue; } if (!s.bare && !s.base && (a === 0 || b === 0 || e === W - 1 || f === H - 1)) console.log('cut off: ' + s.name + ' ' + [a, b, W - 1 - e, H - 1 - f]);
          if (s.keep) { a = 0; b = 0; e = W - 1; f = H - 1; } pack.push({ name: s.name, c, a, b, w: e - a + 1, h: f - b + 1, ox: a - ox, oy: b - oy }); }
        // shelves: the tallest first
        const gut = 2, area = pack.reduce((n, s) => n + (s.w + gut) * (s.h + gut), 0), wide = Math.max(...pack.map(s => s.w)) + gut * 2, W = Math.min(4096, Math.max(wide, Math.ceil(Math.sqrt(area * 1.1)))); pack.sort((u, v) => v.h - u.h || v.w - u.w); const rows = []; let H = gut;
        for (const s of pack) { let r = rows.find(r => r.x + s.w + gut <= W && s.h <= r.h && s.h > r.h * 0.5) || rows.find(r => r.x + s.w + gut <= W && s.h <= r.h); if (!r) { r = { x: gut, y: H, h: s.h }; rows.push(r); H += s.h + gut; } s.x = r.x; s.y = r.y; r.x += s.w + gut; }
        const sheet = Ink.make(W, H), h = sheet.getContext('2d'); const at = {}; for (const s of pack) { h.drawImage(s.c, s.a, s.b, s.w, s.h, s.x, s.y, s.w, s.h); at[s.name] = [s.x, s.y, s.w, s.h, s.ox, s.oy]; }
        return { url: sheet.toDataURL('image/png'), at, W, H, k: G.k[q], more: G.more ? G.more(q) : undefined }; }, [g, size]);
      const png = path.join(tmp, size + '-' + g + '.png'), web = path.join(out, size + '-' + g + '.webp'); fs.writeFileSync(png, Buffer.from(r.url.split(',')[1], 'base64')); 
      execFileSync(PY, [path.join(__dirname, 'pack.py'), png, web]);
      J.sheets[g] = { file: size + '-' + g + '.webp', w: r.W, h: r.H, k: r.k, at: r.at, ...(r.more ? { more: r.more } : {}) }; console.log(size, g.padEnd(8), r.W + 'x' + r.H, (fs.statSync(web).size / 1024).toFixed(1) + ' KB', Object.keys(r.at).length + ' sprites', (Date.now() - t) + ' ms'); }
    fs.writeFileSync(jf, JSON.stringify(J)); console.log(jf, (fs.statSync(jf).size / 1024).toFixed(1) + ' KB');
  } finally { await b.close(); }
})().catch(e => { console.log('FAILED', e.message.slice(0, 1200)); process.exit(1); });
