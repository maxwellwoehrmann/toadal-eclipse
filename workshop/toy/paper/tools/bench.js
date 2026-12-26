// what canvas work costs in this browser, raster included
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--no-proxy-server', '--disable-component-update', '--disable-background-networking'] });
  for (const [w, h, d] of [[390, 844, 2], [1280, 800, 1], [1920, 1080, 1], [1920, 1080, 2]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d })).newPage();
    await p.setContent('<!doctype html><style>body{margin:0}canvas{display:block}</style><canvas id=c></canvas>');
    const r = await p.evaluate(async ([w, h, d]) => {
      const W = w * d, H = h * d, cv = document.getElementById('c'); cv.width = W; cv.height = H; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      const out = {};
      for (const alpha of [false]) {
        const c = cv.getContext('2d', { alpha });
        const mk = (a, b, op) => { const q = document.createElement('canvas'); q.width = a; q.height = b; const g = q.getContext('2d', { alpha: !op }); g.fillStyle = '#246'; g.fillRect(0, 0, a, b); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${i % 255},90,40,.5)`; g.beginPath(); g.arc(Math.random() * a, Math.random() * b, 9, 0, 7); g.fill(); } return q; };
        const back = mk(W, H, true), sp = mk(300, 260), big = mk(620, 460);
        const run = async (name, f, n = 30) => { c.getImageData(0, 0, 1, 1); const t = performance.now(); for (let i = 0; i < n; i++) { f(i); c.getImageData(0, 0, 1, 1); } out[name] = +((performance.now() - t) / n).toFixed(2); await new Promise(r => setTimeout(r, 10)); };
        await run('nothing', () => { c.fillRect(0, 0, 1, 1); });
        await run('back full', () => c.drawImage(back, 0, 0));
        await run('back full, bitmap smoothing off', () => { c.imageSmoothingEnabled = false; c.drawImage(back, 0, 0); c.imageSmoothingEnabled = true; });
        await run('8 rects of back 200x200', i => { for (let k = 0; k < 8; k++) c.drawImage(back, k * 40, k * 60, 200, 200, k * 40, k * 60, 200, 200); });
        await run('big sprite 1:1', i => c.drawImage(big, 20, 20 + i));
        await run('big sprite half px', i => c.drawImage(big, 20.5, 20.5 + i));
        await run('big sprite turned', i => { c.save(); c.translate(400, 400); c.rotate(.03); c.drawImage(big, -310, -230); c.restore(); });
        await run('20 sprites 150x130 1:1', i => { for (let k = 0; k < 20; k++) c.drawImage(sp, 0, 0, 150, 130, k * 20, k * 30 + i, 150, 130); });
        await run('10 sprites 150x130 turned', i => { for (let k = 0; k < 10; k++) { c.save(); c.translate(k * 20 + 100, k * 30 + i + 100); c.rotate(.1); c.drawImage(sp, 0, 0, 150, 130, -75, -65, 150, 130); c.restore(); } });
        const poly = (s = 0) => { const P = new Path2D(); const n = 60; for (let i = 0; i < n; i++) P.lineTo(300 + Math.sin(i / 9) * 60 - 22 + s, 900 * (1 - i / n) + 20); for (let i = n - 1; i >= 0; i--) P.lineTo(300 + Math.sin(i / 9) * 60 + 22 + s, 900 * (1 - i / n) + 20); P.closePath(); return P; };
        await run('tongue sized polygon', () => { c.fillStyle = '#f56'; c.fill(poly()); });
        await run('tongue polygon alpha', () => { c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(poly()); });
        const tile = mk(256, 256), pat = c.createPattern(tile, 'repeat');
        await run('tongue polygon pattern', () => { c.fillStyle = pat; c.fill(poly()); });
        await run('clip polygon + fill', () => { c.save(); c.clip(poly()); c.fillStyle = '#f56'; c.fill(poly(20)); c.restore(); });
      }
      return out;
    }, [w, h, d]);
    console.log(w + 'x' + h + '@' + d, JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
