/* writes the bake lists of what happens in the sky, from the register, and things/swarms.data.json.   node lists.js, then bakeall.sh */
const start = require(__dirname + '/../../kit/host.js'), fs = require('fs'), dir = __dirname + '/../../bake/';
(async () => { const { KIT } = await start([]);
  const item = (id, unit, as) => { const T = KIT.of(id), fr = T.frames || [{}], all = fr.map(f => KIT.box(id, { bare: 1, ...f })), b = [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...all.map(q => q[i]))), b0 = KIT.box(id); return { id, px: +(unit * Math.max(b0[2] - b0[0], b0[3] - b0[1])).toFixed(3), as, arg: { bare: 1 } }; };
  const save = (name, L) => { fs.writeFileSync(dir + name + '.json', '[\n' + L.map(q => ' ' + JSON.stringify(q)).join(',\n') + '\n]\n'); console.log(name, L.length); };
  save('swarms', [item('midge.one', 1.2, 'midge'), item('fly.midges.arms', 0.6, 'mouthful'), item('midges.mirror', 1.4, 'mirror')]);
  save('swarms-wide', [item('midges.wide', 1.84, 'sheets'), item('midges.steeple.wide', 1.84, 'steeple')]); save('swarms-tall', [item('midges.tall', 1.6, 'sheets'), item('midges.steeple.tall', 1.6, 'steeple')]);
  for (const [sub, unit, tail] of [['', 1, ''], ['.far', 0.4, '-small']]) save('swarms-ace' + tail, ['right', 'left', 'caught'].map(p => item(`fly.ace${sub}.${p}`, unit, p)));
  const points = { right: KIT.of('fly.ace.right').points, left: KIT.of('fly.ace.left').points };
  const d = { about: 'What happens in the sky. The columns: 100 units are a fifth of the measure of the pond (U), (0, 0) is the middle of the foot; the sheets are laid down from the back (frame 0) to the front (2) and slide past each other. No light of the hour on any of it: this is the light of that hour.',
    who: ['ace', 'midges'], also: { ace2: 'ace' }, heights: { wide: 250, tall: 560 }, sheets: { small: 'swarms', wide: 'swarms-wide', tall: 'swarms-tall', ace: 'swarms-ace', 'ace.small': 'swarms-ace-small' },
    midge: { frame: 'tone * 10 + turn * 2 + wings', tones: 3, turns: 5, units: 20 }, steps: { ace: { of: ['right', 'left'], play: [0], perSecond: 1 }, frame: 'look * 3 + beat' }, points: { ace: points } };
  fs.writeFileSync(__dirname + '/../../things/swarms.data.json', JSON.stringify(d, null, 1) + '\n'); })();
