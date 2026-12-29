/* Writes two things for each of the five in things/planets-b.js:
     things/planet-<id>.data.json    what the engine has to know of its eyes and its moons (FACES)
     bake/planet-<id>.json           what goes on its sheet, and how large: all of it at 1.24 px for each of its units, as the Moon is
   node bake/planets-b-numbers.js, and planets-b-bake.sh does it by itself */
const fs = require('fs'), path = require('path'), at = (...f) => path.join(__dirname, ...f);
require('../kit/host')().then(({ KIT }) => {
  const B = globalThis.PLANETS_B, px = (id, k) => { const b = KIT.box(id); return Math.round(k * Math.max(b[2] - b[0], b[3] - b[1])); };
  for (const id of B.KINDS) { const own = Object.keys(KIT.THINGS).filter(n => n === 'planet.' + id || n.startsWith(`planet.${id}.`)), frames = {};
    for (const s of ['l', 'r']) frames[`planet.${id}.eye.${s}`] = ['shut', 'low', 'half']; frames[`planet.${id}.mouth`] = ['flat', 'oh'];
    fs.writeFileSync(at('../things', `planet-${id}.data.json`), JSON.stringify({ frames, ...B.FACES[id] }) + '\n');
    fs.writeFileSync(at(`planet-${id}.json`), '[\n' + own.map(n => ' ' + JSON.stringify({ id: n, px: px(n, 1.24) })).join(',\n') + '\n]\n'); }
  // in the small ones the bodies are nearly as large as they are to each other, but not quite: Saturn needs its room
  fs.writeFileSync(at('planet-small-b.json'), '[\n' + B.KINDS.map(id => ' ' + JSON.stringify({ id: 'planet.pick.' + id, px: { saturn: 92, jupiter: 86 }[id] || 78 })).join(',\n') + '\n]\n');
});
