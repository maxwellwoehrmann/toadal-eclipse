/* seven small plays in the approved pond, eight pictures each, painted in exactly the order of how.order (things/fx.data.json):
     1 water   2 behind   3 the animals, he among them   4 hits   5 the tongue and what it holds   6 air
   a catch and an odd one on a wide page; the same two off his own head on a telephone, with the star a finger makes (r 40); somebody falls in; a burp; a coronation.
   node proof3.js [rows, 1 to 7]: only these, into the folder LOOK or paper/tmp, to look at */
const { open, label, save, N, P } = require('./stage.js'), fs = require('fs');
(async () => { const Z = await open(), { KIT } = Z, FK = globalThis.FLYKIT, F = globalThis.FLY, CW = 300, BAR = 22, want = process.argv[2] ? process.argv[2].split(',').map(Number) : null, rows = [], ms = t => (t < 1000 ? t + ' ms' : (t / 1000).toFixed(1) + ' s');
  // the caught one in any coat, on the approved tongue
  for (const c of ['grey', 'gold']) { F['caught.' + c] = h => FK.lay(h, FK.F.caught, { coat: c, sits: 1 }); F['caught.' + c].stuck = F.caught.stuck; }
  // a row: times in ms, picture(g, V, X, t) paints one. X goes on in steps of a sixtieth, as in the game
  const row = (n, name, box, U, h, times, begin, picture, seed) => { if (want && !want.includes(n)) return; const V = Z.view({ U, box: [...box, box[2] * h / (CW - 2)], S: (CW - 2) / box[2] }), X = Z.play(V, { random: Z.dice(seed) }), tiles = []; let now = 0, last = 0; const all = begin(V, X) || {};
    for (const t of times) { if (t !== 'before') { while (now < t - 0.01) { const dt = Math.min(1000 / 60, t - now); now += dt; if (all.each) all.each(now, last); X.step(dt / 1000); last = now; } } const [c, g] = Z.sheet(V.W, V.H); g.imageSmoothingQuality = 'high'; const css = fn => { g.save(); V.to(g); fn(g); g.restore(); }; picture({ g, V, X, t, all, css, lay: l => l && g.drawImage(l, 0, 0) }); tiles.push([c, t]); }
    rows.push([n, name, h, tiles]); };

  /* 1, 2: a catch on a wide page */
  const wide = (V, gold) => ({ base: Z.water(V), others: Z.others(V), open: Z.him(V, { open: 1, part: Z.UNDER }), out: Z.tongue(V, { ...Z.SCENE.CATCH, fly: gold ? 'caught.gold' : 'caught.grey' }), home: Z.him(V, { open: 1, tongue: { home: 1, fly: gold ? 'caught.gold' : 'caught.grey', flyk: 0.5 } }), shut: Z.him(V, { open: 0, sunk: 1, part: [...Z.UNDER] }), left: Z.him(V, { open: 0, sunk: 1, part: ['head', 'eyes', 'slit'] }), rest: Z.him(V, { open: 0, sunk: 1, part: ['back', 'belly', 'arms', 'jaw'] }) });
  const lick = gold => ({ g, X, t, all, css, lay }) => { lay(all.base); css(X.water); css(X.behind); lay(all.others);
    if (t < 250) { lay(all.open); css(X.hits); lay(all.out); } else if (t < 400) { lay(all.home); css(X.hits); } else { lay(all.rest); lay(all.wings); lay(all.left); css(X.hits); } css(X.air); };
  const wings = (V, coat) => V.layer(h => { const y = h.at(...Z.SCENE.YOU, 0, { seed: 21 }); FK.lay(y.at(2, -61.4, 1), FK.F.leftover, { coat, sits: 1 }); });
  const T1 = [4, 21, 40, 62, 110, 180, 300, 520];
  for (const [n, name, gold] of [[1, 'a catch', 0], [2, 'an odd one', 1]]) row(n, name, [236, 96, 430], 840, 384, T1, (V, X) => { const [x, y] = Z.spot(V, 37.6, -211), r = gold ? 116 : 106; X.hit(x, y, r, gold); if (gold) X.burst(x, y, 18, ['gold', 'cream', 'mint'], 1.1, 1.5, { r, back: 1 }); else X.caught(x, y, 716 * V.k); return { ...wide(V, gold), wings: wings(V, gold ? 'gold' : 'grey') }; }, lick(gold), gold ? 23 : 11);

  /* 3, 4: off his own head, on a telephone, r 40. Four in ten of the sitting flies sit on somebody's head, and in the first minutes his is the only one there is. With the strokes in front of him there were tusks in his open mouth */
  const ROAD = { path: [[-4, -14], [-2, -36], [1, -58], [2.5, -80], [0, -98], [-3, -113], [0, -126], [8, -136]], width: [80, 45, 31, 23, 19, 19, 23, 29], rise: 6 };
  for (const [n, name, gold] of [[3, 'off his own head, on a telephone', 0], [4, 'an odd one, off his own head', 1]]) row(n, name, [78, 140, 228], 390, 300, T1, (V, X) => { const coat = gold ? 'gold' : 'grey', [x, y] = Z.spot(V, 3, -136); X.hit(x, y, 40, gold); if (gold) X.burst(x, y, 18, ['gold', 'cream', 'mint'], 1.1, 1.5, { r: 40, back: 1 }); else X.caught(x, y, 716 * V.k);
      const small = k => (h => FK.lay(h.at(2, -136, k, -8, { seed: 8 }), FK.G.caught, { coat, small: 1, sits: 1 })); return { ...wide(V, gold), out: Z.tongue(V, ROAD, small(0.42)), wings: wings(V, coat) }; }, lick(gold), gold ? 5 : 3);

  /* 5: somebody falls in, and the crown stands round him */
  row(5, 'somebody falls in', [500, 505, 312], 840, 290, ['before', 50, 130, 240, 420, 620, 900, 2300], (V, X) => { const but = ['bull0', 'bull1', 'redeye2'], at = [668, 700], bull = (y, k, rot, wl) => V.layer(h => { const q = () => globalThis.FAMILY.bull0(h.at(at[0], y, k, rot, { seed: 9 }), {}); if (!wl) return q(); h.on(h.path([[0, 0], [840, 0], [840, wl], [0, wl]].map(p => h.T(p))), q); });
      return { at, base: Z.water(V, but), others: Z.others(V, ['you', ...but]), air: bull(650, 0.68, -14), half: bull(752, 0.68, -6, at[1] + 2), swims: V.layer(h => { globalThis.FAMILY.bull1(h.at(at[0], at[1] + 2, 0.72, 0, { seed: 6 }), {}); }), each(now) { if (!this.in) { this.in = 1; this.crown = X.splash(...at, 128); this.crown.hold = 1; } if (now > 1700 && !this.out) { this.out = 1; X.ripple(at[0], at[1] + 6, 62); } } }; },
    ({ X, t, all, css, lay }) => { lay(all.base); css(X.water); css(X.behind); lay(all.others); const q = all.crown && X.S.crowns.includes(all.crown) ? all.crown : null; if (q) css(g => X.wall(g, q, 'back')); if (t === 'before') lay(all.air); else if (t === 50) lay(all.half); else if (t > 2000) lay(all.swims); if (q) css(g => X.wall(g, q, 'front')); css(X.hits); css(X.air); }, 7);

  /* 6: a burp */
  row(6, 'a burp', [214, 356, 400], 840, 296, [50, 160, 300, 450, 600, 800, 1000, 1300], (V, X) => { const [x, y] = Z.spot(V, 0, -60); X.burp(x, y, 1.9 * V.k); return { base: Z.water(V), others: Z.others(V), open: Z.him(V, { open: 0.6, eyes: 'bored' }), shut: Z.him(V, { open: 0, eyes: 'bored' }) }; }, ({ X, t, all, css, lay }) => { lay(all.base); css(X.water); css(X.behind); lay(all.others); lay(t < 700 ? all.open : all.shut); css(X.hits); css(X.air); }, 4);

  /* 7: a coronation */
  row(7, 'a coronation', [506, 318, 212], 840, 296, ['before', 30, 90, 170, 270, 460, 700, 1000], (V, X) => { const x = 611, y = 412, k = 0.37, w = 51.5 * k * 2 * 0.98, crown = (dy, rot) => V.layer(h => KIT.THINGS.crown.draw(h.at(x, y + dy, k * 1.9 * 0.55, rot, { seed: 7, px: 60 }), {})); return { base: Z.water(V), others: Z.others(V), up: crown(-34, 9), on: crown(0, 5), each(now) { const at = [x * V.k, y * V.k]; if (!this.a) { this.a = 1; X.crowned(...at, 40); } if (now > 400 && !this.b) { this.b = 1; X.shine(...at, 40, 5); } if (now > 560 && !this.c) { this.c = 1; X.note(652, 442, 13, 1); } } }; },
    ({ X, t, all, css, lay }) => { lay(all.base); css(X.water); css(X.behind); lay(all.others); lay(t === 'before' ? all.up : all.on); css(X.hits); css(X.air); }, 12);

  const H = rows.reduce((a, r) => a + r[2] + BAR, 0), c = N.createCanvas(CW * 8, H), g = c.getContext('2d'); g.fillStyle = '#0c181b'; g.fillRect(0, 0, c.width, c.height); let y = 0; for (const [, name, h, tiles] of rows) { tiles.forEach(([t, at], i) => { g.drawImage(t, i * CW, y + BAR); label(g, i * CW + 5, y + 15, (i ? '' : name + '     ') + (at === 'before' ? at : ms(at))); }); y += h + BAR; }
  if (want) { const f = (process.env.LOOK || P + 'tmp') + '/fx-3-rows.png'; fs.mkdirSync(require('path').dirname(f), { recursive: true }); fs.writeFileSync(f, c.toBuffer('image/png')); console.log(f, c.width, c.height); } else save(c, 'fx-3'); })();
