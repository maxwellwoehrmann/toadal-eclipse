// Does any hat leak canvas state, leave an unbalanced save, draw differently twice, or spill outside a sensible box?
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));await p.goto('http://localhost:8123/proto/hats.html?v=bare&size=2');await p.waitForTimeout(200);
const out=await p.evaluate(()=>{
  const KEYS=['globalAlpha','lineWidth','lineCap','lineJoin','miterLimit','strokeStyle','fillStyle','lineDashOffset','font','textAlign','textBaseline','globalCompositeOperation','shadowBlur','filter','imageSmoothingEnabled'];
  const res=[],own=['party','cone','golf','toucan','cowboy','bobble','raincloud','mushroom','snail','boot','toad','pot','bowl','fly'];
  const missing=TE.data.HATS.map(h=>h.id).filter(id=>!TE.toads.HATS[id]||!TE.toads.HAT_TALL[id]);
  for(const id of own){
    const cv=document.createElement('canvas');cv.width=cv.height=800;const c=cv.getContext('2d');c.translate(400,500);c.scale(4,4);
    c.globalAlpha=.9;c.lineWidth=7;c.lineCap='square';c.lineJoin='bevel';c.setLineDash([3,2]);c.setLineDash([]);
    const snap=()=>JSON.stringify([KEYS.map(k=>c[k]),c.getLineDash(),c.getTransform()]);
    let depth=0,min=0;const s=c.save.bind(c),r=c.restore.bind(c);c.save=()=>{depth++;s()};c.restore=()=>{depth--;min=Math.min(min,depth);r()};
    const before=snap();const a=performance.now();TE.toads.HATS[id](c);const ms=performance.now()-a;const after=snap();
    const px=c.getImageData(0,0,800,800).data;let x0=800,x1=0,y0=800,y1=0;for(let y=0;y<800;y++)for(let x=0;x<800;x++)if(px[(y*800+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    const first=cv.toDataURL();c.clearRect(-200,-200,400,400);TE.toads.HATS[id](c,undefined);const same=first===cv.toDataURL();
    let threw='';for(const t of [0,.001,1,5.8,1e5,1e9])try{TE.toads.HATS[id](c,t)}catch(e){threw=e.message}
    res.push(id.padEnd(10)+' leak:'+(before!==after)+' depth:'+depth+' under:'+min+' repeatable:'+same+' x '+((x0-400)/4).toFixed(0)+'..'+((x1-400)/4).toFixed(0)+' y '+((y0-500)/4).toFixed(0)+'..'+((y1-500)/4).toFixed(0)+'  tall '+TE.toads.HAT_TALL[id]+'  '+ms.toFixed(2)+'ms '+threw);
  }
  return res.concat('missing: '+(missing.join()||'none'));
});console.log(out.join('\n'));await b.close();})();
