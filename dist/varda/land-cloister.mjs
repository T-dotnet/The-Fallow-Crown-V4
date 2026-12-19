// The sisters dry long towels between the chapel and the wards. The small
// striped hems are always out. Only the rescue signals bear the ward cross.
import {PI,sin,cos,shift,rng,GLAZE,WOOD,CLOTH,METAL,STONE,gold,gilt,brass,ivory} from '../shrine/forge.mjs';
import {arch,strut} from '../shrine/road-craft.mjs';
import {both,disc,chalk,jade} from '../shrine/winter-trim.mjs';
import {leaf} from '../shrine/garden.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';

const enamel='104b52',cinnabar='ad2918';

export function crest(m,p){
 const at=z=>shift(p,0,0,z);
 // A recessed stay joins the medallion to the slope on the reverse view.
 m.rod(at(-.753),at(-.018),.096,.178,brass,METAL,8);
 disc(m,p,.424,enamel,GLAZE);
 m.ring(at(.008),.392,.424,gilt,METAL,24,'xy');
 disc(m,at(.023),.348,ivory,GLAZE);
 crossKey(m,at(.041),.281,cinnabar,'xy',GLAZE);
 for(const s of both){
  m.box(shift(p,.517*s,-.174),[.388,.098,.094],enamel,GLAZE);
  strut(m,shift(p,.341*s,.096),shift(p,.734*s,-.134),.027,gilt);
 }
}

// Flat trained branches keep the fruit below the laundry and out of the
// playable lanes. Warmer leaves concentrate beside the opening blossoms.
function espalier(m,r,x){
 const root=[x,.59,.608];
 m.box(root,[1.221,.177,.449],enamel,GLAZE);
 m.box(shift(root,0,.072),[1.258,.056,.464],gilt,METAL);
 for(const s of both){
  const branch=shift(root,s*.335,.368,.148);
  m.tube([root,shift(root,0,.244),branch,shift(branch,s*.214,.079,.073)],
   [.051,.041,.029,.004],'673529',WOOD,5);
  for(let i=0;i<6;i++){
   const tip=shift(branch,s*(i-3)*.086,r(-.194,.161),r(-.057,.103));
   const colour=r.pick(['c44822','bd4515','e26e2a','ffb455','ed9551','af501c']);
   leaf(m,branch,tip,.064,i*.421,colour);
   leaf(m,tip,shift(tip,r(-.123,.129),r(-.109,.162),.056),.061,i*.315,r.pick(['194944','3d6441','768344']));
   if(i%2===0)m.oval(shift(tip,0,-.07,.08),[.092,.094,.091],i?'ffa334':'db571a',GLAZE,6,3);
  }
 }
}

export function arcade(m,side){
 const r=rng(19615+side);
 for(const s of both){
  const x=s*1.425,at=(a,h,z=0)=>[x+a,h,z];
  const frame=at(0,1.898,.428);
  arch(m,r,frame,.549,.723,0,PI,.962,chalk,STONE,11);
  m.ring(shift(frame,0,0,.017),.53,.585,gilt,METAL,18,'xy',0,PI);
  for(const j of both){
   const d=j*.63;
   m.box(at(d,.892),[.202,2.033,.921],r.pick(chalk));
   m.box(at(d,.937,.474),[.104,1.933,.064],enamel,GLAZE);
   for(const h of [.391,1.738,1.889])m.box(at(d,h),[.241,.069,1.029],gold,METAL);
   strut(m,at(d,1.822,.473),at(d,2.323,.744),.027,brass);
   strut(m,at(d,2.326,.377),at(d,2.326,.771),.029,gilt);
  }
  m.box(at(0,2.626),[1.442,.112,1.126],ivory);
  for(let i=0;i<8;i++){
   const u=(i-4)*.18;
   m.quad(at(u,2.782,-.548),at(u+.176,2.782,-.548),at(u+.176,2.67,.563),at(u,2.67,.563),r.pick(jade),GLAZE);
  }
  strut(m,at(-.724,2.681,.573),at(.724,2.681,.573),.034,gold);
  strut(m,at(-.634,2.324,.741),at(.634,2.324,.741),.014,brass);
  espalier(m,r,x);
 }
}

export function laundry({make,updates},chapel,side){
 const cloth=make('Cloister linen · '+side,[0,2.324,.741],m=>{
  for(const s of both){
   const w=s===side?1.114:1.025,h=s===side?.923:.782;
   const sample=(i,j)=>{
    const u=i/12,v=j/7,dip=sin(PI*u),wave=sin(i*1.608+v*.79+side);
    return [s*1.425+w*(u-.5)+.126*v*v,
     -h*v-.188*dip+.059*wave*v,.161*v+.117*sin(PI*v)+.059*wave*v];
   };
   for(let i=0;i<12;i++)for(let j=0;j<7;j++){
    const tint=j===5?s===side?enamel:cinnabar:j===6?'f6d48c':i%4<2?'fff4d7':'dfdfd2';
    m.quad(sample(i,j),sample(i,j+1),sample(i+1,j+1),sample(i+1,j),tint,CLOTH);
   }
   for(const i of [0,12])m.box(sample(i,0),[.054,.145,.062],gold,METAL);
  }
 },chapel);
 updates.push(time=>{cloth.rotation.x=.086*sin(time*2.05+side)+.043*cos(time*3.29+side)});
}
