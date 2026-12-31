// The real format/data/text/core/main.js in a pretend browser. Everything that draws or sounds is a stub that answers itself.
'use strict';
const fs=require('fs'),vm=require('vm'),J=(process.env.GAME||require('path').join(__dirname,'../../..'))+'/js/';
const stub=name=>{const f=function(){};const o={};return new Proxy(f,{get(_,k){if(k===Symbol.toPrimitive)return()=>0;if(k===Symbol.iterator)return function*(){};if(k==='then')return undefined;if(k in o)return o[k];return o[k]=stub(name+'.'+String(k))},set(_,k,v){o[k]=v;return true},apply(){return stub(name+'()')},has:()=>true})};
const real=globalThis.setTimeout;
// world: things shared between page loads
function world(o={}){return Object.assign({now:Date.UTC(2026,5,1,22,0,0),disk:new Map(),blocked:false,reloads:0,cloud:null,hidden:false,row:{v:null},hot:null,writes:0,deletes:0},o)}
function page(W,opt={}){
  const L={},on=(t,f)=>(L[t]=L[t]||[]).push(f),fire=(t,e={})=>(L[t]||[]).slice().forEach(f=>f(Object.assign({type:t},e)));
  let P=1000,raf=null;const said=[],sheets=[];
  class D2 extends Date{constructor(...a){a.length?super(...a):super(W.now)}static now(){return W.now}}
  const P0={open:true,reloaded:false};
  const el=()=>stub('el');
  const doc={get hidden(){return P0.hidden},addEventListener:on,removeEventListener:(t,f)=>{L[t]=(L[t]||[]).filter(g=>g!==f)},querySelector:q=>/dialog|post|back/.test(q)?null:el(),querySelectorAll:()=>[],fonts:null,createElement:el,documentElement:el(),body:el()};
  P0.hidden=opt.hidden??false;
  const ls={getItem:k=>{if(W.blocked)throw Error('SecurityError');return W.disk.has(k)?W.disk.get(k):null},setItem:(k,v)=>{if(W.blocked)throw Error('SecurityError');W.disk.set(k,String(v));for(const q of W.pages||[])if(q!==P0&&q.open)q.fire('storage',{key:k,newValue:String(v)})},removeItem:k=>{if(W.blocked)throw Error('SecurityError');W.disk.delete(k)}};
  const c={console,Date:D2,Math,JSON,Promise,performance:{now:()=>P},document:doc,localStorage:ls,location:{protocol:W.larder?'https:':'file:',origin:'https://pond.test',reload(){if(!P0.reloaded){P0.reloaded=true;W.reloads++}}},addEventListener:on,removeEventListener(){},matchMedia:()=>({matches:false}),innerWidth:1000,requestAnimationFrame:f=>{raf=f},setTimeout:(f,ms)=>{(P0.timers=P0.timers||[]).push(f);(P0.due=P0.due||[]).push([ms||0,f]);return 1},clearTimeout(){},navigator:{},btoa,atob,escape,unescape,encodeURIComponent,decodeURIComponent,TextEncoder,TextDecoder,isNaN,isFinite,parseInt,parseFloat,structuredClone};
  // the larder (js/larder.js): W.larder is a Map of what is in the Cache; W.how(what) may give back a promise that never comes, or one that fails
  if(W.larder){const box=(what,f)=>Promise.resolve(W.how&&W.how(what,P0)).then(()=>{if(!P0.open)return new Promise(()=>{});return f()});c.Response=class{constructor(t){this.t=t}text(){return Promise.resolve(this.t)}};
    c.caches={match:u=>box('match',()=>W.larder.has(u)?new c.Response(W.larder.get(u)):undefined),open:()=>box('open',()=>({put:(u,r)=>box('put',()=>{W.larder.set(u,r.t);W.puts=(W.puts||0)+1})})),delete:()=>box('delete',()=>W.larder.clear())}}
  if(opt.parent)c.parent=opt.parent;if(opt.vendor)c.navigator.vendor=opt.vendor;
  if(!W.closedTab)c.name=W.name||'';c.window=c;c.globalThis=c;P0.keepName=()=>{W.name=c.name};
  if(W.cloud){const at=row=>{const snap=()=>({exists:!!row.v,data:()=>row.v,metadata:{fromCache:false,hasPendingWrites:false}});
      return{onSnapshot(f){real(()=>f(snap()),1);return()=>{}},get:async()=>snap(),set:async v=>{W.writes++;row.v=v},delete:async()=>{W.deletes++;row.v=null}}};
    W.small=W.small||{v:null}; // the pond of the small paper game, kept under its own name
    c.claude={use:async n=>n==='user'?{id:async()=>'u1'}:{doc:path=>at(/paper$/.test(path)?W.small:W.row)}};}
  if(W.useHot){c.claude=c.claude||{use:async()=>null};c.claude.hot={ready:f=>f(opt.hot||{}),snapshot:f=>{P0.snap=f}}}
  vm.createContext(c);
  for(const f of ['larder','format','data','text','rares','core'])if(fs.existsSync(J+f+'.js'))vm.runInContext(fs.readFileSync(J+f+'.js','utf8'),c,{filename:f});
  const TE=c.TE;for(const n of ['audio','ui','scene','page','moments','chase','deliveries','arrivals','prizes','pairs','court','guests','letters','sky','lives','finale','icons','acts','tales','strip','box','rarepage','nest','giants','variants'])TE[n]=stub(n);
  TE.sheets={any:!!W.paper,on:false,start(save,go){go()}};TE.audio.vol={};TE.lives.on=false;TE.finale.on=false;TE.guests.now=null;TE.scene.toads=[];TE.scene.flies=[];TE.page.fetching=()=>false;TE.scene.calm=false;TE.scene.after=()=>{};TE.scene.taken=()=>false;TE.guests.left=()=>'';TE.court.news=()=>'';
  TE.ui.voice=(t)=>{said.push(t);return true};TE.ui.sayAway=r=>{P0.away=r};TE.ui.esc=t=>t;TE.ui.sheet=(h,yes,f)=>{sheets.push({h,yes,f});return stub('d')};TE.ui.spoke=()=>0;TE.deliveries.coming=()=>false;TE.scene.oops=e=>{P0.oops=(P0.oops||[]);P0.oops.push(e)};
  W.pages=W.pages||[];W.pages.push(P0);P0.fire=fire;
  let M=fs.readFileSync(J+'main.js','utf8');for(const [a,b] of module.exports.patch||[]){if(M.split(a).length!==2)throw Error('patch: '+a);M=M.replace(a,()=>b)}
  vm.runInContext(M,c,{filename:'main.js'});
  Object.assign(P0,{TE,c,said,sheets,fire,
    run(secs,step=0.5){for(let t=0;t<secs;t+=step){W.now+=step*1000;P+=step*1000;const f=raf;raf=null;if(f)f(P)}},
    sleep(secs){W.now+=secs*1000;P+=secs*1000},
    hide(){P0.hidden=true;fire('visibilitychange')},show(){P0.hidden=false;fire('visibilitychange')},
    close(){fire('pagehide');P0.open=false},timersRun(){for(const f of P0.timers||[])f()},wake(ms){const d=P0.due||[];P0.due=d.filter(q=>q[0]>ms);for(const [t,f] of d)if(t<=ms)f()}});
  Object.defineProperty(P0,'S',{get:()=>TE.game&&TE.game.state});
  return P0;
}
module.exports={patch:null,world,page,wait:ms=>new Promise(r=>real(r,ms)),save:n=>fs.readFileSync(require('path').join(__dirname,'../../kit/saves/')+n+'.save','utf8').trim()};
