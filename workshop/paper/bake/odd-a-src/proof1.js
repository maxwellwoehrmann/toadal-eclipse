/* all eight at 170, 66 and 34 px at the four hours, from the baked sheets */
const S = require('./stage.js'), { N, drawOdd, place, label, WHO } = S;
(async () => { const hours = ['dawn', 'day', 'evening', 'night'], W = 1480, H = 330, c = N.createCanvas(W, H * 4), g = c.getContext('2d'), P = [['arms', 'right', 'left', 'arms', 'left', 'right', 'arms', 'right'], ['left', 'arms', 'arms', 'right', 'arms', 'left', 'right', 'left'], ['right', 'left', 'right', 'left', 'right', 'arms', 'left', 'arms'], ['arms', 'right', 'left', 'arms', 'left', 'right', 'arms', 'left']];
  for (let r = 0; r < 4; r++) { const light = hours[r], y0 = r * H, bg = await place(light, 1.78); g.save(); g.beginPath(); g.rect(0, y0, W, H); g.clip(); g.drawImage(bg, 0, 60, W, H, 0, y0, W, H);
    for (let i = 0; i < 8; i++) { const w = WHO[i], x = 96 + i * 184, p = P[r][i], big = w === 'dragon' ? 118 : 170; await drawOdd(g, w, p, i % 3, [0, 1, 2][(i + r) % 3], x, y0 + (w === 'dragon' ? 84 : 112), big, { light, rot: [0.05, -0.04, 0.06, 0, -0.03, 0.05, -0.06, 0.03][i] });
      await drawOdd(g, w, ['right', 'arms', 'left'][(i + r) % 3], (i + 1) % 3, 0, x - 36, y0 + 262, w === 'dragon' ? 58 : 66, { light, rot: 0.08 }); await drawOdd(g, w, 'arms', 0, 0, x + 26, y0 + 250, 34, { light }); await drawOdd(g, w, i % 2 ? 'left' : 'right', 1, 1, x + 62, y0 + 286, 34, { light, rot: -0.08 }); }
    g.restore(); label(g, 8, y0 + 14, light, light === 'day' ? '#14313a' : '#efdfae'); }
  S.proof(c, 'odd-a-1'); })();
