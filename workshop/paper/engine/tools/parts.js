// Which part of a toad is at each point, old and new, without a browser.   node parts.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const load = dir => {
  const cv = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) });
  const box = { console, Math, document: { createElement: cv }, location: { protocol: 'http:' }, screen: { width: 1000, height: 800 } }; box.window = box.globalThis = box; vm.createContext(box);
  for (const f of ['art', 'sheet-table', 'sheets', 'toads']) if (fs.existsSync(path.join(dir, 'js', f + '.js'))) vm.runInContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), box, { filename: f });
  const src = fs.readFileSync(path.join(dir, 'js/answers-you.js'), 'utf8'), a = src.indexOf('  const ODD = {'), from = a > 0 ? a : src.indexOf('  // What is at that point'), to = src.indexOf('  /* ---------- a face');
  box.partAt = vm.runInContext(`(() => { const { LOOKS, at: whereOn } = TE.toads; ${src.slice(from, to)}; return partAt; })()`, box);
  return box;
};
const A = load('/tmp/claude-0/s/994539699558/scratchpad/paper/engine/old'), B = load('/tmp/claude-0/s/994539699558/scratchpad/wt-paper');
let n = 0, bad = 0; const seen = {};
for (const id in A.TE.toads.LOOKS) for (let y = -140; y < 30; y += 1) for (let x = -90; x < 91; x += 1) for (const big of [1, 1.3]) { n++; let p, q; try { p = A.partAt(id, x, y, big); q = B.partAt(id, x, y, big); } catch (e) { console.log(id, e.message); break; } if (p.part !== q.part || p.side !== q.side) { bad++; const k = id + ' ' + p.part + ' > ' + q.part; seen[k] = seen[k] || []; if (seen[k].length < 4) seen[k].push([x, y, big]); } }
console.log(n, 'points,', bad, 'are not the same', JSON.stringify(seen, null, 1));
