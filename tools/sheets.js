/* Takes the sheets the artists have baked into the game.

     node tools/sheets.js <paper folder> cast flies      these two families, or the newer version of them. All the others stay as they are
     node tools/sheets.js <paper folder>                 everything that has been baked
     ... --to <folder>                                   into another folder than the game, to try something out

   A family is what its files are called: cast is out/cast.json, and out/cast-L-you.json as well. The pictures go to sheets/, each with a few
   letters of its contents in its name, so that no browser ever lays an old sheet out by a new table. The table goes to js/sheet-table.js:

     sheets   name: [[file, density, width, height], the same for the large one]
     things   id: { in: its sheet, px: how long its longer side was baked, unit: how long one of its own units was, patch: 1 if every picture but
              the first is only what is different, names: what the pictures are called, points: places on it, at: [[x, y, w, h, ax, ay], ..] for
              each of the two sheets, one for each picture. px, unit and points are css pixels, at is dots, and ax, ay is where its (0, 0) is }
              If something is on two sheets, id is the larger one, and the smaller one is called id@its sheet
     fine     the file in sheets/ in which the same is said of the third sheet of the largest animals (FINE and finer). Only large sharp screens read it
     casts    what the game has to know of each animal
     data     everything else there is to know, by family

   js/sheets.js is what reads it. */
'use strict';
const fs = require('fs'),
  path = require('path'),
  { createHash } = require('crypto');
const args = process.argv.slice(2),
  to = args.includes('--to') ? path.resolve(args.splice(args.indexOf('--to'), 2)[1]) : path.join(__dirname, '..'),
  [from, ...families] = args,
  json = (...f) => JSON.parse(fs.readFileSync(path.join(from, ...f), 'utf8')),
  list = (dir, end) =>
    fs.existsSync(path.join(from, dir))
      ? fs
          .readdirSync(path.join(from, dir))
          .filter(f => f.endsWith(end))
          .map(f => f.slice(0, -end.length))
      : [];
if (!from) {
  console.log('node tools/sheets.js <paper folder> [families] [--to <folder>]');
  process.exit(1);
}
const mine = name => !families.length || families.some(k => name === k || name.startsWith(k + '-')),
  file = path.join(to, 'js', 'sheet-table.js'),
  folder = path.join(to, 'sheets');

(async () => {
  // what is there already, without whatever is being taken in again
  if (fs.existsSync(file)) require(file);
  const old = (globalThis.TE || {}).sheetTable || {},
    T = { sheets: {}, things: {}, casts: {}, data: {} },
    F = { sheets: {}, at: {} }, // whatever is finer than FINE, for large sharp screens only
    FINE = 3;
  if (old.fine) {
    const was = {};
    new Function('TE', fs.readFileSync(path.join(folder, old.fine), 'utf8'))({ sheets: { finer: q => Object.assign(was, q) } });
    for (const n in was.sheets) if (!mine(n)) F.sheets[n] = was.sheets[n];
    for (const id in was.at) if (F.sheets[old.things[id].in]) F.at[id] = was.at[id];
  }
  for (const n in old.sheets) if (!mine(n)) T.sheets[n] = old.sheets[n];
  for (const id in old.things) if (T.sheets[old.things[id].in]) T.things[id] = old.things[id];
  for (const id in old.casts) if (!families.length || !mine(old.casts[id].of)) T.casts[id] = old.casts[id];
  for (const n in old.data) if (!mine(n)) T.data[n] = old.data[n];

  // Only the drawing itself knows whether its pictures are whole or patches, so it has to be asked.
  const { KIT } = await require(path.resolve(from, 'kit', 'host.js'))(),
    facts = Object.assign({}, ...list('things', '.data.json').map(n => json('things', n + '.data.json').frames || {}));
  for (const name of list('out', '.json').filter(mine)) {
    fs.mkdirSync(folder, { recursive: true });
    const baked = json('out', name + '.json'),
      wanted = fs.existsSync(path.join(from, 'bake', name + '.json')) ? json('bake', name + '.json') : [];
    const rows = baked.densities.map(d => {
      const { file, w, h } = baked.sheets[d],
        dots = fs.readFileSync(path.join(from, 'out', file)),
        as = `${name}-${d}.${createHash('sha1').update(dots).digest('hex').slice(0, 6)}.webp`;
      fs.writeFileSync(path.join(folder, as), dots);
      return [as, d, w, h];
    });
    const coarse = baked.densities.filter(d => d <= FINE),
      finer = baked.densities.find(d => d > FINE);
    T.sheets[name] = rows.slice(0, coarse.length);
    if (finer) F.sheets[name] = rows[coarse.length];
    for (const [as, q] of Object.entries(baked.things)) {
      // It is called what it is called in the lists, unless the same thing has been baked twice, in two ways.
      const row = wanted.find(r => (r.as || r.id) === as) || { id: as },
        id = wanted.filter(r => r.id === row.id).length > 1 ? as : row.id,
        thing = KIT.THINGS[row.id];
      const it = {
        in: name,
        px: q.px,
        unit: q.unit,
        ...((row.patch || (thing && thing.patch)) && q.at[baked.densities[0]].length > 1 ? { patch: 1 } : {}),
        ...(facts[row.id] ? { names: facts[row.id] } : {}),
        ...(q.points ? { points: q.points } : {}),
        at: coarse.map(d => q.at[d])
      };
      if (finer) F.at[id] = q.at[finer]; // nobody who has a third one is on two sheets
      const [large, small] = T.things[id] && T.things[id].px > it.px ? [T.things[id], it] : [it, T.things[id]];
      T.things[id] = large;
      if (small) T.things[id + '@' + small.in] = small;
    }
  }
  // There are notes in between, for whoever reads it. The game does not.
  const note = v => typeof v === 'string' && v.split(' ').length > 3,
    plain = v =>
      Array.isArray(v)
        ? v.map(plain)
        : v && typeof v === 'object'
          ? Object.fromEntries(
              Object.entries(v)
                .filter(([, q]) => !note(q))
                .map(([k, q]) => [k, plain(q)])
            )
          : v;
  for (const n of list('things', '.data.json').filter(mine)) {
    const { kinds = {}, frames, ...rest } = plain(json('things', n + '.data.json'));
    for (const id in kinds) T.casts[id] = { of: n, ...kinds[id] };
    if (Object.keys(rest).length) T.data[n] = rest;
  }

  const rows = o =>
    Object.entries(o)
      .map(([k, v]) => `\n    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
      .join(',') + (Object.keys(o).length ? '\n  ' : '');
  if (Object.keys(F.sheets).length) {
    const text = `/* Where everything lies on the finest sheets. Written by tools/sheets.js, read by js/sheets.js on large sharp screens. */\nTE.sheets.finer(${JSON.stringify(F)});\n`;
    T.fine = `fine.${createHash('sha1').update(text).digest('hex').slice(0, 6)}.js`;
    fs.writeFileSync(path.join(folder, T.fine), text);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    `/* Toadal Eclipse: where every picture lies on its sheet. Written by tools/sheets.js, which also says how to read it. */
(typeof window !== 'undefined' ? window : globalThis).TE = Object.assign((typeof window !== 'undefined' ? window : globalThis).TE || {}, {
  sheetTable: {${Object.entries(T)
    .map(([k, o]) => `\n  "${k}": ${typeof o === 'string' ? JSON.stringify(o) : `{${rows(o)}}`}`)
    .join(',')}
  }
});
`
  );
  // nobody else needs what was there before
  const used = new Set([...Object.values(T.sheets).flatMap(q => q.map(s => s[0])), ...Object.values(F.sheets).map(s => s[0]), T.fine]);
  if (fs.existsSync(folder)) for (const f of fs.readdirSync(folder)) if (/\.webp$|^fine\..*\.js$/.test(f) && !used.has(f)) fs.unlinkSync(path.join(folder, f));
  const size = q => fs.statSync(path.join(folder, q[0])).size,
    kb = i => Math.round(Object.values(T.sheets).reduce((a, q) => a + size(q[Math.min(i, q.length - 1)]), 0) / 1024);
  console.log(
    `${Object.keys(T.sheets).length} sheets, ${Object.keys(T.things).length} things, ${Object.keys(T.casts).length} animals. ` +
      `${kb(0)} KB for a telephone, ${kb(1)} KB for a large sharp screen and ${Math.round(Object.values(F.sheets).reduce((a, q) => a + size(q), 0) / 1024)} KB of finest ones for the largest, and ${Math.round(fs.statSync(file).size / 1024)} KB of table`
  );
  process.exit(0);
})().catch(e => {
  console.log(e.stack);
  process.exit(1);
});
