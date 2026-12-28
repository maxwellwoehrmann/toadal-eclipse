/* Writes what the engine has to know of the eyes of the five Moons (FACES in things/moon.js) into things/moon.data.json.      node bake/moon-numbers.js, and moon-bake.sh does it by itself */
const fs = require('fs'), path = require('path'), file = path.join(__dirname, '../things/moon.data.json');
require('../kit/host')().then(() => {
  const M = globalThis.MOONS, q = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of M.KINDS) for (const s of ['l', 'r']) q.frames[`moon.${k}.eye.${s}`] = ['shut', 'low', 'half'];
  q.faces = M.FACES;
  fs.writeFileSync(file, JSON.stringify(q) + '\n');
});
