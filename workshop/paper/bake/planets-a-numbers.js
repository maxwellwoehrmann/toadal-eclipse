/* Writes what the engine has to know of Venus, Mars, Mercury and the Sun (PLANETS_A.FACES in things/planets-a.js) into things/planet-<id>.data.json, and what is pressed, and how large, into
   bake/planet-<id>.json and bake/planet-small-a.json: everything 1.24 px for one of its units, like the Moon.      node bake/planets-a-numbers.js, and planets-a-bake.sh does it by itself */
const fs = require('fs'), path = require('path'), UNIT = 1.24, to = (f, q) => fs.writeFileSync(path.join(__dirname, f), q);
require('../kit/host')().then(({ KIT }) => {
  const P = globalThis.PLANETS_A, px = id => { const b = KIT.box(id); return Math.round(Math.max(b[2] - b[0], b[3] - b[1]) * UNIT); }, list = q => '[\n' + q.map(r => ' ' + JSON.stringify(r)).join(',\n') + '\n]\n', lids = ['shut', 'low', 'half'];
  for (const k of P.KINDS) {
    const { moons, ...face } = P.FACES[k], id = 'planet.' + k;
    to(`../things/planet-${k}.data.json`, JSON.stringify({ about: 'Parcel planets, first half. 100 units are the radius of the Moon. Numbers as in FACES in moon.js; moons: see planets-a.js.', frames: { [id + '.eye.l']: lids, [id + '.eye.r']: lids, [id + '.mouth']: ['flat', 'oh'] }, ...face, ...(moons ? { moons: moons.map(({ near, ...m }) => m) } : {}) }) + '\n');
    to(`planet-${k}.json`, list([id, id + '.eye.l', id + '.eye.r', id + '.mouth', id + '.over', id + '.back', id + '.moon.1', id + '.moon.2'].filter(n => KIT.THINGS[n]).map(n => ({ id: n, px: px(n) }))));
  }
  to('planet-small-a.json', list(P.KINDS.map(k => ({ id: 'planet.pick.' + k, px: 84 }))));
});
