// is a stamped mark the same picture as a freshly drawn one? largest difference in any channel, per size
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:600}});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.goto('http://localhost:8123/proto/props.html');await p.waitForTimeout(300);
console.log(JSON.stringify(await p.evaluate(()=>{const res={};for(const [size,dpr] of [[23,1],[34,1],[34,2],[46,1.5],[60,2]]){let worst=0,who='';for(const id in TE.props.MARKS){const N=200,go=f=>{const cv=document.createElement('canvas');cv.width=cv.height=N;const c=cv.getContext('2d',{willReadFrequently:true});c.fillStyle='#1d5a52';c.fillRect(0,0,N,N);c.scale(dpr,dpr);f(c);return c.getImageData(0,0,N,N).data;};
 const a=go(c=>TE.props.drawMark(c,id,60/dpr,60/dpr,size,0)),d=go(c=>{c.save();c.translate(60/dpr,60/dpr);c.scale(size/40,size/40);TE.props.MARKS[id](c,0);c.restore();});let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-d[i]));if(m>worst){worst=m;who=id;}}res[size+'@'+dpr]=worst+' '+who;}return res;})));await b.close();})();
