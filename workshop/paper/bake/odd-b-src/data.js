/* writes things/odd-b.data.json: what the engine needs to know, taken from the register so that it cannot be wrong.   node data.js */
const start = require(__dirname + '/../../kit/host.js'), fs = require('fs');
(async () => { const { KIT } = await start([]), B = globalThis.ODDB, points = {}; for (const w of B.WHO) { points[w] = {}; for (const p of B.poses(w)) { const q = KIT.of(`fly.${w}.${p}`).points; if (q && Object.keys(q).length) points[w][p] = q; } }
  points.bot.help = KIT.of('fly.bot.help').points;
  const d = { about: 'Odd flies, second half. Units: 100 = from wing tip to wing tip = the argument size of drawFly; (0, 0) is the middle of the body in every pose and is where touch and the ring go; between the feet for sit and sitl. Angles in degrees, clockwise.',
    who: B.WHO, types: Object.fromEntries(B.WHO.map(w => [w, w])),
    sheets: { near: 'odd-b-<who>', small: 'odd-b-<who>-small', helper: 'odd-b-helper', unit: { near: 1.24, small: 0.4, space: { near: 1, small: 0.4 }, star: { near: 1, small: 0.4 } }, density: { near: [1, 2], small: [2, 3] } },
    poses: { all: 'arms, right, left, caught', space: B.POSES.space, star: B.POSES.star },
    beats: { frames: [0, 1, 2], names: ['level', 'up', 'down'], play: [0, 1, 0, 2], perSecond: 30 },
    steps: { bot: { of: ['arms', 'right', 'left', 'help'], play: [0, 0, 0, 1], perSecond: 4 }, dance: { of: ['arms', 'right', 'left'], play: [0, 1, 2], perSecond: 5 }, frame: 'step * 3 + beat' },
    hands: { thing: 'hand', frames: ['the short one', 'the long one'], at: 'hub', turn: 'they go much too fast: the long one 7 radians a second, the short one a ninth of that; caught, they stand still' },
    helper: { body: 'help', empty: 'off', tube: 'three lengths, frame 0 the thickest, each 100 long from (0, 0) to the right: stretch them to a third of the way', hand: 'over the end of the last one, fingers pointing on', from: 'points.bot.help.arm' },
    points, use: { 'fly.guide': 'arms, beat 0, from the near sheet at 51 css px', 'fly.guide.unknown': 'the same, only its shape (source-in), and no face', pill: 'arms from the small sheet at 22 to 28 css px', 'web, susan': 'caught (22, 57 css px)' },
    wear: { odd: 'gold is only on the crown of the lord' } };
  fs.writeFileSync(__dirname + '/../../things/odd-b.data.json', JSON.stringify(d, null, 1) + '\n'); console.log('odd-b.data.json', JSON.stringify(d).length); })();
