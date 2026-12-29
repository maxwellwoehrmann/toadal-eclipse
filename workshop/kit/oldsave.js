// How long does somebody with an old pond still have to go? node workshop/kit/oldsave.js <whole path of the game folder> <save file> <hours>
const [,,dir,file,hrs='8']=process.argv,path=require('path'),fs=require('fs');
require(path.join(dir,'js/format.js'));const bot=require(path.join(dir,'tools/bot.js')),X=TE.data;
let raw=fs.readFileSync(file,'utf8').trim(),st;try{st=TE.loadText(raw)}catch(e){}if(!st){try{st=JSON.parse(raw)}catch(e){st=null}}if(!st)throw 'cannot read';
const b4=st.life.eclipses+' Moons, '+st.golden+' golden, genes '+Object.values(st.genes||{}).reduce((a,b)=>a+b,0)+', made 1e'+Math.log10(st.life.made).toFixed(0);let t0=st.life.secs,out=[];
const r=bot.play({style:'active',hours:+hrs,seed:1,court:'best',from:st,until:g=>{const S=g.state;if(S.course>0||S.golden>=100)g.gild();const q=g.meal();if(!q||!g.isReady())return false;out.push(q.id+' '+Math.round((S.life.secs-t0)/60)+' (1e'+Math.log10(g.moonW()).toFixed(0)+')');t0=S.life.secs;g.eat();return q.id==='earth'}});
console.log(path.basename(file),b4,'->',(r.t/3600).toFixed(1)+' h',out.join(' '),'golden',r.g.state.golden,r.g.state.gild.lv);
