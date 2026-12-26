// "Forget everything" before the account has answered, and what Settings says after the dialog was closed with x
const {world,page,save,wait}=require('./harness');
(async()=>{
 const W=world({cloud:true});W.now=1798139962881;W.disk.set('toadal-eclipse',save('mid8a'));
 {const p=page(W);await wait(20);p.run(200);await wait(20);p.close();}
 console.log('account holds a pond with caught',(()=>{const q=page(W);const c=q.TE.loadText(W.row.v.text).life.caught;q.close();return c})());
 const p=page(W); // the store has not answered: no wait
 let btn={},dd={querySelector:s=>s==='#bWipe'?btn:{},querySelectorAll:()=>[],close(){}};p.TE.ui.dialog=()=>dd;p.TE.main.options();btn.onclick();p.sheets.pop().f();
 console.log('wiped before the account answered: reloaded',p.reloaded,'deletes',W.deletes);
 const n=page(W);console.log('new page starts with caught',n.S.life.caught);await wait(20);const n2=page(W);console.log('account answered: reload',n.reloaded,'-> caught',n2.S.life.caught);
 // push in flight while wiping
 const Y=world({cloud:true});Y.now=1798139962881;Y.disk.set('toadal-eclipse',save('mid8a'));const y=page(Y);await wait(20);y.run(30);
 y.TE.main.push();y.TE.main.options&&(y.TE.ui.dialog=()=>dd,y.TE.main.options(),btn.onclick(),y.sheets.pop().f());await wait(20);
 console.log('push under way while wiping: row left in the account:',!!Y.row.v);
 // Settings after the question was closed without an answer
 const Z=world({cloud:true});Z.now=1798139962881;Z.disk.set('toadal-eclipse',save('mid8a'));Z.row.v={text:save('late'),who:'other'};const z=page(Z);await wait(20);
 let html='';z.TE.ui.dialog=h=>{html=h;return dd};z.TE.main.options();console.log('asked:',z.sheets.length,'| Settings says:',html.match(/It is saved[^<]*|This browser will[^<]*/)[0]);z.run(400);await wait(20);console.log('written to the account since:',Z.writes);
})();
