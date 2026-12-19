import {PI,TAU,add,mul,lerp,shift,arc,up,side,sin,cos,smooth} from '../shrine/forge.mjs';
import {gilt,foil,paper,sea} from '../v2/effects-paint.mjs';
import {stroke,sun,flake,windowAt} from './phoenix-fire-brush.mjs';

const enamel=[.027,.169,.226],turquoise=[.018,.877,.773];
const seal={base:enamel,wash:turquoise,fillet:foil};

// The pair snaps shut with a flash, then leaves one smaller seal for
// every living fighter. The badge floats in front of the unit's chest.
function ward(f,p,t,a,reduce){
 const o=add(shift(p,0,1.038),mul(f.eye,.283));
 const k=reduce?.887:.421+smooth(.364,.57,t)*.689;
 const pos=(x,y,d=0)=>add(o,add(mul(f.eye,d),add(mul(f.x,x*k),mul(f.y,y*k))));
 const outline=[[0,.533],[.411,.336],[.371,-.156],[.204,-.377],[0,-.537],
  [-.204,-.377],[-.371,-.156],[-.411,.336]];
 const rim=outline.map(([x,y])=>pos(x,y));
 for(let i=0;i<rim.length;i++){
  const v=rim[i],w=rim[(i+1)%rim.length];
  f.ink.facet(v,w,pos(0,0,.102),enamel,i%2?turquoise:enamel,enamel,.873*a);
  f.line(v,w,.022,foil,a,a);
 }
 f.ring(pos(0,.038,.111),.217*k,.017,gilt,a,16,f.x,f.y);
 for(let j=0;j<7;j++){
  const angle=TAU*j/7;
  f.line(pos(0,.038,.112),pos(.231*sin(angle),.038+.231*cos(angle),.117),.013,foil,a);
 }
 f.gleam(pos(0,.038,.157),.169,sea,a,.117);
 f.glow(o,.742,sea,.253*a);
}

export function bastion(f,{root,arms},{stage,targets},t,reduce){
 const live=reduce?0:1;
 const wall=windowAt(.017,.191,.586,.822,t);
 const strike=windowAt(.285,.431,.487,.656,t);
 const clasp=reduce?1:smooth(.127,.411,t);
 const withdraw=smooth(.541,.812,t);
 root.visible=wall>.004;
 root.scale.setScalar(reduce?.91+.05*wall:wall);
 for(let i=0;i<2;i++){
  const s=i?1:-1,p=arms[i];
  const gap=1.082+live*(1.104*(1-clasp)+.619*withdraw);
  p.position.set(s*gap,live*(-.35+.32*clasp+.27*withdraw),-.113*live*strike);
  p.rotation.set(-.074,s*(-.163-.841*live*(1-clasp)),s*(1-clasp)*live*.22,'YXZ');
  p.children[1].rotation.z=live*((1-clasp)*.812-withdraw*.49);
  const hub=shift(stage,s*wall*gap,.082,.59);
  f.glow(hub,.73,sea,.317*wall);
  f.gleam(hub,.631,paper,strike,.208);
  f.ring(hub,.971,.016,foil,.728*strike,36,side,up);
  if(!reduce)for(let j=0;j<7;j++){
   const a=TAU*j/7+.8*(1-clasp);
   const edge=shift(hub,sin(a)*.876,cos(a)*.876);
   const b=shift(hub,sin(a)*(1.14+.83*withdraw),cos(a)*(1.14+.83*withdraw),.372);
   f.line(edge,b,.016,gilt,strike,strike*.215);
   flake(f,b,.123,a+2*t,strike,foil);
  }
 }
 f.glow(shift(stage,0,0,.188),.526,gilt,strike*.857,2.186);
 if(!reduce){
  for(let j=0;j<3;j++){
   const path=u=>arc(stage,PI*(u*1.549-.775),2.431+.363*clasp,-1.24+.168*j+.171*sin(2*PI*u));
   stroke(f,path,j===1?.136:.032,wall*.72,j===1?seal:sun,23);
  }
 }
 const a=windowAt(.423,.582,.809,.992,t);
 if(a<.004)return;
 for(const p of targets){
  const base=shift(p,0,.074),end=shift(p,0,1.051);
  if(!reduce){
   const u=smooth(.337,.601,t);
   const path=v=>shift(lerp(stage,end,v*u),0,1.118*sin(PI*v*u),.443);
   stroke(f,path,.091,a*(1-withdraw),seal,12);
  }
  f.ring(base,.599,.022,sea,.776*a,24);
  ward(f,p,t,a,reduce);
 }
}
