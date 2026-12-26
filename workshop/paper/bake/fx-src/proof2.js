/* proof fx-2: the pressed sheet itself, whole, as it lies in out/fx-2.webp, on three grounds in turn.   node proof2.js */
const { open, label, save, N } = require('./stage.js');
(async () => { const { KIT, sheets, table } = await open(), s = sheets[2], k = 2000 / s.width, h = Math.ceil(s.height * k), c = N.createCanvas(2000, h + 22), g = c.getContext('2d'); g.fillStyle = '#0c181b'; g.fillRect(0, 0, 2000, h + 22); label(g, 6, 15, table.sheets[2].file + ', ' + Object.keys(table.things).length + ' things, ' + Object.values(table.things).reduce((a, t) => a + t.at[2].length, 0) + ' pictures; evening, day, night');
  ['evening', 'day', 'night'].forEach((l, i) => KIT.ground(g, i * 667, 22, 667, h, l)); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 22, 2000, h); save(c, 'fx-2'); })();
