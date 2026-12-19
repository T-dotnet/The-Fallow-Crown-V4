import {Vector3} from '../shrine/vendor/three.module.min.js';
import {PI,TAU,cos,sin,add,mul,lerp,shift,arc,smooth} from '../shrine/forge.mjs';
import {paper,foil,flame,gilt,scarlet,sea} from '../v2/effects-paint.mjs';
import {makePhoenix} from './phoenix.mjs';
import {primaryTip} from './phoenix-wings.mjs';
import {grain,flake,stroke,blaze,sun,gale,windowAt} from './phoenix-fire-brush.mjs';

const red=[.761,.058,.018],umber=[.29,.039,.078];
export function firebird(root,paint){
 const phoenix=makePhoenix({solids:root,paint});
 const point=new Vector3();
 const socket=(name,p)=>{
  const n=phoenix.root.getObjectByName(name);
  return ()=>point.fromArray(p).applyMatrix4(n.matrixWorld).toArray();
 };
 return {phoenix,beak:socket('Lower beak',[0,-.05,.523]),
  tips:['Left','Right'].map(s=>socket(s+' Primaries',primaryTip(1)))};
}

// A falling calling feather, complete with split barbs and a glazed eye.
function quill(f,p,angle,k,a,bright=false){
 if(a<.004)return;
 const x=add(mul(f.x,cos(angle)),mul(f.y,-sin(angle)));
 const y=add(mul(f.y,cos(angle)),mul(f.x,sin(angle)));
 const at=(u,w=0)=>add(p,add(mul(x,k*(w+.169*sin(u*PI))),mul(y,k*(u-.437))));
 const glow=bright?foil:gilt;
 f.line(at(-.224),at(.98),.018*k,glow,a,.578*a);
 for(const s of [-1,1]){
  for(let j=0;j<7;j++){
   const v=j*.112;
   const b=at(v+.201,s*(.038+.118*sin(PI*(v+.125))));
   const c=at(v+.244,s*.096*sin(PI*(v+.126)));
   f.ink.facet(at(v),b,c,umber,bright?gilt:red,glow,a);
   f.ink.facet(at(v),c,at(v+.129),red,glow,bright?foil:flame,a);
   if(j%2)f.line(at(v),b,.009*k,glow,.28*a,.932*a);
  }
 }
 const eye=at(.743);
 f.gleam(eye,.103*k,bright?sea:paper,a,angle);
 f.glow(eye,.334*k,glow,a*.357);
}

function strike(f,p,t,reduce){
 const a=windowAt(.504,.595,.669,.925,t),crest=windowAt(.521,.603,.637,.817,t);
 if(a<.007)return;
 const center=shift(p,0,.837);
 f.glow(center,reduce?.57:1.034,flame,a*.653,1.228);
 f.gleam(center,.826,paper,a*.841,.274);
 f.ring(shift(p,0,.086),reduce?.543:.187+.811*smooth(.512,.839,t),.029,gilt,crest);
 if(reduce)return;
 for(let j=0;j<(f.compact?4:6);j++){
  const phase=TAU*j/6+1.734;
  const tip=arc(p,phase,.836+.461*grain(j),.192+(1.57*crest+.76)*(1.176-.547*grain(j+3)));
  const flare=v=>shift(lerp(shift(p,0,.127),tip,v),.191*sin(PI*v)*sin(6*v+phase),.427*sin(PI*v),0);
  stroke(f,flare,.105+.073*grain(j),a,j%3?blaze:sun,8);
  flake(f,tip,.133,phase+8*t,a,foil);
 }
}

export function flight(f,model,{e,b,targets,center,stage},t,reduce){
 const {phoenix,beak,tips}=model;
 const live=reduce?0:1;
 const span=windowAt(.019,.188,.451,.677,t);
 const clock=reduce?.606:1.859*t-.078;
 const bank=sin((t-.321)*6.391);
 phoenix.root.visible=span>.003;
 const depart=smooth(.449,.679,t);
 phoenix.root.position.set(live*(2.114*(t-.352)+5.989*depart),
  live*(.516*sin(PI*t*2.69)+1.638*depart),live*((t-.364)*2.38-6.061*depart));
 phoenix.root.rotation.set(.136+.23*live*windowAt(.336,.484,.526,.711,t),
  .132+live*(.574*t-.167+1.571*depart),-.152+.326*live*bank,'YXZ');
 phoenix.root.scale.setScalar(reduce?.647+.029*span:.847*span);
 phoenix.pose(clock,{flight:1,beat:.287*live,dive:.205*live*windowAt(.308,.47,.563,.753,t),
  spread:1,cry:windowAt(.197,.368,.491,.602,t),phase:1});
 phoenix.root.updateWorldMatrix(true,true);
 if(span>.02)for(let i=0;i<2;i++){
  const p=tips[i](),s=i?1:-1;
  f.glow(p,.59,scarlet,.528*span);
  if(reduce)continue;
  for(let j=0;j<2;j++){
   const wake=u=>{
    const a=TAU*u-12*t+j*2.93;
    return shift(p,s*u*(.201+.576*cos(a)),u*(.874*sin(a)+.41),-u*(3.46-j*.743));
   };
   stroke(f,wake,.118-j*.049,span,j?sun:blaze,13);
   for(let k=0;k<4;k++)flake(f,wake(.149+grain(k+i*6+j)*.814),.066,k+13*t,span,j?foil:flame);
  }
 }
 const launch=windowAt(.24,.357,.579,.748,t),mouth=beak();
 const start=lerp(mouth,shift(stage,0,2.341,2.339),smooth(.487,.592,t));
 const fork=shift(center,0,1.429,.16);
 const head=reduce?1:smooth(.321,.563,t);
 if(launch>.003){
  const path=(u,angle=0,r=0)=>{
   const k=head*(1-u*.931),curve=sin(k*PI);
   const a=angle+8.672*u+16.91*t;
   return shift(lerp(start,fork,k),curve*(.783+r*cos(a)),curve*(.941+r*sin(a)),.564*curve);
  };
  if(!reduce)for(let i=0;i<4;i++)stroke(f,u=>path(u,TAU*i/4,i?.39:0),i?.127:.326,launch,i%2?sun:blaze,19);
  f.glow(path(0),reduce?.466:1.016,flame,launch*.797);
  f.gleam(path(0),reduce?.299:.561,paper,launch,.451+live*t*4);
  if(!reduce)for(let j=0;j<(f.compact?5:9);j++){
   const v=.154+.752*grain(j+3);
   quill(f,path(v,j*2.7,.727),j*2.13+7*t,.41+.181*grain(j),launch*(1-v*.58));
  }
 }
 for(const p of targets){
  const end=shift(p,0,.962);
  const line=u=>shift(lerp(fork,end,smooth(.441,.602,t)*u),0,.549*sin(u*PI),0);
  if(!reduce)stroke(f,line,.131,windowAt(.45,.554,.594,.754,t),sun,10);
  strike(f,p,t,reduce);
 }
 for(const h of e.hits??[]){
  if(!(h.damage<0))continue;
  const p=b.point(h.at);
  if(!p)continue;
  const a=windowAt(.464,.586,.822,.977,t),u=smooth(.461,.782,t);
  const at=shift(p,0,.962);
  const drop=v=>shift(lerp(fork,at,v),.544*sin(PI*v),2.356*sin(PI*v),0);
  if(!reduce)stroke(f,v=>drop(v*u),.096,a,gale,19);
  quill(f,reduce?at:drop(u),.347+live*.461*sin(u*5.361),1.289,a,true);
  f.glow(at,1.12,sea,.484*a,1.26);
  f.medallion(shift(p,0,.082),.861,foil,a,.391);
 }
}
