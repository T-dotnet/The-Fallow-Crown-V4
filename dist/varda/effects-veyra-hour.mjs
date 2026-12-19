// The bridge clock, carried into the field. The hand is Veyra's actual
// key. The eight watches close in reverse order before the escapement
// locks and the pending enemy orders are bound to their original tiles.
import {Forge,group,add,mul,lerp,arc,shift,zero,PI,TAU,sin,cos,smooth,
 METAL,ENAMEL,GLOW,gold,gilt,brass} from '../shrine/forge.mjs';
import {imperialKey} from '../shrine/foreshore-veyra-regalia.mjs';
import {foil,pearl,ice,wine,gilt as sun} from '../v2/effects-paint.mjs';
import {pulse,impact,place,lift,flight,ribbon,grain} from '../v2/effects-strokes.mjs';
import {frame,cut} from './scene-lens.mjs';

const lapis='142857',sea='13515d',rust='922534',silk='fff1bc',mint='72edd3';
const onFace=(a,r,z)=>[r*sin(a),r*cos(a),z];
function face(m){
 const circle=(r,z)=>Array.from({length:48},(_,i)=>onFace(TAU*i/48,r,z));
 // A warm rim with a raised lip casts a narrow shadow on the red scale.
 let last=circle(1.08,-.082);
 m.fan(last,lapis,ENAMEL,zero);
 for(const [r,z,tone,tag=METAL] of [[1.155,-.038,brass],[1.155,.045,gold],
  [1.12,.071,gilt],[1.084,.071,gold],[1.053,.05,brass],[1.053,.03,brass],
  [.865,.03,rust,ENAMEL],[.845,.054,silk],[.82,.03,gold],[.768,.028,sea,ENAMEL],[.75,.031,gilt]]){
  const rim=circle(r,z);
  m.join(last,rim,tone,tag);last=rim;
 }
 m.fan(last,lapis,ENAMEL,[0,0,.014]);
 for(let i=0;i<48;i++){
  const a=i*TAU/48;
  const mark=(d,r,z=.049)=>onFace(a+d,r,z);
  const major=i%6===0;
  m.tri(mark(-.019,1.036),mark(.019,1.036),mark(0,major?.878:.972,.057),major?silk:gold,METAL);
  if(i%2===0)m.oval(mark(0,1.106,.071),[.021,.021,.018],major?mint:silk,major?GLOW:METAL,5,3);
  if(!major)continue;
  // Cloisonné spokes split down the central rib. Outside the bezel
  // eight short points match the rays on the granary bridge.
  for(const side of [-1,1]){
   m.tri(mark(0,.138),mark(.176*side,.28),mark(0,.74,.072),side>0?gilt:gold,METAL);
   m.tri(mark(.176*side,.28),mark(0,.74,.072),mark(.307*side,.411),sea,ENAMEL);
   m.tri(mark(.093*side,1.139,.013),mark(0,1.367,.008),mark(0,1.145,.123),side>0?gilt:gold,METAL);
  }
  m.oval(mark(0,.935,.064),[.056,.056,.034],gold,METAL,8,3);
  m.oval(mark(0,.935,.087),[.039,.039,.029],i%12?silk:mint,GLOW,6,3);
 }
}
// Each brake is an articulated wing. Thin rolled edges and an engraved
// midrib all follow the same curved vane, even during the opening beat.
function brake(m,side){
 for(let i=0;i<6;i++){
  const reach=1.663-.102*i,rise=1.025-.334*i;
  const point=(u,v,h=0)=>{
   const w=.153*(.1+.9*sin(PI*u)**.67)*v;
   return [side*(u*reach-w*rise*.52),u*rise-.302*sin(u*PI)+w,
    .211*sin(PI*u)-.171*u*u+.023*i+h];
  };
  const row=(v,h)=>Array.from({length:10},(_,j)=>point(j/9,v,h));
  const spine=row(0,.056);
  for(const s of [-1,1]){
   const outer=row(s,0),inner=row(.805*s,.009);
   m.join(outer,inner,s>0?gilt:gold,METAL,false);
   m.join(inner,spine,i%2?lapis:sea,ENAMEL,false);
   for(const u of [.298,.489,.676])m.tri(point(u,0,.06),point(u+.128,.741*s,.016),point(u+.037,0,.06),gold,METAL);
  }
  m.tube(spine,[.021,.019,.018,.017,.015,.013,.011,.009,.006,.001],gilt,METAL,4);
 }
}
function mechanism(art,root){
 const part=(name,offset,make)=>{
  const m=new Forge();make(m);
  const mesh=m.bake(root,art.paint,offset);mesh.name=name;
  return mesh;
 };
 part('The eight watches',zero,face);
 const key=part('Veyra’s key',[0,0,.185],m=>{
  imperialKey(m);
  m.oval([0,0,.042],[.116,.116,.056],gilt,METAL,12,4);
  m.oval([0,0,.079],[.079,.079,.061],rust,ENAMEL,9,4);
 });
 const wings=[-1,1].map(side=>part('Feather brake',[side*.948,.095,-.093],m=>brake(m,side)));
 return {key,wings};
}
function stage(board,e,seaLevel){
 const targets=e.tiles.map((id,i)=>{
  const at=board.point(id);
  const p=[at[0],Math.max(at[1],seaLevel)+.075,at[2]];
  return {p,aim:lift(p,e.stopped[i]==='boss'?1.59:e.stopped[i]==='thorn'?.54:.889)};
 });
 const source=board.point(e.from);
 const centre=targets.length?mul(targets.map(t=>t.p).reduce(add,zero),1/targets.length):source;
 const pivot=lerp(source,centre,.57);
 pivot[1]=Math.max(source[1],...targets.map(t=>t.p[1]))+3.21;
 return {targets,pivot};
}
function bind(f,start,{p,aim},i,t){
 const q=smooth(.246+i*.022,impact,t),seal=pulse(t,.36,.46,.683,.912);
 const fly=pulse(t,.229,.381,.46,.68),stop=smooth(.337,impact,t);
 const thread=u=>flight(start,aim,u,.733);
 ribbon(f,thread,sun,.864*fly,.039,22,smooth(.424,.664,t),q,foil);
 f.gleam(thread(q),.283,pearl,fly,t*4.31);
 // A pair of brass arcs clamp shut at contact. Droplets stand still
 // between them, then unwind and rise through the locked ring.
 f.ring(p,.485,.019,foil,seal,28);
 for(const side of [-1,1]){
  const a=side*PI*.5+(1-stop)*4.1;
  f.ring(aim,.49,.022,sun,seal,19,f.x,f.y,a-1.446,2.892);
  const pin=add(aim,mul(f.y,.43*side));
  f.gem(pin,add(pin,mul(f.y,.154*side)),.044,wine,foil,seal,t);
 }
 const v=smooth(.638,.948,t);
 for(let j=0;j<14;j++){
  const h=grain(i*31+j),a=TAU*j/14+stop*.684+v*1.87;
  const tip=arc(p,a,.473-.167*v,.21+h*1.31+v*.949);
  f.line(tip,lift(tip,-.052-.101*v),.014,j%3?sun:ice,seal,seal*.09);
 }
 f.gleam(aim,.379,foil,seal*.747,PI*.25);
}
export function veyraHour(art,board){
 const root=group(art.actors);
 root.name='Summon · Veyra’s Hour';root.visible=false;
 let rig;
 function camera(s,e,t,ratio,wide){
  const {pivot,targets}=stage(board,e,art.u.sea.value);
  const ends=[shift(pivot,-2.56),shift(pivot,2.56),lift(pivot,1.402),lift(pivot,-1.402)];
  const close=frame(ends,ratio,-.565+1.112*t,.118,6.14,.413);
  const all=frame([...ends,...targets.flatMap(t=>[t.p,t.aim])],ratio,-.126-.231*t,.399,7,.821);
  return cut(wide,close,all,t,.254,.441);
 }
 function update(f,s,e,t){
  rig??=mechanism(art,root);
  const {pivot,targets}=stage(board,e,art.u.sea.value);
  const rise=pulse(t,.012,.164,.729,.974),turn=smooth(.121,impact,t);
  const clasp=pulse(t,.362,impact,.52,.734),open=pulse(t,.063,.222,.627,.854);
  const angle=-.628+TAU*1.1*turn+.066*sin(PI*clasp);
  root.position.set(...lift(pivot,.082*sin(TAU*t)));
  root.rotation.set(-.182-.163*turn,-.244+.067*sin(TAU*t),0,'YXZ');
  root.scale.setScalar(Math.max(.0001,rise));
  rig.key.rotation.z=angle;
  rig.wings.forEach((wing,i)=>{
   const side=i*2-1;
   wing.rotation.set(.039,side*(.718-.638*open),side*(-1.35+1.415*open-.276*clasp),'YXZ');
  });
  root.updateMatrixWorld(true);
  const source=place(rig.key,[0,.871,.036]);
  const centre=place(root,[0,0,.299]);
  art.u.night.value=Math.min(.845,art.u.night.value+.242*rise);
  f.glow(pivot,2.46,ice,.246*rise);
  f.gleam(source,.379,foil,.877*rise,angle);
  f.gleam(centre,.509,pearl,clasp*.753,-angle);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   const p=place(root,onFace(a,1.326,.063));
   f.gleam(p,.2,foil,rise*(.57+.389*cos(a+angle)),a);
  }
  for(const [i,target] of targets.entries())bind(f,source,target,i,t);
  f.illuminate(centre,sun,.59*rise+.774*clasp,.09*clasp);
 }
 return {root,camera,update};
}
