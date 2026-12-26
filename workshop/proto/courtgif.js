// The king event as a moving picture: node courtgif.js port save out   (the page's clock is slowed, so that every frame is seen)
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [, , port, save, out] = process.argv, K = 0.16, dir = out + '-frames';
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1120, height: 700 } })).newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(t => { if (!localStorage.getItem('toadal-eclipse')) localStorage.setItem('toadal-eclipse', t); }, fs.readFileSync(save, 'utf8'));
  await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(1500);
  await p.evaluate(K => {
    const g = TE.game, S = g.state, V = TE.scene; document.querySelectorAll('.back,.post').forEach(n => n.remove());
    S.guestIn = 1e9; S.nextSpecial = 1e9; S.specials = []; S.rain = { left: 0, next: 1e9 }; S.flags.day = new Date().toISOString(); S.flags.parcel = 2026; S.time = 0.5;
    for (const q of TE.text.BEATS) S.flags['b_' + q.id] = 1; delete S.flags.b_court_king; delete S.flags.court_king;
    if (TE.moments) TE.moments.next.length = 0; S.run.court = null; S.run.king = ''; g.recalc(); TE.ui.hush();
    const a = V.step, t = g.tick; V.step = d => a(d * K); g.tick = d => t(d * K);
  }, K);
  await p.waitForTimeout(800);
  const cdp = await p.context().newCDPSession(p), t0 = await p.evaluate(() => TE.scene.t); let n = 0, chosen = false, asked = false, end = 1e9, times = [];
  await p.evaluate(() => { const g = TE.game; g.state.run.court = { who: 'king', ids: ['redeye', 'log', 'bullfrog'] }; g.emit('court', g.state.run.court); });
  for (let i = 0; i < 700; i++) {
    const q = await p.evaluate(() => TE.scene.t), t = q - t0; if (t > end) break;
    const s = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(`${dir}/${String(n).padStart(4, '0')}.jpg`, Buffer.from(s.data, 'base64')); times.push(+t.toFixed(3)); n++;
    if (!chosen && t > 5.2) { chosen = true; end = t + 5.2; const c = p.locator('.wanted .who button, .wanted button.gold, .wanted .buy').last(); const list = await p.$$eval('.wanted button', L => L.map(x => (x.getAttribute('aria-label') || x.textContent).trim())); console.log(list.join(' | ')); await p.locator('.wanted button', { hasText: 'Choose' }).last().click(); }
  }
  fs.writeFileSync(dir + '/times.json', JSON.stringify(times)); console.log(n, 'frames over', times[times.length - 1], 's', await p.evaluate(() => TE.game.state.run.king)); await b.close();
})();
