/* writes the bake lists of the stage and the props of the sixteen plays, and things/pairs.data.json.   node lists.js, then bakeall.sh
   170 css px for a fly is the widest pond there is: so 1.7 dots for each unit at density 1 */
const start = require(__dirname + '/../../kit/host.js'), fs = require('fs'), dir = __dirname + '/../../bake/';
(async () => { const { KIT } = await start([]);
  const item = (id, unit, as) => { const T = KIT.of(id), fr = T.frames || [{}], all = fr.map(f => KIT.box(id, { bare: 1, ...f })), b = [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...all.map(q => q[i]))), b0 = KIT.box(id); return { id, px: +(unit * Math.max(b0[2] - b0[0], b0[3] - b0[1])).toFixed(3), as, arg: { bare: 1 } }; };
  const save = (name, L) => { fs.writeFileSync(dir + name + '.json', '[\n' + L.map(q => ' ' + JSON.stringify(q)).join(',\n') + '\n]\n'); console.log(name, L.length); };
  const all = Object.keys(KIT.THINGS).filter(id => id.startsWith('pair.') && id !== 'pair.sheet').sort();
  save('pairs', all.map(id => item(id, 1.7, id.slice(5)))); save('pairs-sheet', [item('pair.sheet', 1.7, 'sheet')]);
  fs.writeFileSync(__dirname + '/../../things/pairs.data.json', JSON.stringify({ about: 'The stage and the props of the sixteen plays (js/pairs.js). 100 units are one fly, (0, 0) of the sheet is where the two meet; how each of them lies is said at the head of things/pairs.js. They lie on a sheet of their own, so no light of the hour.', sheets: { props: 'pairs', stage: 'pairs-sheet' }, folds: { x: 1.5, y: 14 } }, null, 1) + '\n'); })();
