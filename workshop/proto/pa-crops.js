// node pa-crops.js out.png scale "query|x|y|w|h" ... : several magnified details on one sheet
const {chromium}=require('playwright');
(async()=>{const [,,out,s,...list]=process.argv;const b=await chromium.launch();const imgs=[];
for(const q of list){const [query,x,y,w,h]=q.split('|');const W=+(new URLSearchParams(query).get('w')||720),H=+(new URLSearchParams(query).get('h')||440);const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:+s});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.goto(`http://localhost:8123/proto/ponds-a.html?w=${W}&h=${H}&dpr=${s}&${query}`);await p.waitForTimeout(150);imgs.push((await p.screenshot({clip:{x:+x,y:+y,width:+w,height:+h}})).toString('base64'));await p.close();}
const p=await b.newPage({viewport:{width:1480,height:900}});await p.setContent('<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start">'+imgs.map(i=>`<img src="data:image/png;base64,${i}">`).join(''));await p.waitForTimeout(150);await p.screenshot({path:'../shots/'+out,fullPage:true});await b.close();})();
