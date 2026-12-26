// Several sizes and moments in one browser.  node views.js out  w,h,what  w,h,what ...    what: intro, mid, late, egg, touch
const { chromium } = require('playwright'), S = require('./scenes.js'); (async () => { const [, , out, ...jobs] = process.argv; const b = await chromium.launch(); let bad = 0;
  await Promise.all(jobs.map(async (job, i) => { const [w, h, what] = job.split(','); const ctx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: +w < 640 }), p = await ctx.newPage(); p.on('pageerror', e => { bad++; console.log('PAGE ERROR', job, e.message); }); await p.goto('http://localhost:8123/'); await p.waitForTimeout(700);
    const shot = n => p.screenshot({ path: `${out}-${w}x${h}-${what}${n || ''}.png` });
    if (what === 'intro') { await p.waitForTimeout(900); await shot(); await S.catchN(p, 1, 90); await p.waitForTimeout(500); await shot('2'); }
    if (what === 'early') { await S.catchN(p, 14, 60); await p.evaluate(() => { const g = TE.game; g.gain(900); g.state.flags.bent = 1; for (let i = 0; i < 6; i++) g.buyToad('common'); g.buyToad('peeper'); g.gain(200); g.recalc(); }); await p.waitForTimeout(1500); await shot(); }
    if (what === 'late' || what === 'egg' || what === 'touch') await S.deep(p);
    if (what === 'late') { await p.waitForTimeout(1200); await shot(); }
    if (what === 'touch') { await p.evaluate(() => { const g = TE.game, S = g.state; while (g.derived.reach < g.moonM() && S.run.stretch < 400) { S.run.stretch++; g.recalc(); } g.checkMarks(); g.recalc(); TE.ui.hush(); }); await p.waitForTimeout(1800); await shot(); }
    if (what === 'egg') { await p.evaluate(() => { TE.game.gain(1e18); TE.game.recalc(); TE.main.askMeta(); }); await p.waitForTimeout(300); await p.click('[data-yes]'); await p.waitForTimeout(900); await shot(); }
    await ctx.close(); })); console.log(bad ? bad + ' errors' : 'no page errors'); await b.close(); })();
