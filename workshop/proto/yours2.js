// The owner's own pond, by the rules alone, in the live version and in the new one. Nothing leaves this machine. node yours2.js <folder>
const path = require('path'), fs = require('fs'), dir = path.resolve(process.argv[2]); for (const f of ['format', 'data', 'text', 'core']) require(dir + '/js/' + f + '.js');
const { TE } = globalThis, X = TE.data, raw = fs.readFileSync(__dirname + '/../yours.save', 'utf8'); let s; try { s = TE.loadText ? TE.loadText(raw) : JSON.parse(raw); } catch (e) { s = null; }
const pick = Object.keys(TE).filter(k => /load|parse|save|unpack/i.test(k)); console.log('tools', pick.join(' '));
const st = s || JSON.parse(raw), g = TE.createGame(st, 0), S = g.state, D = g.recalc();
console.log(JSON.stringify({ secs: Math.round(S.life.secs / 60) + ' min', metas: S.life.metas, moons: S.life.moons || S.flags.eaten || S.moons, pond: S.pond, body: S.body, king: S.run.king, queen: S.run.queen, court: S.run.court, upLog: S.up.log, upStork: S.up.stork, runMin: Math.round(S.run.secs / 60), ripe: g.ripe ? +g.ripe().toFixed(3) : null, perSec: D.perSec, click: D.click, all: D.all, spawnNow: D.spawnNow, marks: S.run.marks, reach: D.reach, worn: S.worn, toads: D.total }));
