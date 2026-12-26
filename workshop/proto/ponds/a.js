const {world,page,save}=require('./harness');
for(const how of ['closed at once at 22:00','in the background all night, closed at 06:00']){
  const W=world();W.disk.set('toadal-eclipse',save('mid8a'));
  let p=page(W);p.run(30);p.hide();const f0=p.S.flies;
  if(how.startsWith('closed')){p.close();p.sleep(8*3600)}else{p.sleep(8*3600);p.close()}
  p.sleep(5);const q=page(W);q.run(1);
  console.log(how,'| away card:',q.away?`${(q.away.secs/3600).toFixed(2)} h, ${q.TE.fmt(q.away.flies)} flies`:'none','| flies',q.TE.fmt(f0),'->',q.TE.fmt(q.S.flies),'| longest',(q.S.life.longest/3600).toFixed(2));
}
// left in the background and then simply looked at again
{const W=world();W.disk.set('toadal-eclipse',save('mid8a'));const p=page(W);p.run(30);p.hide();const f0=p.S.flies;p.sleep(8*3600);p.show();p.run(1);console.log('looked at again |',p.away&&(p.away.secs/3600).toFixed(2)+' h',p.TE.fmt(f0),'->',p.TE.fmt(p.S.flies))}
