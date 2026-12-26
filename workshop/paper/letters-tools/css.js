// writes the picture of the fly on the i into page/letters.css (between url( and ), in #unit .fly::before): 66 dots wide, sharp at 3 dots for a px
const start = require('/tmp/claude-0/s/994539699558/scratchpad/paper/kit/host.js'), fs = require('fs'), { execFileSync } = require('child_process'), N = start.N, S = '/tmp/claude-0/s/994539699558/scratchpad/';
(async () => { const { KIT } = await start([]), id = 'hud.count.word.dot.far', L = -43, T = -65, W = 88, H = 75, D = 66 / W, c = N.createCanvas(66, Math.round(H * D)), g = c.getContext('2d'), t = KIT.of(id); g.scale(D, D); // units of the word: 100 = a figure
  t.draw(KIT.hand(g, { px: 17, light: 'evening', seed: t.seed }).at(-L, -T, 1, 0, { seed: t.seed }), {}); const png = S + 'paper/tmp/letters/fly.png'; fs.mkdirSync(S + 'paper/tmp/letters', { recursive: true }); fs.writeFileSync(png, c.toBuffer('image/png'));
  const b64 = execFileSync(S + 'studio/env/bin/python', ['-I', '-c', `import sys, io, base64
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); best = None
for kw in (dict(lossless=True, quality=100, method=6), dict(quality=86, method=6, alpha_quality=90)):
    b = io.BytesIO(); im.save(b, 'WEBP', **kw); best = b.getvalue() if best is None or len(b.getvalue()) < len(best) else best
print(base64.b64encode(best).decode())`, png], { encoding: 'utf8' }).trim();
  const p = S + 'paper/page/letters.css', s = fs.readFileSync(p, 'utf8'), r = /(#unit \.fly::before \{[^}]*?background: url\()[^)]*(\))/; if (!r.test(s)) throw new Error('page/letters.css has no fly'); fs.writeFileSync(p, s.replace(r, (_, a, b) => a + 'data:image/webp;base64,' + b64 + b)); console.log('the fly on the i: ' + b64.length + ' letters, page/letters.css ' + fs.statSync(p).size + ' bytes'); })();
