import {sin,cos,smooth,shift,CLOTH,METAL} from '../../shrine/forge.mjs';
import {gold,bronze,ink,red,sides} from './gilding.mjs';

// The bird points along local +Z. Bank into the turn, lift briefly
// on the downstroke, then coast with the long primaries swept back.
export function bird(piece,title,centre,scale,phase,dove=false){
 const plumage=dove?'fff2d6':ink,shade=dove?'bfbbbf':'243f58',wing=dove?'e8dbc4':'183453';
 const rate=dove?.773:1.027,span=dove?1.906:1.462;
 const flight={radius:.747,pose(o,t){
  const u=t*rate+phase;
  const dx=-span*sin(u),dz=1.061*cos(u);
  const dy=.263*cos(u*2+.146);
  o.position.set(centre[0]+span*cos(u),centre[1]+.1315*sin(u*2+.146),centre[2]+1.061*sin(u));
  o.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),.301+.148*cos(2*u),'YXZ');
 }};
 piece(title,centre,0,(m,joint)=>{
  m.oval([0,0,0],[.083,.081,.217],plumage,CLOTH,9,5);
  m.oval([0,.045,.176],[.069,.074,.084],plumage,CLOTH,8,4);
  m.rod([0,.053,.233],[0,.032,.327],.032,0,dove?bronze:gold,METAL,5);
  if(dove){
   m.rod([-.086,-.072,-.037],[.09,-.072,-.037],.027,.027,'f9d898',CLOTH,7);
   m.rod([-.013,-.072,-.037],[.013,-.072,-.037],.034,.034,red,CLOTH,7);
  }
  for(const s of sides){
   m.oval([.06*s,.067,.196],[.012,.013,.012],ink,CLOTH,5,3);
   m.tri([0,.017,-.266],[.143*s,.008,dove?-.336:-.439],[.04*s,.02,-.096],shade,CLOTH);
   m.tri([0,.017,-.266],[.04*s,.02,-.096],[0,-.013,-.066],plumage,CLOTH);
   const shoulder=[s*.044,.046,.048],elbow=.247;
   // The wrist and hand are attached to the rotating arm. A small
   // delay at the wrist bends each feather fan during recovery.
   const arm=joint(title+' · arm '+s,shoulder,b=>{
    b.quad([0,0,.074],[s*elbow,0,.084],[s*elbow,0,-.076],[0,-.017,-.178],wing,CLOTH);
    b.tri([0,0,.074],[s*elbow,0,.084],[s*.139,.033,-.027],plumage,CLOTH);
   },(o,t,still)=>{
    const drive=still?0:smooth(-.32,.37,sin(t*1.704+phase));
    const a=t*(dove?14.316:17.645)+phase*2;
    o.rotation.z=s*(.216+drive*.759*sin(a));
    hand.rotation.z=s*(-.136+drive*.534*(sin(a-.765)-sin(a)));
   });
   const hand=joint(title+' · hand '+s,[elbow*s,0,0],b=>{
    const A=[0,0,.084],B=[0,0,-.076],C=[s*.25,.016,-.069];
    b.tri(A,B,C,plumage,CLOTH);
    for(let i=0;i<6;i++){
     const tip=[s*(.354-.046*i),-.038,-.163-.026*i];
     b.tri(shift(A,0,0,-.027*i),tip,shift(B,0,0,.017*i),i%2?wing:shade,CLOTH);
    }
   });
   arm.add(hand);
  }
 },{scale,flight});
}
