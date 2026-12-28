/* A pond that is ready for its giga golden frog: node workshop/kit/golden.js
   It is g-the-giants, nine Moons later, with 142 golden toads and the harvest Moon in the sky, and is written to saves/g-golden.save. */
'use strict';
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, 'saves', f + '.save');
for (const f of ['format', 'data', 'text', 'rares', 'core']) require(path.join(__dirname, '..', '..', 'js', f + '.js'));
const { TE } = globalThis, S = TE.loadText(fs.readFileSync(at('g-the-giants'), 'utf8').trim());
S.life.eclipses = 9;
S.golden = 142;
S.gild = { lv: 0, m: 0 };
S.moonType = 'harvest';
S.flags.moonless = 0;
S.marks.moon = 1;
fs.writeFileSync(at('g-golden'), TE.saveText(S));
const g = TE.loadText(fs.readFileSync(at('g-golden'), 'utf8'));
console.log(`${g.golden} golden toads, ${g.life.eclipses} Moons, ${g.moonType}`);
