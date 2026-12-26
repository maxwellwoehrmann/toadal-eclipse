// a clean black shape out of an ordinary picture with its shadow, by laying it over itself (no pixel is read): as the engine is to do it
const start = require('/tmp/claude-0/s/994539699558/scratchpad/paper/kit/host.js');
(async () => { const { KIT } = await start(), N = start.N, ids = ['common0', 'fly.side', 'cow', 'stork', 'crown'], W = 1000, H = 420, c = N.createCanvas(W, H), g = c.getContext('2d'); g.fillStyle = '#e9ddb9'; g.fillRect(0, 0, W, H);
  ids.forEach((id, i) => { const q = KIT.sprite(id, { px: 85, dpr: 2, light: 'evening' }), s = q.canvas; g.drawImage(s, i * 200 + 8, 10); let a = s; for (let n = 0; n < 5; n++) { const t = N.createCanvas(s.width, s.height), z = t.getContext('2d'); z.drawImage(a, 0, 0); z.globalCompositeOperation = 'destination-in'; z.drawImage(s, 0, 0); a = t; }
    const z = a.getContext('2d'); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#26333f'; z.fillRect(0, 0, a.width, a.height); g.drawImage(a, i * 200 + 8, 210); });
  start.png(c, '/tmp/claude-0/s/994539699558/scratchpad/plan-work/shape.png'); })();
