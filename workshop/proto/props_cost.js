const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:600}});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.goto('http://localhost:8123/proto/props.html');await p.waitForTimeout(300);
console.log(JSON.stringify(await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=1440;cv.height=200;const c=cv.getContext('2d'),marks=TE.data.MARKS.map(m=>m.id).filter(i=>TE.props.MARKS[i]&&i!=='moon'),out={};
 const time=(name,fn)=>{for(let i=0;i<20;i++)fn();c.getImageData(0,0,1,1);const s=performance.now();for(let i=0;i<120;i++)fn();c.getImageData(0,0,1,1);out[name]=+((performance.now()-s)/120).toFixed(2)+' ms';};
 time('20 souvenirs at 46 px',()=>marks.forEach((id,j)=>TE.props.drawMark(c,id,30+j*60,100,46,0)));
 time('20 flies at 46 px',()=>marks.forEach((id,j)=>TE.flies.drawFly(c,'fly',30+j*60,100,46,1)));
 time('20 toads at 100 px',()=>marks.forEach((id,j)=>TE.toads.drawToad(c,'common',30+j*60,150,100,{},1)));
 return out;})));await b.close();})();
