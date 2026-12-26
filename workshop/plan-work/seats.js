// the approved animals in the seats of the game, at the sizes of the game. node seats.js <W> <H> <fit> out.png
const start = require('/tmp/claude-0/s/994539699558/scratchpad/paper/kit/host.js'), fs = require('fs');
const [, , W0, H0, fit0, out] = process.argv, W = +W0, H = +H0, fit = +fit0;
const src = fs.readFileSync('/tmp/claude-0/s/994539699558/scratchpad/wt-first/js/scene.js', 'utf8'), SEATS = eval('(' + src.match(/const SEATS = (\{[\s\S]*?\n  \});/)[1] + ')');
const SC = { you: 1.25, common: 1, peeper: .62, redeye: .92, bullfrog: 1.42, dart: .7, surinam: 1.12 }, PLUMP = { bullfrog: .72, surinam: .86 };
const PIC = { common: ['common0', 'common2', 'common0', 'common1', 'common3'], peeper: ['peeper0', 'peeper1', 'peeper2', 'peeper1', 'peeper0'], redeye: ['redeye0', 'redeye0', 'redeye2', 'redeye0'], bullfrog: ['bull0', 'bull0', 'bull0'], dart: ['dart0', 'dart1', 'dart2', 'dart0'], surinam: ['surinam0', 'surinam0', 'surinam0'] };
(async () => { const { KIT, POND } = await start([]), N = start.N, d = 2, c = N.createCanvas(W * d, H * d), g = c.getContext('2d'); g.scale(d, d); const t0 = Date.now();
  const U = Math.min(W, H * 1.15), hz = H / W > 1.25 ? .6 : .55, room = W > 640 ? 40 : 40, wy = v => H * (hz + (1 - hz) * (.05 + .9 * v));
  KIT.ground(g, 0, 0, W, hz * H, 'evening'); const T = POND.use('evening'); g.fillStyle = '#10262e'; g.fillRect(0, 0, W, hz * H); KIT.ground(g, 0, hz * H, W, H - hz * H, 'evening');
  const list = []; for (const id in PIC) SEATS[id].forEach(([u, v], i) => list.push({ id, pic: PIC[id][i % PIC[id].length], x: u * (W - room), y: wy(v), v, size: U * .2 * (.4 + .5 * v) * SC[id] * (PLUMP[id] || .92) }));
  list.push({ id: 'you', pic: 'you', x: W / 2, y: wy(.7), v: .7, size: U * .172 * 1.25, hero: 1 }); list.sort((a, b) => a.v - b.v);
  for (const q of list) { const r = q.size * (q.hero ? 1.06 : .98); if (q.id !== 'surinam') KIT.paint(g, 'pad', q.x, q.y - q.size * .03, r * 2, { seed: 3 + Math.round(q.x) % 7 }); const f = q.hero ? 1 : fit; KIT.paint(g, q.pic, q.x, q.y, 0, { k: q.size / 100 * f }); }
  fs.writeFileSync(out, c.toBuffer('image/png')); console.log(out, list.length, 'toads,', Date.now() - t0, 'ms', list.map(q => q.id + ' ' + q.size.toFixed(0)).join(' ')); })();
