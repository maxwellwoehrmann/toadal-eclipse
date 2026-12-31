const {world,page,wait,save}=require('./harness');
// The second place (js/larder.js), without a browser: what happens when the two places do not agree, when one of them is slow, says nothing, throws or is broken.
// The same in real browsers: workshop/kit/keeps.js. Says no with exit code 1.
let bad=0;const ok=(what,yes,more='')=>{if(!yes)bad++;console.log((yes?'ok   ':'FAIL ')+what+(yes?'':'   '+more))};
const K='toadal-eclipse',S0='https://pond.test/toadal-eclipse/pond-0',S1='https://pond.test/toadal-eclipse/pond-1',NOW=1798139962881,OLD=save('mid8a'),LATE=save('late');
const make=(o={})=>{const W=world(Object.assign({larder:new Map()},o));W.now=NOW;return W};
const got=p=>p.S?Math.round(p.S.life.caught):'nothing yet',read=(p,t)=>p.TE.loadText(t),never=()=>new Promise(()=>{});
const HAD=11547; // what mid8a has caught
const lose=W=>{W.disk.clear();W.name=''}; // Safari has been closed
const safari={parent:{},vendor:'Apple Computer, Inc.'};
async function open(W,o){const p=page(W,o);await wait(5);return p}
async function played(o){const W=make(o);W.disk.set(K,OLD);const p=await open(W);p.run(40,.1);await wait(5);p.hide();await wait(5);p.close();return W}
(async()=>{
  { const W=await played();ok('both places have it after forty seconds',W.larder.size===2&&W.disk.has(K));
    const at=[S0,S1].map(k=>read(page(make()),W.larder.get(k)).kept).sort(),l=read(page(make()),W.disk.get(K)).kept;ok('  and the later shelf is not behind by more than the last moment',l-at[1]<9,at+' '+l);
    lose(W);const q=await open(W);ok('Safari closed and opened again: the pond is there',got(q)>=HAD,got(q));ok('  and it is in the browser again at once',W.disk.has(K));ok('  nobody was asked anything',!q.sheets.length&&!q.reloaded); }
  { const W=await played();W.larder.clear();const q=await open(W);ok('the larder cleared out: the browser has it',got(q)>=HAD);q.run(13,.1);await wait(5);ok('  and it is in the larder again',W.larder.size>0); }
  { const W=await played();for(const k of [K,K+'-b',K+'-c'])W.disk.set(k,'TOAD1.rubbish');const q=await open(W);ok('the browser broken: the larder has it',got(q)>=HAD,got(q)); }
  { const W=await played();W.larder.set(S0,'TOAD1.rub');W.larder.set(S1,'bish');const q=await open(W);ok('the larder broken: the browser has it',got(q)>=HAD); }
  for(const k of [S0,S1]){ const W=await played();W.larder.set(k,W.larder.get(k).slice(0,900));lose(W);const q=await open(W);ok('one shelf broken off in the middle, the other is used',got(q)>=HAD,got(q)); }
  // slow
  { const W=await played(),was=new Map(W.larder);lose(W);let let_go;const gate=new Promise(r=>let_go=r);W.how=w=>w==='match'?gate:0;
    const p=await open(W);ok('slow larder: nothing begins before the limit',!p.S);p.wake(1500);ok('  and then a new pond does',got(p)===0,got(p));
    p.run(14,.1);p.hide();p.show();await wait(5);ok('  nothing of it goes into the larder',[...was].every(([k,v])=>W.larder.get(k)===v));
    const W2=Object.assign(make(),{disk:new Map(W.disk),larder:new Map(W.larder)});
    let_go();await wait(5);ok('  the answer comes after all: the old pond is fetched, without a question',p.reloaded&&!p.sheets.length);p.close();W.how=null;const q=await open(W);ok('  and is there',got(q)>=HAD,got(q));
    const r=await open(W2);ok('  the same if it had been closed before the answer: the new pond does not take its place',got(r)>=HAD&&!r.sheets.length,got(r)); }
  { const W=await played();lose(W);W.how=w=>w==='match'?never():0;const p=await open(W);p.wake(1500);p.S.life.caught=500;p.S.life.made=9e3;p.S.life.secs=900;p.run(14,.1);p.close();W.how=null;const n=W.larder.size,was=[...W.larder.values()].join();
    const q=await open(W);ok('a whole evening on a new pond while the larder said nothing: asked which of the two',q.sheets.length===1&&/put away in this browser/.test(q.sheets[0].h),q.sheets.length+' '+got(q));q.run(30,.1);await wait(5);ok('  and as long as nobody has answered both are kept',got(q)>=500&&got(q)<HAD&&W.larder.size===n&&[...W.larder.values()].join()===was);
    q.sheets[0].f();await wait(5);ok('  "Keep that one"',q.reloaded);q.close();const r=await open(W);ok('  has it, and does not ask again',got(r)>=HAD&&!r.sheets.length,got(r)+' '+r.sheets.length);r.close();lose(W);const s=await open(W);ok('  also after Safari was closed',got(s)>=HAD,got(s)); }
  { const W=await played();W.how=never;const p=await open(W);p.wake(300);ok('never answers, and there is a pond in the browser: it begins after a moment',got(p)>=HAD);p.run(60,.1);p.close();ok('  and is saved there',read(p,W.disk.get(K)).last>NOW+60000);const w=p.TE.main; }
  { const W=await played();W.how=()=>Promise.reject(Error('no'));const p=await open(W);ok('throws: the browser has it',got(p)>=HAD);p.run(60,.1);ok('  nothing is said on a laptop',!p.said.some(t=>/keep/.test(t)));p.close();lose(W);const q=await open(W,safari);q.run(20,.1);ok('  in a frame in Safari it says that the pond stays until it is closed',q.said.some(t=>/only keeps the pond until it is closed/.test(t)),JSON.stringify(q.said)); }
  { const W=make({blocked:true});W.how=()=>Promise.reject(Error('no'));const q=await open(W);q.run(20,.1);ok('nothing is kept anywhere: it says so',q.said.some(t=>/will not keep the pond/.test(t)),JSON.stringify(q.said)); }
  { const W=await played({blocked:false});W.blocked=true;const q=await open(W);ok('the browser says no, the larder has it',got(q)>=HAD,got(q));q.run(30,.1);await wait(5);ok('  and nothing is said',!q.said.some(t=>/keep/.test(t)));q.close();const r=await open(W);ok('  next visit',r.S.last>NOW+40000&&got(r)>=HAD); }
  // forgetting
  const forget=p=>{p.TE.main.wipe?p.TE.main.wipe():p.wipe()};
  const M=require('./harness');M.patch=[['voice, once, start };','voice, once, start, wipe, adopt };']];
  { const W=await played();const p=await open(W);forget(p);await wait(5);ok('forgotten: both places are empty',p.reloaded&&!W.larder.size&&!W.disk.has(K));p.close();const q=await open(W);ok('  a new pond',got(q)===0);q.close();lose(W);const r=await open(W);ok('  after Safari was closed as well',got(r)===0,got(r)); }
  { const W=await played();const p=await open(W);W.how=w=>w==='delete'?never():0;forget(p);await wait(5);p.wake(2500);ok('forgotten, and the larder does not open: the page comes again all the same',p.reloaded&&W.larder.size===2);p.close();W.how=null;const q=await open(W);ok('  what is left in it is not taken',got(q)===0,got(q));q.run(13,.1);await wait(5);ok('  and is thrown away',![...W.larder.values()].some(t=>read(q,t).life.caught>40));q.close();lose(W);const r=await open(W);ok('  for good',got(r)===0,got(r)); }
  { const W=await played();const a=await open(W,{hidden:true});ok('a tab that nobody has looked at yet waits',!a.S);const b=await open(W);forget(b);await wait(5);b.close();const c=await open(W);c.run(20,.1);await wait(5);a.show();await wait(5);ok('  and does not bring back what has been forgotten elsewhere in the meantime',got(a)===0&&!a.sheets.length,got(a)+' '+a.sheets.length); }
  // another one put in its place
  { const W=await played();const p=await open(W);p.S.life.caught=50000;p.run(3600);p.hide();await wait(5);p.TE.main.adopt(read(p,OLD),true);await wait(5);p.close();ok('an older copy of the same pond pasted',p.reloaded);const q=await open(W);ok('  it is that one',got(q)<50000&&got(q)>=HAD,got(q));q.close();lose(W);const r=await open(W);ok('  after Safari was closed as well',got(r)<50000&&got(r)>=HAD,got(r)); }
  { const W=await played();const p=await open(W);W.how=w=>w==='put'?never():0;p.TE.main.adopt(read(p,LATE),true);await wait(5);p.wake(800);p.close();W.how=null;const q=await open(W);ok('pasted while the larder would not open: it is the pasted one, and nobody is asked',got(q)>90000&&!q.sheets.length,got(q)); }
  { const W=await played();const p=await open(W),s=p.TE.freshState(W.now);s.life.caught=5;p.TE.main.adopt(s,true);await wait(5);p.close();const q=await open(W);ok('a pond that is nearly new pasted over an old one: he has said so',got(q)===5,got(q)); }
  M.patch=null;
  // two tabs, and the Back button
  { const W=await played();const a=await open(W);a.run(20,.1);const b=await open(W);await wait(5);b.run(3600);await wait(5);b.hide();await wait(5);const t=W.disk.get(K);a.run(30,.1);a.hide();a.close();await wait(5);ok('two tabs: the first one writes nothing any more',W.disk.get(K)===t&&[...W.larder.values()].includes(t)); }
  { const W=await played();const a=await open(W);a.run(20,.1);a.hide();a.fire('pagehide');a.open=false;const b=await open(W);b.run(3600);b.hide();await wait(5);b.close();const t=W.disk.get(K);a.open=true;a.show();a.fire('pageshow',{persisted:true});a.run(30,.1);a.hide();await wait(5);ok('Back button: the old page fetches the newer pond',a.reloaded&&W.disk.get(K)===t);
    const c=await open(W);c.open=false;const d=await open(W);d.run(60,.1);d.hide();await wait(5);const v=W.disk.get(K);d.close();const u=W.disk.get(K);c.open=true;c.run(13,.1);await wait(5);ok('a page that slept through it finds out before it writes',W.disk.get(K)===u&&c.S.last&&[...W.larder.values()].includes(v)); }
  { const W=await played();const a=await open(W);a.hide();a.fire('pagehide');a.fire('pageshow',{persisted:true});a.show();a.run(20,.1);ok('Back button, and nobody else was there: it simply goes on',!a.reloaded&&read(a,W.disk.get(K)).last>W.now-9000); }
  // the clock
  { const W=await played();W.now-=9e8;const p=await open(W);p.run(40,.1);await wait(5);p.S.life.caught=20000;p.hide();await wait(5);p.close();lose(W);const q=await open(W);ok('somebody has put the clock back ten days: the later pond is still the later one',got(q)>=20000,got(q)); }
  // the account
  { const W=make({cloud:true});W.row={v:{text:OLD,who:'x',at:NOW}};const p=await open(W);await wait(20);ok('nothing here, a pond in the account: fetched',p.reloaded);p.close();const q=await open(W);await wait(20);ok('  and there',got(q)>=HAD&&!q.reloaded&&!q.sheets.length);q.run(20,.1);await wait(5);ok('  and in the larder',W.larder.size===2); }
  { const W=make({cloud:true});W.disk.set(K+'-forgot',String(NOW+1e9));W.how=never;W.row={v:{text:OLD,who:'x',at:NOW}};let p,n=0;do{p=await open(W);p.wake(1500);await wait(20);p.close()}while(p.reloaded&&++n<5);ok('it does not go round for ever',n===1&&got(p)>=HAD,n+' '+got(p)); }
  // one at a time
  { const W=make();W.disk.set(K,OLD);const order=[];let hold=[];const p=await open(W);await wait(5);W.how=w=>w==='put'?new Promise(r=>hold.push(r)):0;for(let i=0;i<6;i++){p.S.life.caught=30000+i;p.TE.main.save();await wait(1)}ok('six saves while the first is still on its way: one is carried',hold.length===1);hold.shift()();await wait(5);hold.shift()();await wait(5);const all=[...W.larder.values()].map(t=>read(p,t).life.caught);ok('  and then only the last of them',hold.length===0&&all.includes(30005)&&!all.includes(30003),all.join()); }
  { const W=make({paper:true});W.disk.set(K+'-paper',OLD);const p=await open(W);p.run(20,.1);await wait(5);p.close();lose(W);const q=await open(W);ok('a pond of the small paper game comes over, and stays',got(q)>=HAD,got(q)); }
  console.log(bad?bad+' of them wrong':'all of it as it should be');process.exit(bad?1:0);
})();
