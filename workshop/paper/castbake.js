/* CASTBAKE: writes the lists for kit/bake.js, bakes the sheets and writes what the engine has to know.
     node castbake.js wood cane --key kin-wood-cane          all sets of these kinds          --only L   one set (L, P, F, H)          --dry   lists and data, no baking          --with a.js
   Out comes:
     bake/<key>.json              P, F, H and whatever stands in the list "extra" of the kind, for the usual command (density 1,2)          ->  out/<key>-1.webp  -2.webp  <key>.json
     bake/<key>-L-<kind>.json     the big one, density 2,3 (253 and 380 dots for 100 units)                                                 ->  out/<key>-L-<kind>-2.webp  -3.webp  .json      loaded only while one plays as it
     things/<key>.data.json       kinds.<kind>: table, outlines, places (cast.js, CAST.about); frames.<thing>: the names of its frames in their order. Whatever else stands in that file stays
   Sizes: L 1.265 css px a unit. P 1.25 x 0.72 x table.wide for 100 units. F table.farwide css px for the whole animal (50), baked half as large again, for telephones with three dots a px. H 44 px
   Quality 80 and 60, but 75 for the finest sheet of the big one: at 60 its paper is ironed out, and he is what one looks at all day                                                              */
const start = require('./kit/host'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const args = process.argv.slice(2), opt = {}, kinds = []; for (let i = 0; i < args.length; i++) { if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : 1; else kinds.push(args[i]); }
(async () => {
  const { KIT } = await start(opt.with ? String(opt.with).split(',') : []), CAST = globalThis.CAST, key = opt.key; if (!key || !kinds.length || kinds.some(k => !CAST.KINDS[k])) { console.log('node castbake.js wood cane --key kin-wood-cane      kinds: ' + Object.keys(CAST.KINDS).join(' ')); process.exit(1); }
  const longer = id => { const b = KIT.box(id); return Math.max(b[2] - b[0], b[3] - b[1]); }, r = v => Math.round(v * 100) / 100, small = [], runs = [], data = path.join(__dirname, 'things', key + '.data.json'), D = fs.existsSync(data) ? JSON.parse(fs.readFileSync(data, 'utf8')) : {}; D.kinds = {}; D.frames = {}; if (key === 'cast') D.acts = CAST.ACTS;
  for (const id of kinds) { const t = CAST.KINDS[id], S = CAST.SETS[id], about = CAST.about(id), wide = about.box[2] - about.box[0];
    D.kinds[id] = about; for (const set in S) for (const n in S[set]) D.frames[n] = S[set][n];
    const add = (list, set, k, as) => { for (const n in S[set] || {}) list.push({ id: n, px: r(typeof k === 'function' ? k(n) : k * longer(n)), as: as ? n.split('.').slice(2).join('.') : n }); };
    add(small, 'P', 1.25 * 0.72 * t.wide / 100); add(small, 'F', 1.5 * (t.farwide || 50) / wide); add(small, 'H', () => 44);
    // set F is baked half as large again as it is shown, so its shadows and edges have to be half as long again too
    { const z = (t.farwide || 50) / 100, set = { lift: r(1.5 * Math.pow(z, z < 1 ? 0.3 : 0.52)), thick: r(1.5 * Math.pow(z, z < 1 ? 0.2 : 0.42)) }; for (const q of small) { if (S.F[q.id]) q.set = set; if (S.H[q.id]) q.margin = 40; } } // margin: the box of a face is that of the resting one, and an open mouth reaches far below it
    for (const e of t.extra || []) small.push(typeof e === 'string' ? { id: e, px: r(1.265 * longer(e)) } : e);
    if (t.big) { const L = []; add(L, 'L', 1.265, 1); for (const e of t.parts || []) L.push({ id: e, px: r(1.265 * longer(e)), as: e.split('.').slice(2).join('.') }); runs.push([key + '-L-' + id, L, '2,3', 'L', '80,75']); } }
  runs.unshift([key, small, '1,2', 'PFH', '80,60']); fs.mkdirSync(path.join(__dirname, 'bake'), { recursive: true });
  for (const [name, list, dens, set, q] of runs) { const f = path.join(__dirname, 'bake', name + '.json'); fs.writeFileSync(f, '[\n' + list.map(q => '  ' + JSON.stringify(q)).join(',\n') + '\n]\n'); if (opt.dry || (opt.only && !set.includes(opt.only))) continue;
    console.log(execFileSync(process.execPath, [path.join(__dirname, 'kit/bake.js'), f, '--out', path.join(__dirname, 'out'), '--name', name, '--density', dens, '--q', q, ...(opt.with ? ['--with', opt.with] : [])], { encoding: 'utf8' }).trim()); }
  fs.writeFileSync(data, JSON.stringify(D)); console.log(data + ' ' + (fs.statSync(data).size / 1024).toFixed(1) + ' KB');
})().catch(e => { console.log('FAIL', e.stack.split('\n').slice(0, 5).join('\n')); process.exit(1); });
