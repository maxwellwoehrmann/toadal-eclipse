// node workshop/paper/snug.js <edition folder> : how small the box of each small picture in js/paper-acts2.js can be. What is empty in a picture is paid for like the
// rest of it as soon as it is turned, so none of it should be. It cuts all of them at four sizes in six colours, and prints the table SNUG for that file.
// ! behind a name: something reaches the edge of its box, which should be larger there.
require('../kit/awake');
const { chromium } = require('playwright'),
  fs = require('fs'),
  path = require('path'),
  http = require('http'),
  T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => {
    const f = path.join(path.resolve(process.argv[2]), q.url.split('?')[0].replace(/\/$/, '/index.html'));
    fs.readFile(f, (e, b) => (r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'text/plain' }), r.end(e ? '' : b)));
  });
  await new Promise(r => s.listen(0, r));
  const b = await chromium.launch(),
    all = {};
  for (const [width, height, deviceScaleFactor] of [[1280, 800, 1], [390, 844, 2], [820, 1180, 1], [1920, 1080, 1.5]]) {
    const x = await b.newContext({ viewport: { width, height }, deviceScaleFactor }),
      p = await x.newPage();
    await p.goto(`http://localhost:${s.address().port}/`);
    await p.waitForFunction(() => window.TE && TE.game && TE.scene.cv);
    await p.waitForTimeout(1500);
    const got = await p.evaluate(() => {
      const P = TE.paperActs2,
        o = [];
      for (const id in P.PIC)
        for (let i = 0; i < 4; i++)
          for (const m in P.BLOOD) {
            let v;
            try {
              v = P.pic(id, m, i, true);
            } catch (e) {
              continue; // there is none of that number
            }
            const { width: w, height: h } = v.cv,
              g = v.cv.getContext('2d').getImageData(0, 0, w, h).data,
              u = v.w / w;
            let a = 1e9, b = 1e9, c = -1, d = -1;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[(y * w + x) * 4 + 3] > 1) (a = Math.min(a, x)), (c = Math.max(c, x + 1)), (b = Math.min(b, y)), (d = Math.max(d, y + 1));
            o.push([id, m, i, [v.l + a * u, v.t + b * u, v.l + c * u, v.t + d * u], [a < 1, b < 1, c >= w, d >= h].map(Number).join('')]);
          }
      return o;
    });
    for (const [id, m, i, q, full] of got) {
      const k = [id, m, i].join('.'),
        e = (all[k] = all[k] || { q, full });
      e.q = e.q.map((v, j) => (j < 2 ? Math.min : Math.max)(v, q[j]));
      if (full !== '0000') e.full = full;
    }
    await x.close();
  }
  await b.close();
  s.close();
  const ids = [...new Set(Object.keys(all).map(k => k.split('.')[0]))],
    out = q => q.map((v, j) => (j < 2 ? Math.floor(v - 1) : Math.ceil(v + 1)));
  for (const id of ids) {
    const mods = [...new Set(Object.keys(all).filter(k => k.startsWith(id + '.')).map(k => k.split('.')[1]))],
      row = l => {
        while (l.length > 1 && String(l[l.length - 1]) === String(l[l.length - 2])) l.pop();
        return '[' + l.map(q => '[' + q.join(', ') + ']').join(', ') + ']';
      },
      of = m => [0, 1, 2, 3].map(i => all[[id, m, i].join('.')]).filter(Boolean).map(e => out(e.q)),
      size = q => (q[2] - q[0]) * (q[3] - q[1]),
      union = [0, 1, 2, 3].map(i => mods.map(m => all[[id, m, i].join('.')]).filter(Boolean)).filter(l => l.length).map(l => out(l[0].q.map((_, j) => (j < 2 ? Math.min : Math.max)(...l.map(e => e.q[j]))))),
      each = mods.reduce((a, m) => a + of(m).reduce((a, q) => a + size(q), 0), 0) / mods.length,
      full = Object.keys(all).filter(k => k.startsWith(id + '.') && all[k].full !== '0000').map(k => k + ' ' + all[k].full);
    // one box for all six colours, unless they are different things
    console.log(`    ${id}: ` + (each < 0.88 * union.reduce((a, q) => a + size(q), 0) ? '{ ' + mods.map(m => m + ': ' + row(of(m))).join(', ') + ' }' : row(union)) + ',' + (full.length ? ' // ! ' + full.slice(0, 3).join('; ') : ''));
  }
})();
