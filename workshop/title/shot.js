/* The title, asleep and then awake: <out>-0.png, and -1, -2 .. so many ms after Continue has been pressed.
     node workshop/title/shot.js <preview folder> <1280x800 | 390x844@2> <out> <new | a save from workshop/kit/saves> [body or -] [look] [ms,ms,..] */
const { chromium } = require('playwright'), fs = require('fs'), [,,dir,size,out,sv,body='',look='',when='1500,2600,3300,4200']=process.argv,[w,h,d=1]=size.split(/[x@]/).map(Number);
(async()=>{const b=await chromium.launch(),x=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d,hasTouch:w<500,isMobile:w<500}),p=await x.newPage();p.on('pageerror',e=>console.log(sv,'ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log('console',m.text().slice(0,200)));
 if(sv!=='new')await p.addInitScript(s=>{if(!localStorage.getItem('toadal-eclipse'))localStorage.setItem('toadal-eclipse',s)},fs.readFileSync( + __dirname + '/../kit/saves/'+sv+'.save','utf8').trim());
 if(look)await p.addInitScript(l=>{const i=setInterval(()=>{if(window.TE&&TE.title){TE.title.look=l;clearInterval(i)}},1)},look);
 await p.goto('file://'+dir+'/index.html');await p.waitForFunction(()=>window.TE&&TE.title&&TE.title.on&&TE.scene.cv);
 if(body&&body!=='-')await p.evaluate(b=>{TE.game.state.body=b;TE.scene.makeHero(b)},body);
 await p.waitForTimeout(5000);await p.screenshot({path:`${out}-0.png`});
 const t0=Date.now();await p.click('#title [data-id=play]');let n=1;for(const t of when.split(',').map(Number)){await p.waitForTimeout(Math.max(0,t-(Date.now()-t0)));await p.screenshot({path:`${out}-${n++}.png`})}
 console.log(sv,await p.evaluate(()=>JSON.stringify({on:TE.title.on,stage:document.querySelector('#game').dataset.stage})));await b.close()})();
