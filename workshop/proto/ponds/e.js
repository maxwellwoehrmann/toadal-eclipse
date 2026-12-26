const {world,page,save,wait}=require('./harness');
const say=s=>`caught ${s.life.caught}, ${Object.keys(s.up).length} improvements, ${(s.life.secs/3600).toFixed(1)} h`;
const play=(p,hours)=>{const g=p.TE.game;for(let i=0;i<hours*60;i++){p.run(60,1);p.S.life.caught+=20;g.recalc();for(const u of g.upgradesOpen())g.buyUp(u.id);for(const T of g.data.TOADS)if(g.toadShown(T.id))g.buyToad(T.id)}};
(async()=>{ // the laptop's tab stays open in the background; the phone is played meanwhile
 const lap=world({cloud:true}),phone=world({cloud:true});lap.now=1798139962881;lap.disk.set('toadal-eclipse',save('mid8a'));
 const l=page(lap);await wait(20);l.run(200);await wait(20);l.hide();await wait(20);
 phone.row=lap.row;phone.now=lap.now+60000;const p=page(phone);await wait(20);p.run(3);p.TE.loadText;
 console.log('phone (new to the game) took over the account pond:',p.reloaded);p.close();const p2=page(phone);await wait(20);play(p2,3);await p2.TE.main.push();await wait(20);p2.close();
 lap.row.v=phone.row.v;console.log('phone left in the account:',say(p2.TE.loadText(phone.row.v.text)));
 lap.now=phone.now+8*3600e3;l.sleep(0);l.show();l.run(2);await wait(20);l.run(170);await wait(20);
 console.log('laptop tab looked at 8 h later: asked',l.sheets.length,'| account now:',say(l.TE.loadText(lap.row.v.text)));
})();
