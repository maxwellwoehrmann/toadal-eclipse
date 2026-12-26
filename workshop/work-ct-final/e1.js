// King Spadefoot, chosen with a real click: dry weather, then a real storm, then after it; a pond where it always rains; the frozen lake. Numbers, pill, pictures
const L = require('./lib.js');
const st = p => p.evaluate(() => { const g = TE.game, S = g.state, D = g.derived, row = document.querySelector('#toads .row[data-id="spadefoot"]'); return { all: D.perSecAll, raining: D.raining, thunder: D.thunder, left: Math.round(S.rain.left), next: Math.round(S.rain.next), rule: D.toad.spadefoot.rule, mudK: +TE.scene.mudK.toFixed(2), own: S.toads.spadefoot, pill: [...document.querySelectorAll('#buffs li')].map(n => n.innerText.trim()), row: row && row.querySelector('.live').textContent + ' | ' + row.querySelector('.rule').textContent }; });
L.run(async ({ open, ok }) => {
  for (const [w, h] of [[390, 844], [1280, 800]]) for (const pond of w < 640 ? ['garden', 'forest'] : ['garden', 'frozen']) {
    const p = await open(L.edit('later', s => { L.three(['dart', 'spadefoot', 'cane'])(s); s.pond = pond; s.auto = { off: 1 }; if (pond === 'forest') s.run.court.ids = ['dart', 'common', 'cane']; }), { w, h, dpr: w < 640 ? 2 : 1 });
    await p.waitForTimeout(900); const a = await st(p); console.log(w, pond, 'before', JSON.stringify({ ...a, row: undefined }));
    if (pond === 'forest') { await p.evaluate(() => { const S = TE.game.state; S.run.court = null; S.run.king = 'spadefoot'; TE.game.recalc(); }); await p.waitForTimeout(500); }
    else { const c = p.locator('.who[data-id="spadefoot"] .choose'); if (w < 640) await c.tap(); else await c.click(); await p.waitForTimeout(3600); }
    const b = await st(p); console.log(w, pond, 'crowned', JSON.stringify(b)); ok(pond === 'forest' ? Math.abs(b.all / a.all - 1) < 0.02 && b.rule === 14 * (a.rule / 14) : Math.abs(b.all / a.all - 1.5) < 0.03, 'toads times', +(b.all / a.all).toFixed(3));
    await p.screenshot({ path: `shots/e1-${w}-${pond}-a.png` });
    if (pond !== 'forest') { await p.evaluate(() => { TE.game.state.rain.next = 0.2; }); await p.waitForTimeout(2600); const c = await st(p); console.log(w, pond, 'storm', JSON.stringify({ ...c, row: undefined }), 'times', +(c.all / b.all).toFixed(2)); ok(c.thunder && c.rule >= 14, 'a real storm wakes the mud'); await p.screenshot({ path: `shots/e1-${w}-${pond}-b.png` }); await p.evaluate(() => { TE.game.state.rain.left = 0.2; }); await p.waitForTimeout(1500); const d = await st(p); ok(d.raining && !d.thunder && Math.abs(d.all / b.all - 1) < 0.03 && d.next > 50, 'and afterwards it goes on raining, and they are asleep again', { next: d.next, pill: d.pill }); }
    await p.context().close();
  }
});
