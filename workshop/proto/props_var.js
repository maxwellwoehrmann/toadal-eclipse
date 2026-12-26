const GOLD='#f2b233',YOU='#93a544',TONGUE='#ff6d8a';
function sitter(c,x,y,k,col,belly,e=1){c.save();c.translate(x,y);c.scale(k,k);
 for(const o of [1.5/k,0]){const f=o?INK:col;for(const d of [-1,1]){dot(c,d*4.8,-2.2,2.6+o,f,2.1+o);dot(c,d*3.1,-8,2.4+o,f);}dot(c,0,-3.6,4.6+o,f,3.6+o);dot(c,0,-5.6,5.2+o,f,2.9+o);}
 dot(c,0,-1.7,2.8,belly,1.6);for(const d of [-1,1]){dot(c,d*3.1,-8.1,1.9,INK);dot(c,d*3.1,-8,1.45,GOLD);dot(c,d*3.1,-8.3,.95,INK,.7);}line(c,[[-3.2,-5],[0,-4.1],[3.2,-5]],.9,INK);c.restore();}
function sideways(c,x,y,k,col){c.save();c.translate(x,y);c.scale(k,k);
 for(const o of [1.4/k,0]){const f=o?INK:col;dot(c,-3.4,-2.6,3.6+o,f,2.6+o);dot(c,-1,-5,4.6+o,f,3.6+o,-.55);dot(c,2.2,-7.4,4.4+o,f,3+o,-.08);dot(c,1.8,-10.4,2.7+o,f);line(c,[[2.2,-4],[3,-1]],2+o*2,f);line(c,[[-4,-.8],[-.6,-.8]],1.6+o*2,f);}
 dot(c,2.1,-10.7,2.2,INK);dot(c,2.2,-10.5,1.7,GOLD);dot(c,2.6,-10.7,1,INK);c.restore();}
const world=(c,Y,R)=>{const g=round(0,Y,R),k=R/9;cut(c,g,'#4fa8e0','#2f74ad',0);inside(c,g,()=>{for(const p of [[[-7,-8],[0,-8],[-1,-3],[-4,.6],[-8,-3]],[[2.6,-3],[7.6,-5],[10,2],[5,6.6],[2.4,2.6]],[[-6,4],[-3,4.4],[-3,8],[-6,8]]])fill(c,curve(p.map(q=>[q[0]*k,q[1]*k+Y])),'#6db54c');});ink(c,g);};
V.round=[
 c=>{world(c,6.4,8.6);sideways(c,0,-2.4,1.2,YOU);const p=[];for(let i=0;i<=16;i++){const a=-1.08+i*(Math.PI+2.3)/16;p.push([Math.cos(a)*12.8,2.2+Math.sin(a)*15.2]);}rod(c,p,2.3,TONGUE);},
 c=>{world(c,7,11);sitter(c,0,-2.4,1.36,YOU,'#f3e3a6');rod(c,[[.4,-8.4],[2.6,-3],[4.6,4],[4.4,12],[2.8,16.6]],2.8,TONGUE);rod(c,[[-2,-17],[0,-18.4],[1.4,-16]],2.2,TONGUE,2.2);},
 c=>{ // tongue comes back up from behind, over the head
  rod(c,[[-10,2],[-12.6,-6],[-8,-15],[-1,-16.4]],2.6,TONGUE);world(c,7,10.8);sitter(c,0,-2.6,1.3,YOU,'#f3e3a6');rod(c,[[.6,-8.4],[7,-7],[9.4,1],[7.4,10],[3,16.4]],2.6,TONGUE);dot(c,0,0,.01,INK);},
 c=>{ // wrapped like a belt
  const Y=6.6,R=11,T=c=>{c.save();c.translate(0,Y);c.rotate(-.42);c.beginPath();c.ellipse(0,0,13.6,4.6,0,-.25,Math.PI+.25);c.restore();};world(c,Y,R);sideways(c,-.6,-3.4,1.12,YOU);
  for(const [w,k] of [[5.2,INK],[2.6,TONGUE]]){T(c);c.lineWidth=w;c.lineCap='round';c.strokeStyle=k;c.stroke();}},
];
const andes=(k,ty,top)=>c=>{const back=edges([[2,18.4],[11.8,2.6],[18.6,18.4]]),peak=edges([[-18.6,18.4],[-6,top],[1.8,top],[13.6,18.4]]);
 cut(c,back,'#a3b2c4','#7c8ca0',0);fill(c,edges([[11.8,2.6],[15.2,10.6],[12.6,8.6],[10.4,11.4],[7.4,9.6]]),WHITE);ink(c,back);
 fill(c,peak,'#8b9bb0');fill(c,edges([[-18.6,18.4],[-6,top],[-2.4,top],[-4.4,4],[-1,9],[-5,13.6],[-2,18.4]]),'#5f7086');
 fill(c,edges([[-6,top],[1.8,top],[6.8,6],[4,4.2],[1.8,8],[-1.6,3.8],[-4.8,8.2],[-7.8,4.4],[-11.6,6]]),WHITE);fill(c,edges([[-6,top],[-2.4,top],[-3.6,6.4],[-4.8,8.2],[-7.8,4.4],[-11.6,6]]),'#c4d3e2');ink(c,peak);sitter(c,-2.1,ty,k,'#b08850','#f6ebc6');};
V.andes=[andes(1.3,-3.6,-4.4),andes(1.42,-3,-3.8),andes(1.15,-4.8,-5.6)];
const eif=(m,d,w,rr,tilt,bw)=>c=>{c.translate(0,-13.6);c.rotate(tilt);c.translate(0,13.6);const bar=(x,y,ww,h)=>cut(c,box(x,y,ww,h,1),m,d,bw,1,-.8);
 ink(c,round(0,-14.4,rr),3.9);ink(c,round(0,-14.4,rr),1.7,'#dbe5e8');
 cut(c,c=>{c.moveTo(-1.5,-10);c.quadraticCurveTo(-2.6,7,-w,18.6);c.lineTo(-w+7,18.6);c.quadraticCurveTo(-5.4,12,0,12);c.quadraticCurveTo(5.4,12,w-7,18.6);c.lineTo(w,18.6);c.quadraticCurveTo(2.6,7,1.5,-10);c.closePath();},m,d,2,1,-.6);
 for(const s of [-1,1]){line(c,[[s*2,1.6],[s*-2.8,6]],.9,d);line(c,[[s*6.6,11.4],[s*8.6,16.6]],.9,d);}bar(-8.4,6.8,16.8,2.9);bar(-4.8,-1.8,9.6,2.7);bar(-2.8,-10.4,5.6,2.6);};
V.eiffel=[eif('#f0c056','#bf8a30',13.4,3.9,0,1.6),eif('#f0c056','#bf8a30',14.4,3.9,.12,1.4),eif('#d9a066','#a06a3a',14,3.9,0,1.5)];
