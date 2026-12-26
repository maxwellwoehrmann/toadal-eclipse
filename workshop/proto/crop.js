// node crop.js url out.png x y w h zoom   (a close look at one part of a page)
const {chromium}=require('playwright');
(async()=>{const [,,url,out,x,y,w,h,z=2]=process.argv;const q=new URL(url).searchParams;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+q.get('w')||720,height:+q.get('h')||440},deviceScaleFactor:+z});
p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>console.log('console:',m.type(),m.text()));
await p.goto(url+(url.includes('dpr=')?'':'&dpr='+z));await p.waitForTimeout(250);await p.screenshot({path:out,clip:{x:+x,y:+y,width:+w,height:+h}});await b.close();})();
