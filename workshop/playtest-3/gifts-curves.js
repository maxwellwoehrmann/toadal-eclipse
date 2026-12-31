const cl=(v,a,b)=>v<a?a:v>b?b:v;
const up=(S,per,top)=>Math.min(top,1+per*Math.max(0,S.life.metas-5)); // from the seventh life on
const cap=(share,L)=>(kind,S,g,secs)=>{ if(kind==='rate'||kind==='buff')return 1; const l=L(S); if(!secs)return l; const want=g.seconds(secs)*l; return want>0?Math.min(want,Math.max(20,share*S.run.made))/g.seconds(secs):l; };
const life=(f)=>(kind,S,g,secs)=>kind==='rate'||kind==='buff'?1:f(S);
const eat=S=>S.course+10*S.galaxy;
module.exports={
  H:cap(.5,S=>eat(S)?3:up(S,.1,2)),
  G:cap(1,S=>eat(S)?2:up(S,.025,1.25)),
  R:cap(.5,S=>eat(S)?3:up(S,.05,1.5)), R4:cap(.5,S=>eat(S)?4:up(S,.1,2)),
  cap50:cap(.5,S=>1), cap25:cap(.25,S=>1),
  capup50:cap(.5,S=>up(S,.05,1.5)+(eat(S)?.5:0)), capup25:cap(.25,S=>up(S,.05,1.5)+(eat(S)?.5:0)),
  capup25b:cap(.25,S=>eat(S)?3:up(S,.1,2)),
  life5:life(S=>eat(S)?2:cl(.5+.1*Math.max(0,S.life.metas-3),.5,1.5)),
  life5b:life(S=>eat(S)?3:cl(.5+.1*Math.max(0,S.life.metas-3),.5,1.5)),
};
