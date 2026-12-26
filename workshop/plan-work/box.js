const start = require('/tmp/claude-0/s/994539699558/scratchpad/paper/kit/host.js');
(async () => { const { KIT } = await start([]); const t0 = Date.now();
  for (const id of ['you','you.open','you.catch','you.head','common0','common1','common2','common3','common0.head','peeper0','peeper1','peeper2','peeper1.head','redeye0','redeye1','redeye2','redeye0.head','bull0','bull1','bull0.head','dart0','dart1','dart2','dart0.head','surinam0','fly.arms','fly.side','fly.rub','fly.walk','fly.caught','fly.mite0','moon','house','cow','pad','willow','oak','alder','poplars','pine','hedge','stork','duck','crown','lily','bulrush']) { const b = KIT.box(id); console.log(id.padEnd(14), JSON.stringify(b), 'w', (b[2]-b[0]).toFixed(0), 'h', (b[3]-b[1]).toFixed(0)); }
  console.log(Date.now() - t0, 'ms'); })();
