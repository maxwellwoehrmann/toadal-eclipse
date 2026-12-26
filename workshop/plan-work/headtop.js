// where is the upper edge of each approved head, from the left eye to the right one? (for the place of a hat)
const start = require('/tmp/claude-0/s/994539699558/scratchpad/paper/kit/host.js');
(async () => { const { KIT } = await start(), N = start.N;
  for (const id of ['you', 'common0', 'peeper0', 'redeye0', 'bull0', 'dart0', 'surinam0']) { const W = 520, k = 2, c = N.createCanvas(W, W), g = c.getContext('2d'), h = KIT.hand(g, { mono: '#000000', px: 400, seed: KIT.of(id).seed }), t = KIT.of(id); t.draw(h.at(W / 2, W * 0.72, k), { ...t.arg });
    const d = g.getImageData(0, 0, W, W).data, top = x => { const X = Math.round(W / 2 + x * k); for (let y = 0; y < W; y++) if (d[(y * W + X) * 4 + 3] > 120) return Math.round((y - W * 0.72) / k); return null; };
    console.log(id.padEnd(9), [-60, -50, -40, -30, -20, -10, -5, 0, 5, 10, 20, 30, 40, 50, 60].map(x => x + ':' + top(x)).join('  ')); } })();
