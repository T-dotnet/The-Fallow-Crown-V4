import {Forge,group,zero,shift,arc,sin,cos,dot,sub,TAU,METAL,GLOW,ENAMEL} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {facade} from './apse-relief.mjs';

// Same spring and bearing as the existing sanctuary in shrine/island.mjs.
// The artwork can be attached directly to that mesh to inherit its cutaway.
const origin=[2.6,2.23,-3.95],bearing=-.41;
const bronze='81431e',gold='f4b342',leaf='ffe295',ruby='971822';
// World position of the upper ray on the gable's star.
export const apseSummit=Object.freeze([2.666,5.935,-4.102]);

function standaloneCutaway({yaw=bearing,pitch=.376,look=zero,span=14}){
 const toward=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
 return dot(toward,sub([2.6,2.4,-3.96],look))<(span<5.24?.84:2.55);
}

function lamp(m,small){
 const n=small?8:12;
 // A closed suspension ring and three fine chains meet at the rim of
 // a pierced oil bowl. There is no light plane in the arcade openings.
 m.rod([0,.064,0],[0,-.094,0],.024,.016,bronze,METAL,6);
 const eye=[0,-.101,0];
 const ring=Array.from({length:n+1},(_,j)=>shift(eye,.038*sin(TAU*j/n),.051*cos(TAU*j/n)));
 m.tube(ring,.009,gold,METAL,4);
 for(let i=0;i<3;i++){
  const a=i*TAU/3;
  const from=arc(eye,a,.015,-.037),to=arc(eye,a,.139,-.419);
  m.rod(from,to,.007,.008,leaf,METAL,4,false);
  if(!small)m.oval(arc(eye,a,.077,-.225),[.016,.031,.016],gold,METAL,6,3);
 }
 const bowl=[0,-.531,0];
 m.lathe(bowl,[[-.246,.009],[-.179,.051],[-.151,.041],[-.134,.068],
  [-.127,.066],[-.073,.138],[-.059,.123],[-.016,.14],[.025,.162],[.041,.163],[.05,.117]],
  j=>[gold,bronze,leaf,bronze,ruby,gold,bronze,ruby,gold,leaf][j],METAL,n,0,.12);
 for(let i=0;i<n;i++){
  const S=(k,h,r)=>arc(bowl,(i+k)*TAU/n,r,h);
  const rim=S(0,.045,.144),tip=S(0,.139,.118),mid=S(0,.079,.147);
  for(const s of [-.43,.43]){
   const p=S(s,.054,.137);
   m.tri(p,rim,mid,bronze,METAL);
   m.tri(p,mid,tip,s<0?leaf:gold,METAL);
  }
  if(!small){
   const edge=S(0,-.026,.146);
   m.tri(S(-.43,.007,.159),edge,S(.43,.007,.159),gold,METAL);
  }
 }
 // A ruby glass well around an amber core. Both use the existing
 // lacquer shader, including the shared clock for reduced motion.
 m.lathe(bowl,[[.027,.101],[.094,.111],[.172,.074],[.183,.081],[.207,.071]],
  i=>[ruby,'df4614',gold,bronze][i],ENAMEL,n);
 for(const s of [-1,1])m.oval(shift(bowl,0,.125,s*.097),[.055,.079,.023],'ff9022',GLOW,n,4);
 m.rod(shift(bowl,0,.194),shift(bowl,.017,.327),.054,0,'ffce54',GLOW,6);
}

export function buildApse(art,arch){
 const canvas=art.gl?.domElement;
 const small=mobileDisplay()||Math.min(canvas?.clientWidth||Infinity,canvas?.clientHeight||Infinity)<=560;
 const root=group(arch||art.solids,origin);
 root.name='Glassfen · The five gables';
 root.rotation.y=bearing;
 const masonry=new Forge(),metalwork=new Forge();
 facade(masonry,small);
 const relief=masonry.bake(root,art.paint);
 relief.name='Gilded archivolt and cupolas';
 lamp(metalwork,small);
 // The two pendants share their bowl geometry. Each origin is at
 // the top of the hook, inside the soffit of the outer bay.
 const west=metalwork.bake(root,art.paint),east=west.clone();
 root.add(east);
 west.name='West vigil';east.name='East vigil';
 west.position.set(-3.61,1.653,-.106);
 east.position.set(3.61,1.653,-.106);
 const lamps=[west,east];
 let disposed=false;
 function tick(t,view={},reduced=false){
  if(disposed)return;
  // The eastern springing sits just behind J1. Cut the relief away
  // before its gem projects over a character on that landing.
  root.visible=cos((view.yaw??bearing)-bearing)>.45&&(arch?arch.visible:standaloneCutaway(view));
  if(!root.visible)return;
  lamps.forEach((piece,i)=>{
   const wind=reduced?0:.058*sin(1.58*t+.63*i)+.023*sin(.91*t+1.147*i);
   piece.rotation.set(wind*.48,wind*.76,wind);
  });
 }
 function dispose(){
  if(disposed)return;
  disposed=true;
  root.removeFromParent();
  relief.geometry.dispose();west.geometry.dispose();
  root.clear();
 }
 return {root,tick,dispose};
}
