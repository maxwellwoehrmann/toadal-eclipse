const L = require('./lib.js');
L.run(async ({ open, ok }) => {
  const p = await open(L.edit('later', s => { L.three(['dart', 'spadefoot', 'cane'])(s); s.auto = { off: 1 }; }), { w: 390, h: 844 });
  const st = () => p.evaluate(() => { const g = TE.game, S = g.state, D = g.derived; return { all: D.perSecAll, x: { power: D.x('rain.power'), pond: D.x('pond'), night: D.x('pond.night') }, raining: D.raining, night: D.night, time: +S.time.toFixed(3), buffs: { ...S.buffs }, still: D.still, combo: S.combo, king: S.run.king, act: S.act && S.act.id, choir: D.choir, toads: Object.fromEntries(Object.entries(D.toad).filter(([k, v]) => v.each).map(([k, v]) => [k, +(v.each * (S.toads[k] || 0)).toPrecision(5)])) }; });
  const a = [];
  for (let i = 0; i < 4; i++) { a.push(await st()); await p.waitForTimeout(500); }
  await p.locator('.who[data-id="spadefoot"] .choose').tap();
  for (let i = 0; i < 9; i++) { a.push(await st()); await p.waitForTimeout(500); }
  let q = a[0]; for (const [i, s] of a.entries()) { console.log(i, (s.all / q.all).toFixed(4), JSON.stringify({ ...s, toads: undefined })); }
  const last = a[a.length - 1]; for (const k in last.toads) console.log(k, (last.toads[k] / q.toads[k]).toFixed(3));
});
