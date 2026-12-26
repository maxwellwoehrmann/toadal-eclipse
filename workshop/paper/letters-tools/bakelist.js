// writes bake/letters.json: 100 units of the count are 68 px at density 1 (1.25 x the 54 px a figure is high on a wide page), the word behind it three quarters of that, the title 1.25 x 770 px long.
// The letters are baked without grain (arg.grain 0): see things/letters.js, lay()
const start = require('/tmp/claude-0/s/994539699558/scratchpad/paper/kit/host.js'), fs = require('fs');
(async () => { const { KIT } = await start([]), side = id => { const b = KIT.box(id); return Math.max(b[2] - b[0], b[3] - b[1]); }, at = (id, k, arg = { grain: 0 }) => ({ id, px: Math.round(side(id) * k * 100) / 100, ...(arg ? { arg } : {}) }), F = 0.68, L = [];
  for (const d of [...'0123456789', 'comma', 'point']) L.push(at('hud.count.' + d, F)); for (const d of '0123456789') L.push(at('hud.count.' + d + '.2', F)); for (const w of ['fly', 'flies', 'flies.bare']) L.push(at('hud.count.word.' + w, F * 0.75)); L.push(at('hud.count.word.dot', F * 0.75, null), at('hud.count.word.dot.far', F * 0.75, null));
  const T = 962 / side('title.sign'); L.push(at('title.sign', T), at('title.dot.moon', T, null), at('title.dot.eaten', T, null));
  fs.writeFileSync('/tmp/claude-0/s/994539699558/scratchpad/paper/bake/letters.json', '[\n' + L.map(q => ' ' + JSON.stringify(q)).join(',\n') + '\n]\n'); console.log(L.slice(-7).map(q => q.id + ' ' + q.px).join(', ')); })();
