const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/proto/audio.html');
const res={};
const cases=await p.evaluate(()=>[...Object.keys(TE.audio.VOICES).map(v=>'voice:'+v),...Object.keys(TE.audio.SFX).map(v=>'sfx:'+v),'chorus:early','chorus:mid','chorus:full','chorus:night']);
for(const name of cases){const r=await p.evaluate(async name=>{const [k,id]=name.split(':');
 const C={early:{common:3},mid:{common:15,peeper:12,redeye:4,bullfrog:2},full:Object.fromEntries(Object.keys(TE.audio.PARTS).map(k=>[k,50])),night:Object.fromEntries(Object.keys(TE.audio.PARTS).map(k=>[k,50]))};
 TE.audio.state.counts=k==='chorus'?C[id]:{common:5,peeper:5,bullfrog:5};TE.audio.state.night=id==='night'?1:0;
 return render(k==='chorus'?12:2.5,c=>{const B=TE.audio._bus();if(k==='voice')TE.audio.VOICES[id](B.chorus,.05,0,1);else if(k==='sfx')TE.audio.SFX[id](B.sfx,.05,{id:'common',streak:6});else for(let i=0;i<12/TE.audio.BEAT;i++)TE.audio._step(i,.05+i*TE.audio.BEAT)})},name);res[name]={peak:r[1],data:r[0]};}
fs.writeFileSync('audio.json',JSON.stringify(res));await b.close()})();
