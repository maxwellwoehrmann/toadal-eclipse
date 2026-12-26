// node pa-zoom.js out.png "query" [w h scale clipx clipy clipw cliph] : one view of ponds-a.html, magnified
const {chromium}=require('playwright');
(async()=>{const [,,out,query,w=720,h=440,s=2,x,y,cw,ch]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+s});
p.on('console',m=>console.log('console:',m.type(),m.text()));p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.goto(`http://localhost:8123/proto/ponds-a.html?w=${w}&h=${h}&dpr=${s}&${query}`);await p.waitForTimeout(250);
await p.screenshot(Object.assign({path:'../shots/'+out},x!==undefined?{clip:{x:+x,y:+y,width:+cw,height:+ch}}:{}));await b.close();})();
