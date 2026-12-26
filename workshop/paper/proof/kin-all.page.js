/* The lookbook of all kinds on one picture: mouth shut, mouth open, tongue out. Drawn fresh out of the kit, everybody at the same scale.
     node proof/kin-all.page.js [out.jpg] [px for 100 units: 200]
   The Surinam toad has no tongue; she shows what she does instead */
const start = require('../kit/host'), path = require('path'), fs = require('fs');
(async () => {
  const { KIT, CAST } = await start([]), N = start.N, T = globalThis.TONGUE, out = path.resolve(process.argv[2] || path.join(__dirname, 'kin-all.jpg')), k = (+process.argv[3] || 200) / 100;
  (N.GlobalFonts ? N.GlobalFonts.registerFromPath(path.join(__dirname, '../out/letters-font.ttf'), 'Paper') : 0);
  // [id, name, width of the column, leaf]
  const ALL = [['you', 'You', 256, 1], ['common', 'Common toad', 250, 1], ['bullfrog', 'Bullfrog', 262, 1], ['redeye', 'Tree frog', 224, 1], ['peeper', 'Spring peeper', 222, 1], ['dart', 'Dart frog', 212, 1], ['surinam', 'Surinam toad', 268, 0]];
  const ROWS = [['Mouth shut', 200], ['Mouth open', 174], ['Tongue out', 288]], FOOT = 42;
  // the tongue of the two whose parcel has no whole picture of it yet: the big one's path at their own scale (proof/kin-peeper-dart.page.js)
  const PATH = [[0, 0], [3.5, -21], [9.7, -44.3], [11.5, -63.1], [11.2, -84.5], [5, -106.4], [-3.5, -128], [-6.4, -146], [-1.4, -163], [10.6, -176.4], [28, -184.6], [50.6, -189.6]], WIDE = [80, 44.6, 29.1, 22.7, 16.7, 16.2, 16.6, 17.6, 19, 22.4, 30, 36], Z = { peeper: 0.7, dart: 0.6 };
  const W = Math.round(ALL.reduce((s, a) => s + a[2], 0) * k), H = Math.round(ROWS.reduce((s, r) => s + r[1], 0) * k), c = N.createCanvas(W, H), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; KIT.ground(g, 0, 0, W, H, 'evening');
  const put = (id, arg, X, Y) => { const b = [-160, -240, 160, 60], s = KIT.sprite(KIT.THINGS[id + '.front'] ? id + '.front' : id, { k, px: 320 * k, dpr: 1, box: b, arg }); g.drawImage(s.canvas, Math.round(X - s.ax), Math.round(Y - s.ay)); };
  const lick = (id, X, Y) => { const z = Z[id], [rx, ry] = CAST.KINDS[id].mouth.root, arg = { open: 1, tongue: 0, eyes: 'half', gaze: [0.6, -1] }, m = CAST.run(id, KIT.hand(N.createCanvas(2, 2).getContext('2d'), { px: 50 }), arg); put(id, arg, X, Y);
    T.draw(KIT.hand(g, { px: 300 }).at(X, Y, k, 0, { seed: 21 }).at(rx, ry, z), { rim: m.rim.map(p => [(p[0] - rx) / z, (p[1] - ry) / z]), path: PATH, width: WIDE, rise: 13, fly: 'caught', flyk: 0.68 }); };
  let y = 0; ROWS.forEach(([say, high], r) => { let x = 0; ALL.forEach(([id, name, w, leaf]) => { const X = Math.round((x + w / 2 - (id === 'bullfrog' ? 3 : 0)) * k), Y = Math.round((y + high - FOOT) * k), t = CAST.KINDS[id] || {};
      if (leaf) KIT.paint(g, 'pad', X, Y + 4 * k, 1, { k, arg: { rx: t.pad || 98, ry: (t.pad || 98) * 0.2, ribs: 9, deep: 2 } });
      if (id === 'surinam') put(id, [{}, { gaze: [-1, 0], fold: 1, young: 'look' }, { young: 'wave' }][r], X, Y);
      else if (r < 2) put(id, r ? { open: 1, ...(id === 'bullfrog' ? { eyes: 'low' } : {}) } : {}, X, Y);
      else if (KIT.THINGS[id + '.catch']) put(id + '.catch', {}, X, Y); else lick(id, X, Y);
      if (!r) { g.fillStyle = '#efdfae'; g.textAlign = 'center'; g.font = Math.round(14 * k) + 'px Paper, "DejaVu Sans"'; g.fillText(name, X, Math.round(24 * k)); }
      x += w; }); y += high; });
  fs.writeFileSync(out, c.toBuffer('image/jpeg', 93)); console.log(out, W, H, Math.round(fs.statSync(out).size / 1024) + ' KB');
})();
