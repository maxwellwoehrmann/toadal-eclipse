const {world,page,wait}=require('./harness');
// The small paper game's pond comes into the full one: from this browser, from the account, not twice, and not after it was to be forgotten.
const say=s=>s?`caught ${Math.round(s.life.caught)}, ${Object.values(s.toads).reduce((a,b)=>a+b,0)} toads, ${(s.life.secs/60).toFixed(0)} min, rain in ${Math.round(s.rain.next)} s, next odd fly in ${Math.round(s.nextSpecial)} s, caller in ${Math.round(s.guestIn)} s`:'none';
const only=/^(common|peeper|redeye|bullfrog|dart|surinam)$/;
function smallPond(minutes){ // as game.js keeps it
  const W=world(),p=page(W),g=p.TE.game,S=p.S;
  for(let i=0;i<minutes*60;i++){p.run(1,1);S.life.caught++;S.run.caught++;S.flies+=9;S.life.made+=9;S.run.made+=9;S.time=0.76;S.rain.left=0;S.rain.next=S.nextSpecial=S.guestIn=1e9;S.act.next=1e9;S.flags.bent=S.flags.night=1;
    if(i%5===0){for(const T of g.data.TOADS)if(only.test(T.id)&&g.toadShown(T.id))g.buyToad(T.id,1);if(i%30===0)for(const u of g.upgradesOpen())g.buyUp(u.id);if(i%60===0)g.buyStretch()}}
  for(const k in S.flags)if(/^b_/.test(k))delete S.flags[k]; // it had nobody to tell them
  return p.TE.saveText(S);
}
(async()=>{
  const text=smallPond(40);
  { const W=world({paper:true});W.disk.set('toadal-eclipse-paper',text);let p=page(W);console.log('this browser:      ',say(p.S),'| flag left:',p.S.flags.small);
    p.run(120);console.log('  said in the first two minutes:',p.said.length,JSON.stringify(p.said.slice(0,8)));p.close();
    p=page(W);console.log('  next visit:      ',say(p.S)); }
  { const W=world({cloud:true,paper:true});W.small={v:{text,who:'x',at:1}};let p=page(W);await wait(30);console.log('only the account:   reload',p.reloaded);
    p=page(W);await wait(30);console.log('  after it:        ',say(p.S));p.run(300);await p.TE.main.push();await wait(20);console.log('  account has:     ',W.row.v?'the full pond':'nothing','| small one still there:',!!W.small.v);
    const q=page(Object.assign(world({cloud:true,paper:true}),{row:W.row,small:W.small}));await wait(30);console.log('  a second device:  reload',q.reloaded,'asked',q.sheets.length); }
  { const W=world({cloud:true,paper:true,row:{v:null}});W.small={v:{text,who:'x',at:1}};W.disk.set('toadal-eclipse',text);let p=page(W);p.S.life.caught=900;p.S.life.secs=100;p.S.life.made=50;await wait(30);console.log('a pond of its own:  asked',p.sheets.length,'reload',p.reloaded); }
  { const W=world({paper:true});W.disk.set('toadal-eclipse-paper',text);W.name=text;console.log('open in this tab:  ',say(page(W).S)); }
  { const W=world({paper:true});W.name=text;console.log('nothing but a tab: ',say(page(W).S)); }
  { const W=world({paper:true});W.name=smallPond(0.2);console.log('a new one in a tab:',say(page(W).S)); }
  { const W=world({paper:true});W.disk.set('toadal-eclipse-paper',smallPond(0.2));console.log('nearly new:        ',say(page(W).S)); }
  { const W=world();W.disk.set('toadal-eclipse-paper',text);console.log('the old look:      ',say(page(W).S)); }
  { const W=world({paper:true});W.disk.set('toadal-eclipse-paper','rubbish');console.log('damaged:           ',say(page(W).S)); }
})();
