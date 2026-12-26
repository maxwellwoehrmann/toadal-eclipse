/* is my cut of the approved poses the same as the approved one, in the two approved coats? */
const start = require(__dirname + '/../../kit/host.js'), N = start.N;
(async () => { const { KIT } = await start([]), K = globalThis.FLYKIT; let bad = 0;
  const pairs = [['arms', 'F', 'arms'], ['side', 'F', 'right'], ['up', 'F', 'up'], ['back', 'F', 'back'], ['walk', 'F', 'sit'], ['mite0', 'G', 'arms'], ['mite1', 'G', 'right'], ['mite2', 'G', 'up'], ['mite3', 'G', 'hover'], ['mite4', 'G', 'left'], ['caught', 'F', 'caught'], ['leftover', 'F', 'leftover']];
  for (const [n, set, m] of pairs) for (const [cn, old] of [['grey', 'BLUE'], ['green', 'GREEN']]) for (const beat of n === 'leftover' ? [0] : [0, 1, 2]) for (const px of [25, 60, 125]) { const ds = [0, 1].map(mine => { const c = N.createCanvas(400, 400), g = c.getContext('2d'); g.scale(2, 2); const h = KIT.hand(g, { px, seed: 8 }).at(100, 100, px / 100, 0, { seed: 8, beat, flick: beat === 1 && n === 'walk' ? 1 : 0, hand: beat === 2 && n === 'walk' ? 1 : 0 });
        if (mine) K.lay(h, K[set][m], { coat: cn, sits: n === 'walk' || n === 'caught' || n === 'leftover' }); else if (n === 'walk' || n === 'caught' || n === 'leftover') globalThis.FLY[n](h, { coat: globalThis.FLYCOAT[old] }); else globalThis.fly(h, n, { coat: globalThis.FLYCOAT[old] }); return g.getImageData(0, 0, 400, 400).data; });
      let d = 0; for (let i = 0; i < ds[0].length; i++) if (Math.abs(ds[0][i] - ds[1][i]) > 1) d++; if (d) { bad++; console.log('differs', n, cn, beat, px, d); } }
  console.log(bad ? bad + ' differ' : 'all the same'); })();
