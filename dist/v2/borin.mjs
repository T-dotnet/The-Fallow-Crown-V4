// Borin's mill shoes are blackened by the forge. The hammered creases pick
// up the same gold as his wheat stamp. Each plate rides an existing joint.
import {Forge,TAU,PI,cos,sin,zero,shift,lerp,unit,blend,METAL,STEEL,ENAMEL,LEATHER} from '../shrine/forge.mjs';
import {coatGrid} from '../shrine/companion-weave.mjs';
import {mobileDisplay} from '../shrine/resolution.mjs';
import {engrave,direct,sides,line} from './glassfen/foes-craft.mjs';
import {frame,rays,stone,gold,garnet,amber} from '../v3/glassfen/regalia-craft.mjs';

const dressed=new WeakSet();
const iron=['172537','293a4d','485b6b','93b0bc','d8e9e7'];
const ember=['59161b','9c2619','da3b17','ff8629'];
const hide=['4d2321','713020','803727','c16e3b'];

// An eight-spoked mill wheel cast into the iron. The raised nave faces
// up and out, so the wheel reads in profile and in the steep travel view.
function wheel(m,P,r,small){
 const n=small?8:16;
 const point=(a,k,h)=>P(r*k*cos(a),r*k*sin(a),r*h);
 const ring=(k,h)=>Array.from({length:n},(_,i)=>point(i*TAU/n,k,h));
 const heel=ring(.96,-.38),rim=ring(1,.018),lip=ring(.92,.11),seat=ring(.76,.055);
 m.join(heel,rim,iron[0],STEEL);
 m.join(rim,lip,i=>gold[1+i%2],METAL);
 m.join(lip,seat,ember[2],ENAMEL);
 m.fan(seat,iron[0],STEEL,P(0,0,.095*r));
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  const foot=point(a,.18,.14),ridge=point(a,.53,.23),tip=point(a,.92,.134);
  for(const s of sides){
   const q=point(a+.176*s,.67,.112);
   m.tri(foot,q,ridge,gold[s<0?3:1],METAL);
   m.tri(ridge,q,tip,gold[s<0?2:0],METAL);
  }
 }
 stone(m,small,(x,y,h)=>P(x,y,h+r*.21),r*.375,garnet);
}

// Octagonal retaining shoes hug the original striking flats. No metal
// projects past the striking plane, along the grip or beyond the tip.
function strikingShoes(m,small){
 const head=new Forge();
 for(const s of sides){
  const lip=(h,r)=>Array.from({length:8},(_,j)=>{
   const a=PI/8+j*PI/4;
   return [r*sin(a),s*h,r*cos(a)];
  });
  const edge=lip(.162,.108),cheek=lip(.188,.108),end=lip(.202,.097);
  head.join(lip(.142,.081),edge,iron[2],STEEL);
  head.join(edge,cheek,iron[0],STEEL);
  head.join(cheek,end,i=>iron[3+i%2],STEEL);
  head.join(end,lip(.208,.077),iron[2],STEEL);
  // Leave a polished striking face around the worn mill mark.
  const surface=s<0?.2115:.2095;
  head.join(lip(surface,.061),lip(surface,.055),iron[1],STEEL);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   const mark=(r,da=0)=>[r*sin(a+da),s*surface,r*cos(a+da)];
   head.tri(mark(.017),mark(.041,-.24),mark(.05),iron[1],STEEL);
   head.tri(mark(.017),mark(.041,.24),mark(.05),iron[3],STEEL);
   if(!small)for(const d of sides){
    // Radial scores in the work-hardened outer face.
    head.tri(mark(.061,d*.06),mark(.061,d*.092),mark(.069,d*.099),iron[1],STEEL);
   }
  }
  head.join(lip(.155,.101),lip(.164,.11),gold[2],METAL);
  head.join(lip(.185,.11),lip(.19,.109),gold[1],METAL);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   const q=(u,y,z=0)=>[(.102+z)*sin(a)+u*cos(a),s*y,(.102+z)*cos(a)-u*sin(a)];
   const c=q(0,.175,.005);
   for(const d of sides){
    head.tri(c,q(0,.165),q(.025*d,.175),gold[d<0?2:1],METAL);
    head.tri(c,q(.025*d,.175),q(0,.184),gold[d<0?1:3],METAL);
   }
   if(!small)for(const d of sides){
    head.rod(q(.036*d,.175,-.004),q(.036*d,.175,.002),.0048,.004,gold[2],METAL,5);
   }
  }
  // Glowing red wedges and their steel ties stand proud at the four
  // corners, framing the original grain stamp on both cheeks.
  for(const d of sides){
   const q=(x,y,z)=>[x,s*y,d*z];
   const foot=q(0,.083,.079),top=q(0,.114,.104);
   const shade=q(0,.136,.071),peak=q(0,.109,.115);
   for(const k of sides){
    const p=q(k*.042,.102,.089);
    head.tri(foot,p,peak,ember[k<0?3:1],ENAMEL);
    head.tri(top,shade,p,iron[k<0?3:1],STEEL);
    head.tri(peak,p,top,gold[2],METAL);
    const rib=[q(.086*k,.089,.023),q(.073*k,.077,.064),q(.045*k,.065,.082),q(.016*k,.064,.081)];
    head.tube(rib,[.007,.009,.006,.002],gold[2],METAL,small?4:6);
   }
  }
  if(!small){
   const side=frame([s*.079,0,0],[s,0,0]);
   for(let i=-1;i<=1;i++){
    const middle=i===0;
    const P=(x,y,h=0)=>side(x,i*.044+y,h);
    const r=middle?.027:.018;
    for(const d of sides){
     head.tri(P(0,-r),P(d*.014,0),P(0,0,.006),iron[d<0?1:3],STEEL);
     head.tri(P(0,r),P(d*.014,0),P(0,0,.006),gold[d<0?1:2],METAL);
    }
   }
  }
 }
 m.stamp(head,[0,.714,0],.112,1,0,-PI/2);
 // The octagonal crown cap and the two jaws that brace the head.
 m.lathe(zero,[[.592,.035],[.606,.043],[.628,.041],[.653,.058]],j=>[gold[2],ember[1],gold[1]][j],METAL,8,0,.14,null,false);
 m.lathe(zero,[[.798,.049],[.807,.046],[.818,.038]],j=>gold[1+j],METAL,8,0,0,null,false);
 for(const d of sides){
  m.tube([[0,.554,.024*d],[0,.612,.047*d],[0,.645,.073*d],[0,.672,.069*d]],
   [.006,.017,.015,.005],iron[3],STEEL,small?4:7);
  stone(m,small,frame([0,.618,.062*d],[0,-.32,d]),.015,amber);
 }
}

// The overhanging cap is rolled down over a separate fan of scales. Keep
// its inboard edge below the sheepskin and its lower edge above the elbow.
function shoulder(m,s,small){
 const n=small?10:16;
 const blank=(r,h,d=0)=>Array.from({length:n},(_,i)=>{
  const a=(i+.5)*TAU/n;
  return [s*(.024+.101*r*cos(a)),h-.022*r*cos(a)+d*(i%2),.118*r*sin(a)];
 });
 const trim=blank(1.03,.01),edge=blank(1.075,.022),roll=blank(1.066,.034);
 m.join(blank(.88,-.033),trim,iron[1],STEEL);
 m.join(trim,edge,gold[1],METAL);
 m.join(edge,roll,i=>gold[i%3?2:3],METAL);
 const mid=blank(.817,.059,.005),peak=blank(.418,.072,.003);
 if(globalThis.document?.documentElement?.dataset?.edition==='v3'){
  // Two chased rings follow the dome above the gold hem. The reflected
  // sky turns across the rings while the little mill windows stay sharp.
  const first=m.tags.length,rows=[roll,mid,peak];
  const normals=[.99,.58,.22].map(slope=>roll.map((_,i)=>{
   const a=(i+.5)*TAU/n;
   return unit([s*(.218+slope*cos(a)),1,.856*slope*sin(a)]);
  }));
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,a=rows[j],b=rows[j+1],u=normals[j],v=normals[j+1];
   const tint=j?1+i%2:i%3?2:1;
   m.quad(a[i],a[k],b[k],b[i],blend(ember[tint],ember[2],.53),ENAMEL,[u[i],u[k],v[k],v[i]]);
  }
  coatGrid(m,first,n,2,'etch',{repeat:2});
 }else{
  m.join(roll,mid,i=>ember[i%3?2:1],ENAMEL);
  m.join(mid,peak,i=>ember[1+i%2],ENAMEL);
 }
 m.fan(peak,iron[1],STEEL,[s*.026,.077,0]);
 for(let i=0;i<n;i+=2){
  const a=roll[i],b=roll[i+1],c=mid[i],d=mid[i+1];
  const tip=shift(lerp(c,d,.5),s*.002,.005);
  const foot=shift(lerp(a,b,.5),s*.002,.004);
  // Arched openings under the rolled rim, like windows at the mill.
  for(const k of sides){
   const v=shift(lerp(lerp(a,b,k<0?.176:.824),lerp(c,d,k<0?.222:.778),.406),0,.0025);
   const shade=shift(lerp(foot,tip,.669),0,.002);
   m.tri(foot,v,shade,iron[k<0?0:1],STEEL);
   m.tri(shade,v,tip,ember[k<0?2:3],ENAMEL);
   if(!small)m.tube([lerp(foot,k<0?a:b,.773),v,tip],[.0027,.003,.0013],gold[k<0?1:2],METAL,4);
  }
 }
 for(let i=-2;i<=2;i++){
  const q=(x,u,h=0)=>{
   const a=i*.611+x*.331;
   const r=.103+.018*sin(2.35*u)+.012*h;
   return [s*(.019+r*cos(a)),.002-(.161-.018*Math.abs(i))*u-.022*cos(a),(.016+r)*sin(a)];
  };
  const rows=[[.04,.69,0],[.294,1,.46],[.72,.955,.77],[.88,.71,.91],[1,.075,1]];
  const points=rows.map(([u,w,r])=>[q(-w,u),q(-w*.77,u,.33),q(0,u,r),q(w*.77,u,.33),q(w,u)]);
  for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j];
   for(let k=0;k<4;k++){
    const hem=j===4||k===0||k===3;
    m.quad(a[k],a[k+1],b[k+1],b[k],hem?gold[k<2?2:1]:iron[k],hem?METAL:STEEL);
   }
  }
  if(!small)for(const k of sides){
   m.rod(q(.55*k,.35,.404),q(.55*k,.35,1.13),.0051,.0037,gold[2],METAL,5);
  }
 }
 wheel(m,frame([.119*s,.021,.027],[.976*s,.645,.242]),.057,small);
}

// A second layer of hide kicks out over his working knee. The curled
// edges and two stitched darts keep the apron readable during a stride.
function apron(m,small){
 const n=small?8:14;
 const P=(x,u,h=0)=>[
  x*(.112+.034*u)-.008*u,
  .017-u*(.325-.079*Math.abs(x)**1.37),
  .126+.081*sin(1.537*u)+.015*u-.036*x*x-.011*x+.007*cos(8*x)*u+h
 ];
 const row=v=>line(n,t=>P(t*2-1,v));
 const levels=[0,.08,.32,.56,.77,.92,.97,1];
 for(let i=1;i<levels.length;i++){
  const edge=i===6;
  m.join(row(levels[i-1]),row(levels[i]),j=>edge?gold[1]:hide[i===1||i===7?0:1+(j%5===1)],edge?METAL:LEATHER,false);
 }
 for(const s of sides){
  const edge=line(6,t=>P(s,t,.003));
  m.tube(edge,.004,gold[1],METAL,4);
  if(!small)for(let j=0;j<11;j++){
   m.rod(P(.878*s,.098+j*.072,.004),P(.878*s,.14+j*.072,.004),.0018,.0015,hide[3],LEATHER,4,false);
  }
  const stalk=(t,u=0,h=0)=>P(s*(.732*t+u),.746-.521*t+.078*sin(t*PI),.006+h);
  m.tube(line(10,t=>stalk(t)),.003,hide[3],LEATHER,4);
  for(let j=0;j<6;j++){
   const t=.105+j*.131;
   for(const k of sides){
    const a=stalk(t),b=stalk(t+.17,k*.117),c=stalk(t+.097,k*.113,.009);
    const l=stalk(t+.123,k*.05),r=stalk(t+.06,k*.148);
    const loop=[a,r,b,l];
    loop.forEach((v,i)=>m.tri(v,loop[(i+1)%4],c,gold[i<2?1:2],METAL));
   }
  }
 }
 const point=P(0,.743,.009);
 const seal=frame(point,[0,-.143,1]);
 rays(m,seal,.046,10);stone(m,small,seal,.021,garnet,gold,1.22);
}

// Ridged steel over the outside of the arm and shin. It stops short of
// the wrist so the smith can bring the hammer around his body.
function splint(m,s,small,leg){
 const q=(x,u,h=0)=>{
  const a=leg?.42+x*.881:.96+x*1.085;
  const r=(leg?.061-.011*u:.059-.017*u)+h;
  return [s*r*sin(a),leg?-.063-.171*u:-.015-.139*u,(r+(leg?.017:.005))*cos(a)];
 };
 const strips=[[0,.42],[.14,.829],[.245,1],[.91,.64],[1,.24]];
 const rows=strips.map(([u,w])=>[q(-w,u),q(-.754*w,u,.005),q(0,u,.017),q(.754*w,u,.005),q(w,u)]);
 for(let j=1;j<rows.length;j++)for(let k=0;k<4;k++){
  const a=rows[j-1],b=rows[j],edge=k===0||k===3||j===1;
  m.quad(a[k],a[k+1],b[k+1],b[k],edge?gold[k<2?1:2]:iron[k],edge?METAL:STEEL);
 }
 for(const d of sides){
  m.tri(q(0,.287,.019),q(.421*d,.321,.013),q(0,.751,.019),d<0?ember[1]:ember[3],ENAMEL);
  if(!small)for(const u of [.29,.74])m.rod(q(.41*d,u,.011),q(.41*d,u,.017),.004,.003,gold[2],METAL,5);
 }
}

// Workboots with a hammered steel box over the toes. Keep the leather
// above the existing sole, which still sets the exact rolling contact.
function forgeBoot(m,small){
 const n=small?12:18;
 const P=(a,y,w,front,back)=>{
  const c=cos(a);
  return [w*sin(a)*(1+.31*Math.max(0,c)),y,.5*(front+back+c*(front-back))];
 };
 const last=[
  [-.054,.057,.152,-.076],[-.049,.061,.164,-.079],[-.038,.061,.164,-.079],
  [-.013,.059,.15,-.078],[.001,.058,.133,-.075],[.023,.052,.08,-.071]
 ];
 const hoops=last.map(r=>Array.from({length:n},(_,i)=>P(TAU*i/n,...r)));
 for(let i=1;i<hoops.length;i++){
  m.join(hoops[i-1],hoops[i],i===1?hide[3]:i===2?hide[0]:hide[1],LEATHER);
 }
 const edge=(u,j)=>{
  const [y,w,toe,heel]=last[j],p=P(u*1.263,y,w+.0024,toe+.002,heel);
  const trim=j===5?lerp(P(u*1.263,.001,.0604,.135,-.075),p,.23):p;
  return shift(trim,0,.002-.01*u*u,0);
 };
 const rows=last.map((_,j)=>line(small?6:10,t=>edge(2*t-1,j)));
 for(let i=2;i<rows.length;i++){
  const lip=i===2||i===5;
  m.join(rows[i-1],rows[i],j=>lip?gold[i===2?1:2]:iron[1+(j%4===1)],lip?METAL:STEEL,false);
 }
 for(const s of sides){
  const path=[edge(s*.328,2),edge(s*.414,3),edge(s*.439,4),edge(s*.571,5)];
  m.tube(path,[.002,.0026,.0026,.002],iron[3],STEEL,small?3:5);
  if(!small){
   const base=edge(.82*s,3);
   m.rod(base,shift(base,.004*s,.002,.004),.004,.0035,gold[2],METAL,5);
  }
 }
}

export function dressBorin(ally,art){
 if(ally?.id!=='smith'||dressed.has(ally))return ally;
 const canvas=art?.gl?.domElement;
 const small=mobileDisplay()||Math.min(canvas?.clientWidth||globalThis.innerWidth||Infinity,
  canvas?.clientHeight||globalThis.innerHeight||Infinity)<=560;
 engrave(ally.sword,m=>strikingShoes(m,small));
 engrave(direct(ally.rig),m=>apron(m,small));
 for(const {sign,shoulder:arm,elbow} of ally.arms){
  engrave(direct(arm),m=>shoulder(m,sign,small));
  engrave(direct(elbow),m=>splint(m,sign,small,false));
 }
 for(const {sign,shin,foot} of ally.legs){
  engrave(direct(shin),m=>splint(m,sign,small,true));
  engrave(direct(foot),m=>forgeBoot(m,small));
 }
 dressed.add(ally);
 return ally;
}
