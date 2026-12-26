const {world,page,save,wait}=require('./harness');
const say=p=>{const s=p.S;return `caught ${s.life.caught}, ${Object.keys(s.up).length} improvements, ${Object.values(s.toads).reduce((a,b)=>a+b,0)} toads, ${s.life.metas+1} lives`};
const play=(p,hours)=>{const g=p.TE.game;for(let i=0;i<hours*60;i++){p.run(60,1);p.S.life.caught+=20;g.recalc();for(const u of g.upgradesOpen())g.buyUp?g.buyUp(u.id):0;for(const T of g.data.TOADS)if(g.toadShown(T.id))g.buyToad(T.id)}};
{const W=world({useHot:true});W.now=1798139962881;W.disk.set('toadal-eclipse',save('mid8a'));
 const a=page(W);a.run(20);a.hide();
 const b=page(W);play(b,3);b.TE.main.save();
 console.log('tab A has stopped:',a.sheets.length>0,'| A:',say(a),'| B, three hours later:',say(b));
 const sa=a.snap(),sb=b.snap();b.close();a.close(); // republish: both reload
 const b2=page(W,{hot:sb});b2.run(30);const a2=page(W,{hot:sa,hidden:true});
 b2.hide();a2.show();a2.run(15);console.log('republished; tab A looked at:',say(a2),'| B stopped:',b2.sheets.length>0);a2.hide();a2.close();b2.close();
 const n=page(W);n.run(1);console.log('next visit:',say(n));}
{const W=world({useHot:true});W.now=1798139962881;W.disk.set('toadal-eclipse',save('mid8a'));
 const a=page(W);a.run(20);a.hide();const sa=a.snap();a.close();const a2=page(W,{hot:sa,hidden:true});
 const b=page(W);play(b,3);b.hide();b.close();console.log('one tab, reloaded in the background; played in a new one:',say(b));
 a2.show();a2.run(15);a2.hide();a2.close();const n=page(W);n.run(1);console.log('old tab looked at once, next visit:',say(n));}
