// The situations of the last look, once more, on the repaired version. PORT=8160 node final.js
const L = require('./lib.js');
const three = L.three(['common', 'surinam', 'cane']);
const watch = p => p.evaluate(() => {
  window.log = []; const t0 = performance.now(), T = () => Math.round(performance.now() - t0), n = document.querySelector('.wanted');
  if (n) new MutationObserver(() => log.push([T(), n.classList.contains('folded') ? 'FOLDED' : 'open'])).observe(n, { attributes: true, attributeFilter: ['class'] });
  TE.game.on('toad', q => log.push([T(), 'bought ' + q.id])).on('upgrade', u => log.push([T(), 'improvement ' + u.id])).on('crowned', q => log.push([T(), 'crowned ' + q.id]));
});
const centre = (p, sel) => p.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
L.run(async ({ b, open, ok }) => {
  const jobs = {
    // A. at the desk: they are there, one improvement under the card is bought, then nothing
    async A() {
      const p = await open(L.edit('early10', s => { three(s); s.auto = { off: 1 }; s.flies = 1e9; }), { w: 1280, h: 800 });
      await p.waitForTimeout(700); await watch(p);
      const at = await centre(p, '#ideas .offer.can, #ideas .offer');
      await p.mouse.click(at[0], at[1]); await p.waitForTimeout(150); await p.mouse.move(400, 300); await p.waitForTimeout(6000);
      const a = await L.look(p); ok(!a.folded && (await p.evaluate(() => log.some(l => /improvement/.test(l[1])))), 'A. bought something under the card: it stays open', await p.evaluate(() => log));
    },
    // B. with a finger: down, buy a toad, back up, read; then tap Choose
    async B() {
      const p = await open(L.edit('mid8b', s => { three(s); s.auto = { off: 1 }; s.flies = 1e14; }), { w: 390, h: 844 });
      const f = await L.finger(p); await p.waitForTimeout(800); await watch(p);
      const spot = await centre(p, '.who[data-id="surinam"] .choose');
      await f.swipe(200, 780, 480, 180); await p.waitForTimeout(500);
      const at = await p.evaluate(() => { const r = [...document.querySelectorAll('#toads .row.buy.can .price')].map(n => n.getBoundingClientRect()).find(r => r.top > 500 && r.bottom < 835); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await f.tap(...at); await p.waitForTimeout(250); await f.swipe(200, 470, 810, 160); await p.waitForTimeout(2600);
      const a = await L.look(p), now = await centre(p, '.who[data-id="surinam"] .choose');
      ok(!a.folded && a.scroll < 5 && Math.abs(now[1] - spot[1]) < 2, 'B. down, bought, back up: the card is still open', [a.folded, a.scroll]);
      await f.tap(...spot); await p.waitForTimeout(500);
      ok((await L.look(p)).king === 'surinam', 'B. Choose is Choose', await p.evaluate(() => log));
    },
    // B2. the same, but whoever stays further down sees it fold as before
    async B2() {
      const p = await open(L.edit('mid8b', s => { three(s); s.auto = { off: 1 }; s.flies = 1e14; }), { w: 390, h: 844 });
      const f = await L.finger(p); await p.waitForTimeout(800); await watch(p);
      await f.swipe(200, 780, 380, 180); await p.waitForTimeout(400); await f.swipe(200, 780, 480, 180); await p.waitForTimeout(500);
      const at = await p.evaluate(() => { const r = [...document.querySelectorAll('#toads .row.buy.can .price')].map(n => n.getBoundingClientRect()).find(r => r.top > 500 && r.bottom < 835); return [r.left + r.width / 2, r.top + r.height / 2]; });
      await f.tap(...at); await p.waitForTimeout(2600);
      const a = await L.look(p); ok(a.folded, 'B2. bought further down and stayed there: only the heading is left', [a.folded, a.scroll, a.card]);
    },
    // C. a minute on another page, then back
    async C() {
      const p = await open(L.edit('mid8b', s => { three(s); s.auto = { off: 1 }; }), { w: 390, h: 844 });
      await p.waitForTimeout(500); await p.locator('#tabs [data-tab=genes]').tap(); await p.waitForTimeout(61500); await p.locator('#tabs [data-tab=pond]').tap(); await p.waitForTimeout(2200);
      const a = await L.look(p); ok(!a.folded, 'C. a minute on Genes, then back: the card is open', [a.folded, a.dot]);
    },
    // D. reading while something is being saved up for
    async D() {
      const p = await open(L.edit('mid8b', s => { three(s); s.auto = { off: 1 }; s.flies = 0; }), { w: 1280, h: 800 });
      await p.waitForTimeout(700); await watch(p);
      const id = await p.evaluate(() => { const g = TE.game, u = g.upgradesOpen().sort((a, b) => a.cost - b.cost)[0]; g.saveFor('up', u.id); g.state.flies = u.cost * 1.01; return u.id; });
      await p.waitForTimeout(4000);
      const a = await L.look(p); ok(!a.folded && (await p.evaluate(() => log.length > 0)), 'D. what you were saving for arrives while you read: the card stays', [id, await p.evaluate(() => log)]);
    },
    // E. nothing jumps under the mouse, when they come and when it folds
    async E() {
      for (const [name, w, h, down] of [['later', 1280, 800, 420], ['later', 1024, 768, 420], ['mid8b', 1280, 800, 500]]) {
        const p = await open(L.edit(name, s => { L.unking(s); L.calmly(s); s.flags.b_court_king = 1; s.auto = { off: 1 }; s.flies = name === 'later' ? 1e25 : 3e13; }), { w, h });
        await p.waitForTimeout(500); const Q = await p.evaluate(() => { const r = document.querySelector('#p-pond').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
        await p.mouse.move(Q[0] + Q[2] / 2, Q[1] + Q[3] - 60); await p.mouse.wheel(0, down); await p.waitForTimeout(800);
        const pick = await p.evaluate(b => { const q = [...document.querySelectorAll('#toads .row.buy.can')].map(n => { const r = n.querySelector('.price').getBoundingClientRect(); return { id: n.dataset.id, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }).filter(a => a.y > b[1] + 80 && a.y < b[1] + b[3] - 30); return q[Math.floor(q.length / 2)]; }, Q);
        await p.evaluate(id => { window.ys = []; const n = document.querySelector(`#toads .row[data-id="${id}"]`); const f = () => { ys.push(Math.round(n.getBoundingClientRect().top)); requestAnimationFrame(f); }; f(); }, pick.id);
        await p.evaluate(() => { const S = TE.game.state; S.run.court = { who: 'king', ids: ['common', 'surinam', 'cane'] }; TE.game.emit('court', S.run.court); }); await p.waitForTimeout(2200);
        const come = await p.evaluate(() => { const r = [Math.min(...ys), Math.max(...ys)]; ys.length = 0; return r; }), card = !!(await p.$('.wanted'));
        await p.mouse.click(pick.x, pick.y); await p.waitForTimeout(3000);
        const fold = await p.evaluate(() => [Math.min(...ys), Math.max(...ys)]), a = await L.look(p);
        ok(card && come[1] - come[0] <= 2, `E. ${name} ${w}: they come, and the row stays`, come); ok(a.folded && fold[1] - fold[0] <= 2, `E. ${name} ${w}: it folds, and the row stays`, fold);
        await p.context().close();
      }
    },
    // F. the dot on the tab
    async F() {
      for (const [w, h] of [[390, 844], [1280, 800]]) {
        const p = await open(L.edit('mid8b', three), { w, h });
        const tab = async n => { const q = p.locator(`#tabs [data-tab=${n}]`); if (w < 640) await q.tap(); else await q.click(); await p.waitForTimeout(600); };
        await p.waitForTimeout(500); await p.evaluate(() => (document.querySelector('#p-pond').scrollTop = 520)); await p.waitForTimeout(600);
        const one = (await L.look(p)).dot; await tab('genes'); await tab('pond'); await p.waitForTimeout(500); const two = await L.look(p); await tab('pond'); await p.waitForTimeout(900); const last = await L.look(p);
        ok(one && two.dot && two.scroll > 400 && !last.dot && !last.scroll, `F. ${w}: the dot is still there when you come back, and goes out at the top`, [one, two.dot, two.scroll, last.dot, last.scroll]);
        await p.context().close();
      }
    },
    // G. King Spadefoot: a drizzle, no thunder, and they stay asleep; on the frozen lake it snows
    async G() {
      for (const pond of ['garden', 'frozen']) {
        const p = await open(L.edit('later', s => { L.three(['dart', 'spadefoot', 'cane'])(s); s.pond = pond; s.auto = { off: 1 }; }), { w: 390, h: 844, dpr: 2 });
        await p.waitForTimeout(700); const says = await p.evaluate(() => document.querySelector('.who[data-id="spadefoot"] p').innerText); const before = await p.evaluate(() => TE.game.derived.perSecAll);
        await p.evaluate(() => { window.top = 0; const f = () => { window.top = Math.max(window.top || 0, TE.scene.flash); requestAnimationFrame(f); }; f(); });
        await p.evaluate(() => { window.most = 0; setInterval(() => (window.most = Math.max(window.most, TE.scene.flash || 0)), 8); });
        await p.locator('.who[data-id="spadefoot"] .choose').tap(); await p.waitForTimeout(3800);
        const a = await p.evaluate(() => ({ most, rain: +(TE.scene.air.rain || 0).toFixed(2), line: document.querySelector('.reign').innerText, awake: TE.game.derived.thunder, all: TE.game.derived.perSecAll }));
        const said = +/(\d+)% more/.exec(says)[1], pill = +/(\d+)%/.exec(await p.evaluate(() => [...document.querySelectorAll('#buffs li')].map(n => n.innerText).join()))[1];
        ok(a.most < 0.05 && a.rain > 0.3 && !a.awake && Math.abs(a.all / before - 1 - said / 100) < 0.04 && said === pill && a.line.includes(said + '%'), `G. ${pond}: it starts at once, without lightning, and is worth what the card, the line and the pond say`, [says, a.line, a.rain, a.most, +(a.all / before).toFixed(3), pill]);
        await p.screenshot({ path: `shots/g-${pond}.png` }); await p.context().close();
      }
    },
    // H. what the left one says on a phone does not run behind the button that croaks
    async H() {
      for (const w of [390, 360, 320]) {
        const p = await open(L.edit('mid8b', three), { w, h: w === 320 ? 640 : 844 });
        await p.waitForTimeout(900);
        const out = await p.evaluate(async () => {
          const V = TE.scene, q = V.others.slice().sort((a, b) => a.x - b.x)[0], R = CanvasRenderingContext2D.prototype, own = R.roundRect, cv = V.cv.getBoundingClientRect(), dpr = V.cv.width / cv.width, res = [];
          const btn = [...document.querySelectorAll('button')].find(n => /croak/i.test(n.id + n.className + (n.getAttribute('aria-label') || '')) && n.offsetParent), B = btn && btn.getBoundingClientRect(); let box = null;
          R.roundRect = function (x, y, ww, hh, r) { if (this.canvas === V.cv && ww > 40) { const m = this.getTransform(); box = [m.e / dpr + (x * m.a) / dpr, m.f / dpr + (y * m.d) / dpr, (ww * m.a) / dpr, (hh * m.d) / dpr]; } return own.apply(this, arguments); };
          for (const t of TE.text ? [...(TE.text.ASKED ? TE.text.ASKED.all : [])] : []) { box = null; V.says.length = 0; V.say ? V.say(q, t) : 0; await new Promise(r => setTimeout(r, 330)); if (box) res.push([t, Math.round(box[0]), Math.round(box[0] + box[2]), Math.round(box[1])]); }
          R.roundRect = own; return { B: B && [Math.round(B.left - cv.left), Math.round(B.right - cv.left), Math.round(B.top - cv.top)], W: Math.round(cv.width), res };
        });
        const under = out.B ? out.res.filter(r => r[1] < out.B[1] && r[3] + 24 > out.B[2]) : [], over = out.res.filter(r => r[2] > out.W);
        ok(out.res.length > 3 && !under.length && !over.length, `H. ${w}: every sentence of the left one can be read`, out);
        await p.context().close();
      }
    }
  };
  const pick = (process.argv[2] || Object.keys(jobs).join(',')).split(',');
  await Promise.all(pick.map(k => jobs[k]().catch(e => ok(false, k + ' ' + (e.stack || e).split('\n').slice(0, 3).join(' | ')))));
}, { secs: 88 });
