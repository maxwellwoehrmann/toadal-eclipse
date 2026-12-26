const {world,page,save,wait}=require('./harness');
const say=s=>`caught ${s.life.caught}, ${Object.keys(s.up).length} improvements, ${Object.values(s.toads).reduce((a,b)=>a+b,0)} toads, ${(s.life.secs/3600).toFixed(1)} h, ${s.life.metas+1} lives`;
const play=(p,hours)=>{const g=p.TE.game;for(let i=0;i<hours*60;i++){p.run(60,1);p.S.life.caught+=20;g.recalc();for(const u of g.upgradesOpen())g.buyUp(u.id);for(const T of g.data.TOADS)if(g.toadShown(T.id))g.buyToad(T.id)}};
(async()=>{
 for(const [nm,hours] of [['mid8a',3],['mid8a',10],['late',5]]){
 // Sunday: both devices have the same pond. Laptop closed.
 const phone=world({cloud:true}),lap=world({cloud:true});lap.now=phone.now=1798139962881;
 {const l=page(lap);l.TE;const t=l.TE.loadText(save(nm));t.last=lap.now;const x=l.TE.saveText(t);lap.disk.set('toadal-eclipse',x);phone.disk.set('toadal-eclipse',x);lap.pages=[];}
 // phone: played for some hours, saved to the account and closed
 phone.now+=60000;const p=page(phone);await wait(20);play(p,hours);await p.TE.main.push();await wait(20);p.hide();p.close();
 const far=p.TE.loadText(phone.row.v.text);
 // laptop: opened a day after
 lap.row=phone.row;lap.now=phone.now+24*3600e3;const l=page(lap);const before=say(l.S);await wait(20);l.run(5);
 const asked=l.sheets.map(s=>s.h.slice(4,30));l.TE.main.push();await wait(30);
 console.log(`\n${nm}: phone's pond in the account: ${say(far)}\n laptop on opening: ${before}\n asked: ${asked.length?asked:'nothing'} | reload: ${l.reloaded}\n account after the laptop's first save: ${say(l.TE.loadText(lap.row.v.text))}`);
 }
})();
