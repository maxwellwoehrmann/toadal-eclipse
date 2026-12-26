// puts the pictures of things/hud.js into page/paper-hud.css, between the two marks at its head. node bake/hud-src/bake.js   (needs @napi-rs/canvas, and python3 with Pillow for the WebP)
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process'), P = path.join(__dirname, '..', '..'), start = require(path.join(P, 'kit/host.js')), N = start.N;
// name of the property, thing, [left, top, width, height] of what is cut out of it in its own units, how many px that is wide, dots for a px
const LIST = [['sound-on', 'hud.sound.on', [-22, -22, 44, 44], 44, 3], ['sound-off', 'hud.sound.off', [-22, -22, 44, 44], 44, 3], ['menu', 'hud.menu', [-22, -22, 44, 44], 44, 3], ['plate-1', 'hud.plate.1', [-22, -22, 44, 44], 44, 3], ['plate-2', 'hud.plate.2', [-22, -22, 44, 44], 44, 3], ['tadpole', 'hud.tadpole', [-24, -23, 64, 46], 64, 3],
  ['pill-1', 'hud.pill.1', [-4, -2, 246, 42], 246, 2], ['pill-2', 'hud.pill.2', [-4, -2, 246, 42], 246, 2], ['name-1', 'hud.name.1', [-4, -2, 156, 32], 156, 2], ['name-2', 'hud.name.2', [-4, -2, 156, 32], 156, 2], ['voice', 'hud.voice', [-4, -2, 426, 54], 426, 2], ['card', 'hud.card', [-6, -2, 368, 140], 368, 1.5]];
(async () => { const { KIT } = await start([]), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hud-')), out = [];
  for (const [name, id, [L, T, W, H], px, d] of LIST) { const D = (px / W) * d, c = N.createCanvas(Math.round(W * D), Math.round(H * D)), g = c.getContext('2d'), t = KIT.of(id); g.scale(D, D); t.draw(KIT.hand(g, { px: Math.min(px, 100), light: 'evening', seed: t.seed }).at(-L, -T, 1, 0, { seed: t.seed }), { ...t.arg });
    const png = path.join(tmp, name + '.png'); fs.writeFileSync(png, c.toBuffer('image/png'));
    const b64 = execFileSync('python3', ['-I', '-c', `import sys, io, base64
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); best = None
for kw in (dict(lossless=True, quality=100, method=6), dict(quality=82, method=6, alpha_quality=90)):
    b = io.BytesIO(); im.save(b, 'WEBP', **kw); best = b.getvalue() if best is None or len(b.getvalue()) < len(best) else best
print(base64.b64encode(best).decode())`, png], { encoding: 'utf8' }).trim(); out.push(`  --hud-${name}: url(data:image/webp;base64,${b64});`); console.log(name.padEnd(10), c.width + ' x ' + c.height, (b64.length * 0.75 / 1024).toFixed(1) + ' KB'); }
  const f = path.join(P, 'page/paper-hud.css'), s = fs.readFileSync(f, 'utf8'), r = /(\/\* baked >> \*\/)[^]*?(\/\* << baked \*\/)/; if (!r.test(s)) throw new Error('page/paper-hud.css has lost its marks'); fs.writeFileSync(f, s.replace(r, (_, a, b) => a + '\n#pond, .back {\n' + out.join('\n') + '\n}\n' + b)); console.log('page/paper-hud.css ' + (fs.statSync(f).size / 1024).toFixed(1) + ' KB'); fs.rmSync(tmp, { recursive: true }); })();
