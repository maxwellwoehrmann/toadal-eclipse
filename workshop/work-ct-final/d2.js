// every sentence of whoever waits on the left, on a phone: how much of it lies under the Croak button, or outside
const L = require('./lib.js');
L.run(async ({ open, ok }) => {
  for (const [w, h] of [[390, 844], [360, 740], [320, 640], [1280, 800]]) {
    const p = await open(L.edit('mid8b', L.three(['common', 'dart', 'cane'])), { w, h });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => { TE.ui.hush(); const V = TE.scene, T = TE.text.COURT, c = document.querySelector('#btnCroak').getBoundingClientRect(), z = V.cv.getBoundingClientRect(), out = []; const g = V.cv.getContext('2d'), RR = CanvasRenderingContext2D.prototype, of = RR.fillText; let hits = []; RR.fillText = function (t, x, y) { const m = this.getTransform(), a = this.measureText(t), k = V.dpr; const l = x - (this.textAlign === 'center' ? a.width / 2 : 0); hits.push([t, l * (m.a / k) + m.e / k, (l + a.width) * (m.a / k) + m.e / k, y * (m.d / k) + m.f / k]); return of.apply(this, arguments); };
      for (const [i, q] of V.others.entries()) for (const t of [...T.ASKED.all]) { hits = []; V.says.length = 0; V.say(q, t, q.name, 1.7); V.says[0].t = 0.6; V.draw(); const b = hits.find(h => h[0] === t); if (!b) continue; const left = b[1] + z.left, right = b[2] + z.left, y = b[3] + z.top; const under = y > c.top && y < c.bottom + 6 ? Math.max(0, Math.min(right, c.right) - left) : 0; out.push([i, t, Math.round(left), Math.round(right), Math.round(y), Math.round(under)]); }
      RR.fillText = of; return { croak: [c.left, c.top, c.right, c.bottom].map(Math.round), on: document.querySelector('#btnCroak').classList.contains('on'), out }; });
    console.log(w, 'the button', JSON.stringify(r.croak), r.on); for (const q of r.out.filter(q => q[5] > 0)) console.log('   seat', q[0], JSON.stringify(q[1]), 'from', q[2], 'to', q[3], '->', q[5], 'px of the words under the button'); if (!r.out.some(q => q[5] > 0)) console.log('   nothing is covered');
    await p.context().close();
  }
});
