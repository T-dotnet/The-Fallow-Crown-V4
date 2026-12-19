import {PI,TAU,sin,cos,shift,arc,zero,rng,METAL,GLOW,STONE,GLAZE,CLOTH,brass,gold,gilt} from './forge.mjs';
import {slab,arch,pillar,ray,strut,stamp} from './road-craft.mjs';
import {arcade,both,chalk,nocturne,stepFlight,pedestal,icon,crossKey,cream,cobalt,kohl,hangingBanner} from './foreshore-bridge-stone.mjs';

const gilding=['d98b22','e9962c','c6791e','e0a044','e49823','ae5e18','ecad3e'];
const jade=['2f362e','132d47','1c315d','2b3e63'];
function finial(m,p,w){
 stamp(m,p,0,w,t=>{
  t.lathe(zero,[[0,.106],[.047,.138],[.09,.073],[.161,.063],[.189,.109],[.222,.037]],j=>j%2?gold:brass,METAL,9);
  strut(t,[0,.212,0],[0,.581,0],.022,gilt);
  for(const [h,b] of [[.433,.129],[.514,.069]]){
   strut(t,[-b,h,0],[b,h,0],.016,gold);
   for(const s of both)t.oval([b*s,h,0],[.025,.024,.021],gilt,METAL,6,3);
  }
  t.oval([0,.577,0],[.032,.04,.031],gold,METAL,6,4);
 });
}
// Each radial course has separate metal plates. Narrow raised straps
// follow the dome and cross the course joints like gold stitching.
function dome(m,r,p,w,h){
 const sectors=24,n=7;
 const F=(i,j,d=0)=>{
  const t=(.036+j/n*.938)*PI*.5;
  return arc(p,i*TAU/sectors,cos(t)*(w+d),sin(t)*(h+d));
 };
 for(let i=0;i<sectors;i++){
  const path=[];
  for(let j=0;j<n;j++){
   const a=F(i+.019,j+.014),b=F(i+.982,j+.014);
   m.quad(a,b,F(i+.982,j+.975),F(i+.019,j+.975),r.pick(gilding),METAL);
   m.quad(F(i,j-.023,-.003),F(i+1,j-.023,-.003),F(i+1,j+.078,-.003),F(i,j+.078,-.003),brass,METAL);
   if(!(i%2)){
    path.push(F(i,j,.013));
    const q=F(i+.494,j+.286,.012);
    m.tri(shift(q,-.021),shift(q,.022),shift(q,0,.026),j%2?gilt:gold,METAL);
   }
  }
  if(path.length){
   path.push(F(i,n,.006));
   m.tube(path,.016,gilt,METAL,5);
  }
 }
 m.lathe(p,[[0,w*.986],[.041*h,w],[.526*h,w*.818],[.837*h,w*.511],[h,w*.029]],brass,METAL,24);
 m.lathe(p,[[-.183,w*.961],[-.139,w*1.038],[-.082,w*1.038],[-.041,w],[.014,w*1.069],[.051,w*1.077],[.072,w]],
  j=>[gold,cobalt,cobalt,brass,gilt,gold][j],METAL,sectors);
 for(let j=0;j<sectors;j++){
  const q=arc(p,(j+.51)*TAU/sectors,w*1.037,-.082);
  m.oval(q,[.021,.031,.023],gilt,METAL,5,3);
 }
 finial(m,shift(p,0,h),.681);
}
// The inward faces of the loggia are visible over the bridge as well as
// in the view from behind. Keep light passing between the shafts.
function spandrel(m,r,p,w,d,yaw,blue=true){
 const a=w*.5,rad=a-.106;
 stamp(m,p,yaw,1,t=>{
  const c=[0,0,d*.5];
  arch(t,r,c,rad,rad+.097,0,PI,d,chalk,STONE,13);
  for(const side of both){
   const q=[0,0,side*(d*.5+.003)];
   t.ring(q,rad+.038,rad+.057,gold,METAL,24,'xy',0,PI);
   t.ring(q,rad,rad+.014,gilt,METAL,24,'xy',0,PI);
   for(let j=0;j<16;j++){
    const u=j*PI/16,v=(j+1)*PI/16;
    const A=ray(q,rad+.086,u),B=ray(q,rad+.086,v),h=rad+.176;
    t.quad(A,B,[B[0],h,q[2]],[A[0],h,q[2]],blue?r.pick(jade):r.pick(chalk),blue?METAL:STONE);
    if(!(j%2)){
     const a=ray(q,rad+.087,(u+v)*.5,.008*side);
     t.tri(shift(a,-.021),shift(a,.021),shift(a,0,.047),gilt,METAL);
    }
   }
   for(const s of both)crossKey(t,[s*(a-.091),a-.059,q[2]+side*.009],.078,gilt);
  }
  t.box([0,a+.087,0],[w+.063,.063,d+.053],gold,METAL);
 });
}
function column(m,r,q,h,w){
 pillar(m,r,q,h,w,chalk);
 for(let i=0;i<8;i++){
  const t=i*PI/4;
  strut(m,arc(q,t,w*1.007,.267),arc(q,t,w*.857,h-.183),.007,i%2?gold:brass,METAL,4);
 }
 m.lathe(shift(q,0,h-.207),[[-.014,w],[.027,w*1.044],[.063,w*1.241]],j=>j?cream:gilt,METAL,8);
 m.box(shift(q,0,.053),[w*3,.029,w*3],gold,METAL);
}
function landing(m,r,w,d,h,stairWidth){
 m.box([0,-h*.5-.307,0],[w-.14,h+.573,d-.14],r.pick(nocturne));
 for(const side of both){
  for(const x of both){
   for(let i=0;i<7;i++){
    const q=[(w-.341)*.5*x,-.331-(i+.477)*h/7,(d-.33)*.5*side];
    m.box(q,[.503,h/7-.014,.523],r.pick(chalk));
   }
  }
 }
 // The water doors and sealed crypts remain when the high roofs part.
 for(const side of both){
  for(const [length,depth,rot] of [[w,d,side<0?PI:0],[d,w,PI*.5*side]]){
   const q=rot===0||rot===PI?[0,-h,side*depth*.5]:[side*depth*.5,-h,0];
   stamp(m,q,rot,1,t=>{
    const span=length-.827;
    t.box([0,.52*h,-.024],[span,h-.458,.088],kohl);
    for(const s of both){
     const x=(span*.5-.117)*s;
     column(t,r,[x,.249,.057],h*.484,.118);
     t.box([x,.143,.047],[.389,.217,.364],r.pick(chalk));
    }
    const a=span*.5-.19;
    arch(t,r,[0,.494*h,.153],a-.102,a+.061,0,PI,.22,chalk,STONE,14);
    t.ring([0,.494*h,.16],a+.033,a+.047,gold,METAL,26,'xy',0,PI);
    t.box([0,h-.397,.121],[span,.118,.181],brass,METAL);
    t.box([0,h-.311,.136],[span,.096,.211],cream);
    t.box([0,.986,.063],[1.14,1.717,.094],cobalt,METAL);
    icon(t,[0,.497,.13],.937);
   });
  }
 }
 for(const [j,y] of [-.284,-.204,-.154,0].entries()){
  const w1=w+(j===2?.153:0),d1=d+(j===2?.153:0);
  slab(m,r,[0,y,0],w1,d1,j===3?.154:.091,j===2?gold:r.pick(chalk),0,.058,j===2?METAL:STONE);
 }
 // The brass threshold stays readable in reverse after the roof recedes.
 for(const rad of [.514,.677,.758])m.ring([0,.007,0],rad-.036,rad,rad>.6?gold:cobalt,METAL,32);
 m.ring([0,.006,0],.011,.477,'183974',GLAZE,32);
 crossKey(m,[0,.008,0],.429,gilt,'xz');
 for(let i=0;i<16;i++){
  const t=TAU*i/16;
  const centre=arc([0,.009,0],t,.584);
  m.ring(centre,.019,.042,i%2?gold:cobalt,METAL,8);
 }
 stepFlight(m,r,[0,2.63-h-.017,d*.5+.411],stairWidth,.469,h-2.61,4);
 for(const side of both){
  const q=[side*(w*.25+stairWidth*.25),0,d*.5-.149];
  arcade(m,r,q,(w-stairWidth)*.487,.411,3);
  pedestal(m,r,shift(q,.219*side),.194,.523);
 }
}
function flag(ctx,parent,p,s,k=1){
 const {make,updates}=ctx;
 make('Procession standard',p,m=>{
  const top=[0,2.094,0];
  strut(m,zero,top,.032,brass,METAL,6);
  strut(m,[.018,0,.019],[.018,2.094,.019],.01,gold,METAL,4);
  m.lathe(zero,[[0,.139],[.037,.159],[.097,.103],[.144,.079],[.179,.053]],j=>j%2?gold:cobalt,METAL,9);
  for(const y of [.161,1.241,1.96,2.074])m.oval([0,y,0],[.052,.066,.052],gilt,METAL,8,4);
  m.rod(top,[0,2.293,0],.063,0,gold,METAL,6);
 },parent,0,k);
 const cloth=make('Varda in the rain',p,m=>{
  const q=(u,v,d=0)=>[u*s*1.622,1.998-v*.768,d];
  for(let j=0;j<16;j++){
   const u=j/16,v=(j+1)/16;
   for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6;
    if(j>=9&&(j>11||i===2||i===3)){
     if(i===2||i===3||j===15&&(i===1||i===5)||j>=14&&i===4)continue;
    }
    m.quad(q(u,a),q(v,a),q(v,b),q(u,b),j%4===0?'8e1017':'c21b0f',CLOTH);
   }
   if(j<11)for(const y of [.043,.926])m.quad(q(u,y,.006),q(v,y,.006),q(v,y+.029,.006),q(u,y+.029,.006),gold,METAL);
  }
  for(const side of both){
   const a=q(.273,.507,.022*side);
   crossKey(m,a,.246,gilt);
   m.ring(a,.143,.152,gold,METAL,17,'xy');
  }
 },parent,0,k);
 const pos=cloth.geometry.attributes.position,rest=pos.array.slice();
 cloth.frustumCulled=false;
 updates.push(t=>{
  for(let i=0;i<rest.length;i+=3){
   const x=rest[i],y=rest[i+1],a=x*s,v=1.998-y;
   const wave=sin(a*4.43-t*4.13+p[0]+v*.6);
   pos.array[i]=x*(.96-.034*sin(a*3.79-t*3.1));
   pos.array[i+1]=y-.177*a+.071*a*wave;
   pos.array[i+2]=rest[i+2]+.143*a*wave+.066*a*cos(8*a-t*8.15+v*.49);
  }
  pos.needsUpdate=true;
 });
}
function fire(ctx,parent,p,k=1,hanging=false){
 const {make,updates,lights}=ctx;
 make(hanging?'Votive bowl':'Brazen brazier',p,m=>{
  const profile=[[0,.109],[.053,.14],[.097,.079],[.156,.042],[.202,.184],[.306,.256],[.337,.271]];
  m.lathe(zero,profile,j=>[brass,gold,cobalt,brass,'744421',gilt][j],METAL,12);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   strut(m,arc(zero,a,.08,.094),arc(zero,a,.233,.294),.011,gold,METAL,4);
  }
  if(hanging)for(let i=0;i<3;i++){
   const a=TAU*i/3;
   strut(m,arc(zero,a,.24,.31),[0,1.231,0],.013,gilt);
  }
 },parent,0,k);
 const obj=make('Taper flame',shift(p,0,.326*k),m=>{
  const r=rng(913);
  for(let i=0;i<15;i++){
   const q=arc(zero,i*2.39,r(.031,.153)),tip=shift(q,r(-.116,.107),r(.081,.318),r(-.047,.031));
   m.rod(q,tip,r(.039,.091),.001,i%3?'ffa22a':'ff4305',GLOW,5);
  }
  m.oval([0,.049,0],[.191,.074,.164],'fff08a',GLOW,11,4);
 },parent,0,k);
 updates.push(t=>{
  obj.rotation.z=.164+.137*sin(6.519*t+p[2]);
  obj.scale.y=k*(1.118+.206*cos(11.614*t+p[0]));
 });
 lights.push({obj,k,fire:true});
}
function west(ctx){
 const p=[-5.571,2.991,-5.459],{r}=ctx;
 ctx.make('West landing',p,m=>landing(m,r,3.346,2.67,p[1],1.437));
 const obj=ctx.make('Chapel of the first rain',p,m=>{
  const a=1.008,b=.968;
  for(const x of both)for(const z of both){
   const foot=[a*x,0,b*z];
   column(m,r,foot,1.197,.132);
   for(const side of both){
    const t=.202*side;
    strut(m,shift(foot,t*.61,.201),shift(foot,t*.61,.291),.023,gold);
   }
  }
  for(const x of both)for(const z of both){
   const q=[a*x,0,0],u=[0,0,b*z];
   if(x===z){
    column(m,r,q,1.201,.117);
    spandrel(m,r,[a*x,1.189,b*.5],b,.225,PI/2);
    spandrel(m,r,[a*x,1.189,-b*.5],b,.225,PI/2);
   }
   spandrel(m,r,[a*x*.5,1.189,b*z],a,.225,0);
   if(x>0)column(m,r,u,1.196,.107);
  }
  for(const [y,h,w,c] of [[1.82,.122,2.284,cobalt],[1.899,.051,2.421,gold],[1.953,.076,2.192,cream]]){
   m.box([0,y,0],[w,h,w*.963],c,c===cream?STONE:METAL);
  }
  dome(m,r,[0,2.05,0],1.181,.791);
  for(const s of both){
   const q=[s*1.634,0,-.218];
   stamp(m,q,PI*.5,1,t=>arcade(t,r,zero,1.933,.412,7));
  }
  m.box([0,.08,-.41],[1.22,.14,.552],r.pick(chalk));
  m.box([0,.196,-.41],[.681,.147,.453],kohl,GLAZE);
  m.box([0,.286,-.41],[.731,.043,.517],gold,METAL);
 });
 ctx.pieces.push({obj,p,w:1.55,d:1.22,h:3.26});
 flag(ctx,obj,[-1.421,.021,-.892],-1,1.064);
 fire(ctx,obj,[.49,.645,.379],.958,true);
 for(const s of both)fire(ctx,obj,[s*1.467,.551,1.207],.756);
}
function east(ctx){
 const p=[6.387,3.171,-4.271],{r}=ctx;
 ctx.make('East landing',p,m=>landing(m,r,2.883,2.489,p[1],1.349));
 const obj=ctx.make('Chapel of the living sovereign',p,m=>{
  for(const [j,z] of [[0,.014],[1,-.078]]){
   m.box([0,.831,z],[1.969-j*.086,1.651,1.571+j*.21],j?cobalt:r.pick(chalk),j?METAL:STONE);
  }
  for(const s of both){
   const f=s===1?0:PI;
   stamp(m,[0,0,s*.789],f,1,t=>{
    for(const a of both)column(t,r,[a*.724,0,.138],1.286,.103);
    spandrel(t,r,[0,1.023,.138],1.42,.206,0,false);
    t.box([0,.883,.027],[1.166,1.656,.076],kohl);
    icon(t,[0,.114,.072],1.011);
   });
   stamp(m,[s*1.013,0,0],s*PI/2,1,t=>{
    for(const a of both)column(t,r,[a*.566,0,.01],1.139,.091);
    spandrel(t,r,[0,1.184,0],1.192,.18,0,false);
    t.box([0,.581,-.043],[.847,1.141,.163],cobalt,METAL);
    crossKey(t,[0,.718,.061],.301,gilt);
   });
  }
  m.box([0,1.868,0],[2.248,.127,2.088],cream);
  m.box([0,1.939,0],[2.294,.047,2.127],gold,METAL);
  dome(m,r,[0,1.989,0],.986,.708);
 });
 ctx.pieces.push({obj,p,w:1.324,d:1.116,h:3.021});
 flag(ctx,obj,[1.321,.017,-.846],1,1.087);
 for(const s of both)fire(ctx,obj,[s*1.27,.513,1.091],.881);
}
export function chapels(ctx){
 const {stone:m,r}=ctx;
 west(ctx);east(ctx);
 // Distant landing at the head of the broken palace road.
 for(const s of both){
  const x=s*2.966;
  slab(m,r,[x,2.63,-5.478],1.937,1.027,3.013,r.pick(nocturne),0,.057);
  slab(m,r,[x,2.631,-5.478],1.943,1.031,.127,r.pick(chalk),0,.03);
  stamp(m,[x,0,-6.026],PI,1,t=>{
   t.box([0,2.361,0],[1.934,.292,.077],r.pick(chalk));
   t.box([0,2.171,.037],[1.973,.087,.113],gold,METAL);
   for(const a of both){
    const u=a*.816;
    for(let i=0;i<6;i++)t.box([u,.254+i*.351,.069],[.296,.337,.269],r.pick(chalk));
    t.box([u,2.131,.088],[.364,.086,.328],gold,METAL);
   }
   hangingBanner(t,[0,2.129,.176],1.118);
  });
  pedestal(m,r,[x,2.631,-5.917],.246,.728);
  fire(ctx,ctx.root,[x,3.401,-5.917],.716);
 }
 for(const x of both){
  stamp(m,[x,0,-6.052],PI,1,t=>{
   const q=[0,.978,.047];
   t.box([0,2.229,.043],[1.987,.091,.143],r.pick(chalk));
   t.box([0,2.184,.033],[1.993,.052,.147],gold,METAL);
   arch(t,r,q,.618,.761,0,PI,.193,chalk,STONE,17);
   t.ring(shift(q,0,0,.011),.647,.668,gilt,METAL,21,'xy',0,PI);
   for(const a of both){
    const u=.689*a;
    column(t,r,[u,.031,0],.982,.109);
   }
   t.box([0,.855,.008],[1.24,1.106,.037],kohl);
   for(let j=-4;j<=4;j++){
    const p=[.134*j,1.382,.044];
    t.rod(p,shift(p,0,-1.039),.021,.021,brass,METAL,5);
   }
   t.box([0,1.259,.062],[1.279,.049,.043],gold,METAL);
   crossKey(t,[0,1.92,.086],.166,gilt);
  });
 }
 arcade(m,r,[0,2.631,-5.938],7.924,.541,26);
 for(let i=-2;i<=2;i++)pedestal(m,r,[i*1.973,2.629,-5.941],.237,.662);
 for(const s of both){
  const x=s*7.046,q=[x,2.13,-1.834];
  stamp(m,q,PI*.5,1,t=>arcade(t,r,zero,2.187,.506,7));
  for(const z of both)pedestal(m,r,shift(q,0,0,z*1.09),.25,.586);
  fire(ctx,ctx.root,shift(q,0,.626,1.091),.74);
  if(s<0){
   const stand=ctx.make('Western vexillum',[s*7.053,2.637,-1.892],b=>{
    b.box([0,-.024,0],[.197,.112,.206],cream);
   });
   flag(ctx,stand,zero,s,.932);
   ctx.pieces.push({obj:stand,p:[s*7.053,2.637,-1.892],w:.198,d:.081,h:2.174});
  }
 }
}
