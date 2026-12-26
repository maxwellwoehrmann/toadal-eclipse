const {world,page,save,wait}=require('./harness');
(async()=>{
 // localStorage refuses, the account keeps the pond
 const W=world({blocked:true,cloud:true});W.now=1798139962881;
 let p=page(W);await wait(20);p.run(5);
 // plays an hour, on this very browser: put a real save's life into it
 {const T=p.TE.loadText(save('mid8a'));Object.assign(p.S.life,T.life);p.S.flies=T.flies;}
 p.TE.main.push();await wait(20);console.log('written to the account:',W.writes,'| said:',p.said.filter(t=>/browser/.test(t)));
 p.close();
 for(let i=0;i<6;i++){const q=page(W);await wait(20);q.run(3);q.keepName();console.log('visit',i+1,'caught',q.S.life.caught,'reload asked:',q.reloaded,'frames stopped:',(()=>{const l=q.S.last;q.run(2);return l===q.S.last})())}
 // paste a save, same browser, no cloud
 const V=world({blocked:true});V.now=1798139962881;const a=page(V);a.run(2);
 console.log('paste: adopt() then what the next page finds ->');
 // through the dialog the game itself makes
 let box={value:save('late')},btn={},dd={querySelector:s=>s==='#saveText'?box:s==='#bLoad'?btn:{},querySelectorAll:()=>[],close(){}};
 a.TE.ui.dialog=()=>dd;a.TE.main.options();box.value=save('late');btn.onclick({target:{}});const s=a.sheets.pop();s.f();
 a.keepName();const b=page(V);b.run(1);console.log('   reloaded',a.reloaded,'| pasted life.made',a.TE.fmt(a.TE.loadText(box.value||save('late')).life.made),'| after reload life.made',b.S.life.made,'caught',b.S.life.caught);
})();
