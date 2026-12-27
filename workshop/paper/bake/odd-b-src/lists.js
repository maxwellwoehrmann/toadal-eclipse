/* writes the bake lists of the second half of the odd flies from the register, as odd-a-src does: one large and one small sheet each. All bare: the engine lays the shadow.   node lists.js
   near: 124 px for 100 units (space and star are ordinary fliers: 100, as the coats); density 1 and 2.   small: 40 px; density 2 and 3.   odd-b-helper: the bot that has come to help, its arm and its hand, large only */
const start = require(__dirname + '/../../kit/host.js'), fs = require('fs'), dir = __dirname + '/../../bake/';
(async () => { const { KIT } = await start([]), B = globalThis.ODDB;
  const item = (id, unit, as) => { const T = KIT.of(id), fr = T.frames || [{}], all = fr.map(f => KIT.box(id, { bare: 1, ...f })), b = [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...all.map(q => q[i]))), b0 = KIT.box(id); return { id, px: +(unit * Math.max(b0[2] - b0[0], b0[3] - b0[1])).toFixed(3), as, arg: { bare: 1 } }; };
  const save = (name, L) => { fs.writeFileSync(dir + name + '.json', '[\n' + L.map(q => ' ' + JSON.stringify(q)).join(',\n') + '\n]\n'); console.log(name, L.length); };
  for (const w of B.WHO) for (const [sub, unit, tail] of [['', B.POSES[w] ? 1 : 1.24, ''], ['.far', 0.4, '-small']]) { const L = [...B.poses(w), ...(sub && w === 'space' ? ['hover'] : [])].map(p => item(`fly.${w}${sub}.${p}`, unit, p)); if (w === 'time') L.push(item(`fly.time${sub}.hand`, unit, 'hand')); save('odd-b-' + w + tail, L); }
  save('odd-b-helper', [item('fly.bot.help', 1.24, 'help'), item('fly.bot.off', 1.24, 'off'), item('fly.bot.tube', 1.24, 'tube'), item('fly.bot.hand', 1.24, 'hand')]);
})();
