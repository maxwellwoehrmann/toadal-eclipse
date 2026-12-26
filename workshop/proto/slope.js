// One long life with no reset: how does income scale with flies made?  node slope.js hours [setup]
const bot=require('/home/user/toadal-eclipse/tools/bot.js');const hours=+process.argv[2]||2;const pre=process.argv[3]?JSON.parse(process.argv[3]):{};
const X=globalThis.TE.data;const keep=X.META_AT;X.META_AT=1e300;const pts=[];let last=-1;
const r=bot.play({style:'active',hours,seed:5,watch:1,until:g=>{const W=Math.log10(g.state.run.made+1);if(W>=last+1){last=Math.floor(W);pts.push([g.state.run.secs,W,Math.log10(g.derived.income+1),g.derived.stretches,g.state.axo])}return false}});
console.log('decade  time     income  slope  stretches axo');pts.forEach((p,i)=>{const q=pts[i-2];console.log(String(Math.floor(p[1])).padStart(4),bot.hms(p[0]).padStart(10),p[2].toFixed(2).padStart(7),q?((p[2]-q[2])/(p[1]-q[1])).toFixed(2).padStart(6):'     -',String(p[3]).padStart(6),String(p[4]).padStart(5))});
