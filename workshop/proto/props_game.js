// the marks where they really live: the running game with every landmark passed. node props_game.js out.png w h time dpr runMarks crop(x,y,w,h)
const {chromium}=require('playwright');
(async()=>{const [,,out,w=1100,h=700,time='.45',dpr=1,run=12,crop]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+dpr});p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await p.goto('http://localhost:8123/');await p.waitForTimeout(700);
console.log(await p.evaluate(([time,run])=>{const g=TE.game,S=g.state;for(const m of TE.data.MARKS)S.marks[m.id]=1;S.run.marks=run;S.flags.bent=1;S.life.caught=500;S.run.caught=500;S.life.metas=2;S.time=time;S.toads.common=4;S.toads.bullfrog=2;try{g.recalc();}catch(e){return e.message;}return 'ok';},[+time,+run]));
await p.waitForTimeout(1700);await p.screenshot({path:out,...(crop?{clip:(a=>({x:a[0],y:a[1],width:a[2],height:a[3]}))(crop.split(',').map(Number))}:{})});await b.close();})();
