/* The mouths of the common toad and the bullfrog, on one page:  node proof/kin-common-bullfrog.page.js [out.jpg] [px for 100 units: 200]
   One row for each: shut, 0.4, 1 and empty, tongue out with a fly, the fly in the mouth, swallowing. Below it the same in the sizes of the pond: 72 px for 100 units, and 28 px in the far cut of the telephone, with one dot a px and with two */
const start = require('../kit/host'), path = require('path');
(async () => {
  const { KIT, CAST } = await start([]), N = start.N, out = path.resolve(process.argv[2] || path.join(__dirname, 'kin-common-bullfrog-1.jpg')), k = (+process.argv[3] || 200) / 100;
  const ROW = [['shut', '', {}], ['0.4', '', { open: 0.4 }], ['1, empty', '', { open: 1 }], ['tongue out, with a fly', '.catch', {}], ['the fly in the mouth', '.home', {}], ['swallowing', '', { sink: 'both' }]], IDS = [['common', 208], ['bullfrog', 222]];
  const CW = 262 * k, W = Math.round(CW * ROW.length), HEAD = 26, high = IDS.map(q => Math.round((q[1] + 42) * k)), SMALL = [[72, 1, 0], [72, 2, 0], [28, 1, 1], [28, 2, 1]], sh = ([px, d]) => Math.round(px / 100 * d * 264), H = high.reduce((a, b) => a + b, 0) + SMALL.reduce((s, q) => s + sh(q) + HEAD, 0) + HEAD * 2;
  const c = N.createCanvas(W, H), g = c.getContext('2d'); g.fillStyle = '#0c181b'; g.fillRect(0, 0, W, H);
  const say = (t, x, y) => { g.fillStyle = '#efdfae'; g.font = '16px "DejaVu Sans", Arial'; g.fillText(t, x, y); };
  const lids = (id, a) => (id === 'bullfrog' && a.open >= 0.6 ? { eyes: 'low', ...a } : a); // as the game does it
  const put = (id, as, arg, far, X, Y, u, d = 1) => { const b = [-150, -235, 150, 60], s = KIT.sprite(far && !as ? id + '.far' : id + as, { k: u / d, px: 232 * u / d, dpr: d, box: b, arg: { ...lids(id, arg), ...(far && as ? { far: 1 } : {}) } }); g.drawImage(s.canvas, Math.round(X - s.ax), Math.round(Y - s.ay)); };
  let y = 0;
  IDS.forEach(([id, up], j) => { say((id === 'common' ? 'common toad' : 'bullfrog') + ', ' + k * 100 + ' px for 100 units', 10, y + 18); y += HEAD; KIT.ground(g, 0, y, W, high[j], 'evening');
    ROW.forEach(([name, as, arg], i) => { const X = i * CW + CW / 2 - 4 * k, Y = y + up * k, t = CAST.KINDS[id]; KIT.paint(g, 'pad', X, Y + 4 * k, 1, { k, arg: { rx: t.pad, ry: t.pad * 0.2, ribs: 9, deep: 2 } }); put(id, as, arg, 0, X, Y, k); say(name, i * CW + 12, y + high[j] - 12); }); y += high[j]; });
  for (const q of SMALL) { const [px, d, far] = q, u = px / 100 * d, h = sh(q); say(px + ' px for 100 units, ' + (d > 1 ? 'two dots' : 'one dot') + ' a px' + (far ? ', far cut' : ''), 10, y + 18); y += HEAD; KIT.ground(g, 0, y, W, h, 'evening');
    IDS.forEach(([id], j) => ROW.forEach(([, as, arg], i) => put(id, as, arg, far, Math.round((i + 0.55 + j * ROW.length) * (d > 1 && !far ? W / 12 : 258 * u) - (d > 1 && !far ? 12 : 0)), Math.round(y + 226 * u), u, d))); y += h; }
  require('fs').writeFileSync(out, c.toBuffer('image/jpeg', 92)); console.log(out, W, H);
})();
