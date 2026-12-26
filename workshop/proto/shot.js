const {chromium}=require('playwright');
(async()=>{const [,,url,out,w=1400,h=1000,wait=300]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>console.log('console:',m.type(),m.text()));p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.goto(url);await p.waitForTimeout(+wait);await p.screenshot({path:out});await b.close();})();
