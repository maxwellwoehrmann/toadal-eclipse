// node multi.js out.png cols url1 url2 ... with w,h taken from the url
const {chromium}=require('playwright');
(async()=>{const [,,out,cols,...urls]=process.argv;const b=await chromium.launch();const shots=[];
for(const u of urls){const q=new URL(u).searchParams,w=+q.get('w')||720,h=+q.get('h')||440;const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('PAGE ERROR',u,e.message));await p.goto(u);await p.waitForTimeout(250);shots.push((await p.screenshot()).toString('base64'));await p.close()}
const p=await b.newPage({viewport:{width:1480,height:900}});await p.setContent('<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start">'+shots.map(s=>`<img style="max-width:${1480/cols-8}px" src="data:image/png;base64,${s}">`).join(''));await p.waitForTimeout(150);await p.screenshot({path:out,fullPage:true});await b.close()})();
