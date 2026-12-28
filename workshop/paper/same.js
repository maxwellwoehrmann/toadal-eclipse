/* The same clock and the same dice in two folders: are the pictures equal, dot for dot? With an empty sheet table they have to be.
     ONLY=pond,genes node workshop/paper/same.js <old folder> <new folder> 1280x800 late     steps: pond genes you toads cards callers hats glass
   cards and callers differ now and then between two runs of the same folder too: run a difference again before believing it. */
require('../kit/awake');
const { chromium } = require('playwright'), http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const [,,A,B,size,...saves]=process.argv,[w,h,d=1]=size.split(/[x@]/).map(Number);
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const steps=[['pond',''],['genes',"TE.ui.show('genes')"],['you',"TE.ui.show('you')"],['toads',"TE.ui.show('guide')"],['way up',"[...document.querySelectorAll('button')].find(b=>b.textContent=='The way up').click()"],['cards',"[...document.querySelectorAll('button')].find(b=>b.textContent=='Postcards').click()"],
['callers',"[...document.querySelectorAll('button')].find(b=>b.textContent=='Callers').click()"],
['hats',"{const g=TE.game,S=g.state;for(const h of TE.data.HATS)S.hats[h.id]=1;for(const h of [...S.worn])g.wear(h,false);g.derived.hatSlots=4;for(const h of ['bowl','toad','raincloud','toucan'])g.wear(h,true)}"],
['hats2',"{const g=TE.game,S=g.state;for(const h of [...S.worn])g.wear(h,false);g.derived.hatSlots=4;for(const h of ['snail','propeller','top','party'])g.wear(h,true)}"],
['glass',"{const S=TE.game.state;TE.moments.next.length=0;TE.moments.now=null;TE.moments.reach(TE.data.MARKS[8],()=>{})}"],['glass2',''],['glass3','']];
if(process.env.ONLY){const o=process.env.ONLY.split(',');steps.splice(0,99,...o.map(n=>steps.find(q=>q[0]===n)))}
(async()=>{const b=await chromium.launch();let bad=0;
for(const save of saves){const got=[];for(const dir of [A,B]){const srv=http.createServer((q,r)=>fs.readFile(path.join(dir,q.url.split('?')[0].replace(/\/$/,'/index.html')),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(q.url.split('?')[0])]||'text/html'});r.end(e?'':b)}));await new Promise(r=>srv.listen(0,r));
const x=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,isMobile:w<500,hasTouch:w<500}),p=await x.newPage();p.on('pageerror',e=>console.log('ERR',dir,e.message));
const s=save==='new'?'':fs.readFileSync(__dirname+'/../kit/saves/'+save+'.save','utf8').trim();
await p.addInitScript(()=>{let t=0,n=1;const base=Date.UTC(2026,4,1,12),q=[],raf=[],D=Date;performance.now=()=>t;
window.Date=class extends D{constructor(...a){a.length?super(...a):super(base+t)}static now(){return base+t}};
const add=(f,ms,every,a)=>{q.push({id:n,at:t+Math.max(1,ms||0),f,every,a});return n++};
window.setTimeout=(f,ms,...a)=>add(f,ms,0,a);window.setInterval=(f,ms,...a)=>add(f,ms,Math.max(1,ms||0),a);
window.clearTimeout=window.clearInterval=id=>{const i=q.findIndex(z=>z.id===id);if(i>=0)q.splice(i,1)};
window.requestAnimationFrame=f=>{raf.push({id:n,f});return n++};window.cancelAnimationFrame=id=>{const i=raf.findIndex(z=>z.id===id);if(i>=0)raf.splice(i,1)};
window.requestIdleCallback=f=>add(()=>f({didTimeout:false,timeRemaining:()=>8}),1,0,[]);
window.__run=ms=>{const end=t+ms;while(t<end){t+=16;for(;;){const d=q.filter(z=>z.at<=t).sort((a,b)=>a.at-b.at||a.id-b.id)[0];if(!d)break;if(d.every)d.at+=d.every;else q.splice(q.indexOf(d),1);d.f(...d.a)}for(const z of raf.splice(0))z.f(t)}}});
await p.addInitScript(s=>{let a=7;Math.random=()=>{a|=0;a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};if(s&&!localStorage.getItem('toadal-eclipse'))localStorage.setItem('toadal-eclipse',s)},s);
await p.goto(`http://localhost:${srv.address().port}/`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.evaluate(()=>__run(3000));
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close())});const list=[];
for(const [n,js] of steps){if(js)try{await p.evaluate(js)}catch(e){list.push([n,'ERR '+e.message.split('\n')[0]]);continue}await p.evaluate(()=>__run(1200));
const r=await p.evaluate(()=>[...document.querySelectorAll('canvas')].filter(c=>c.width&&c.offsetWidth).map(c=>c.toDataURL()));const shot=await p.screenshot({animations:'disabled'});list.push([n,r.map(q=>crypto.createHash('md5').update(q).digest('hex')),crypto.createHash('md5').update(shot).digest('hex'),shot]);}
got.push(list);await x.close();srv.close();}
got[0].forEach((q,i)=>{const z=got[1][i];if(typeof q[1]==='string'||typeof z[1]==='string'){console.log(save,q[0],q[1]===z[1]?'both '+q[1]:[q[1],z[1]]);return}const diff=q[1].filter((v,k)=>v!==z[1][k]).length;const ok=!diff&&q[1].length===z[1].length;if(!ok)bad++;console.log(save,q[0].padEnd(8),q[1].length,'canvases',ok?'equal':diff+' DIFFERENT','screen',q[2]===z[2]?'equal':'different');if(!ok){fs.writeFileSync(`${require('os').tmpdir()}/same-${i}-a.png`,q[3]);fs.writeFileSync(`${require('os').tmpdir()}/same-${i}-b.png`,z[3]);}});}
await b.close();console.log(bad?bad+' bad':'all equal');})();
