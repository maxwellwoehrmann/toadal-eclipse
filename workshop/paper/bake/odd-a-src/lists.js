/* writes the bake lists of the odd flies from the register: one large and one small sheet for each fly, as the ordinary coats have them, for an odd one comes alone (or with its partner) and nobody should load eight.   node lists.js
   near: 124 px for 100 units (99 on a wide screen, 170 in a pair), the dragon 148, for it grows by half; density 1 and 2.   small: 40 px (the dragon 55); density 2 and 3. All bare: the engine lays the shadow */
const start = require(__dirname + '/../../kit/host.js'), fs = require('fs'), dir = __dirname + '/../../bake/';
(async () => { const { KIT } = await start([]), O = globalThis.ODDA;
  const item = (id, unit, as) => { const T = KIT.of(id), fr = T.frames || [{}], all = fr.map(f => KIT.box(id, { bare: 1, ...f })), b = [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...all.map(q => q[i]))), b0 = KIT.box(id); return { id, px: +(unit * Math.max(b0[2] - b0[0], b0[3] - b0[1])).toFixed(3), as, arg: { bare: 1 } }; };
  const save = (name, L) => { fs.writeFileSync(dir + name + '.json', '[\n' + L.map(q => ' ' + JSON.stringify(q)).join(',\n') + '\n]\n'); console.log(name, L.length); };
  for (const w of O.WHO) for (const [sub, unit, tail] of [['', w === 'dragon' ? 1.48 : 1.24, ''], ['.far', w === 'dragon' ? 0.55 : 0.4, '-small']]) { const L = ['arms', 'right', 'left', 'caught'].map(p => item(`fly.${w}${sub}.${p}`, unit, p));
    if (w === 'dragon') for (const t of ['down', 'back', 'fore']) L.push(item(`fly.dragon${sub}.tail.${t}`, unit, 'tail.' + t)); if (w === 'crane') L.push(item(`fly.crane${sub}.hook`, unit, 'hook')); save('odd-a-' + w + tail, L); }
})();
