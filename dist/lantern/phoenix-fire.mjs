// Keep fire in board space even when the bird dives, banks or changes scale.
// Each frame samples the actual posed quills. A replay may jump to any time.
import {Vector3} from '../shrine/vendor/three.module.min.js';
import {PI,TAU,cos,sin,smooth,clamp,add,mul,shift,lerp} from '../shrine/forge.mjs';
import {paintBox,flame,scarlet,gilt,foil,paper} from '../v2/effects-paint.mjs';
import {primaryTip} from './phoenix-wings.mjs';
import {fract,grain,stroke,flake,blaze,sun,smoke,soot,windowAt} from './phoenix-fire-brush.mjs';
import {sweep,dive,laneShadow} from './phoenix-fire-wind.mjs';
import {kindle,ascend,embers,featherDart} from './phoenix-fire-sun.mjs';

function sockets(root){
 const point=new Vector3();
 function pin(name){
  const node=root.getObjectByName(name);
  return p=>point.fromArray(p).applyMatrix4(node.matrixWorld).toArray();
 }
 const crest=pin('Flame diadem'),heart=pin('Keel');
 const hands=['Left','Right'].map((name,i)=>{
  const node=root.getObjectByName(name+' Primaries'),at=pin(node.name);
  return {sign:i?1:-1,quill:j=>at(primaryTip(j,node.userData.broken)),
   wrist:()=>at([.119,.035,.171]),broken:()=>node.userData.broken};
 });
 const direction=(x,y,z)=>point.set(x,y,z).transformDirection(root.matrixWorld).toArray();
 return ()=>{
  root.updateWorldMatrix(true,true);
  return {hands,crown:crest([0,.995,-.74]),heart:heart([0,.386,.1]),
   right:direction(1,0,0),back:direction(0,0,-1),up:direction(0,1,0)};
 };
}

// Faint drifting motes keep the folds visible without veiling the goldwork.
function resting(f,body,clock,alpha,reduce){
 if(alpha<.01)return;
 const {crown,hands}=body;
 f.glow(crown,.763,flame,alpha*(.218+.047*sin(clock*2.43)));
 for(const hand of hands){
  const wrist=hand.wrist(),out=hand.quill(3),k=hand.sign;
  const n=reduce?3:f.compact?6:10;
  for(let j=0;j<n;j++){
   const i=j+17+11*k;
   const u=fract(clock*(.277+.128*grain(i))+grain(i+16));
   const a=grain(i+5)*TAU+u*3.9;
   const p=j<2?crown:lerp(wrist,out,grain(i+7));
   const q=shift(p,k*(.275*sin(a)+.364*u),(.739+1.042*grain(i-5))*u,.253*cos(a)+.263);
   const size=.022+.046*grain(i+32),light=alpha*sin(PI*u);
   flake(f,q,size,a*1.34,light,j%3?gilt:flame);
   if(j%4===1)f.gleam(q,size*1.91,paper,.82*light,a);
  }
 }
}

// Trailing vortices grow around the three outermost tiers of flight feathers.
// Their axes turn with the keel. The root position is always the quill tip.
function streamers(f,body,hand,clock,alpha,reduce){
 if(alpha<.01)return;
 const {right,up,back}=body,k=hand.sign;
 const broken=hand.broken();
 const length=(broken?2.17:4.36)*(reduce?.282:1);
 for(let j=0;j<(reduce?1:3);j++){
  const tip=hand.quill([1,4,7][j]);
  const phase=1.591*j+.331*k-clock*3.27;
  const path=u=>{
   const a=phase+u*(4.41+j*.735);
   const r=u*(.457+.076*j);
   const width=k*(r*cos(a)+sin(PI*u)*(.332-.119*j));
   const rise=r*sin(a)+.481*u*u-.119*j*u;
   return add(add(tip,mul(back,u*length*(1-.142*j))),add(mul(right,width),mul(up,rise)));
  };
  const w=.144-j*.024;
  stroke(f,path,w,alpha*(.925-.152*j),broken?smoke:j===1?sun:blaze,17);
  f.glow(tip,w*4.46,broken?scarlet:flame,alpha*.43);
  if(reduce)continue;
  for(let m=0;m<(f.compact?3:6);m++){
   const i=11*k+7*j+m,u=fract(clock*.858+grain(i));
   const p=shift(path(u),.202*sin(i+u*6),u*.32*grain(i+3),.124*cos(i*7));
   const a=alpha*sin(PI*u);
   f.line(p,add(p,mul(back,.071+.312*grain(i+2))),.01+.018*grain(i+18),m%2?foil:flame,a,.025*a,.57);
   if(!(m%3))flake(f,p,.077,i+9*u,a,gilt,soot);
  }
 }
}

export function makeFire(art,bird,board){
 const f=paintBox(art),pose=sockets(bird.root);
 f.ink.mesh.name='Firebird · falling copper';
 f.light.mesh.name='Firebird · burning air';
 const ground=id=>board.point(id);
 const home=ground(board.spawns.boss);
 function update(s,e,t=0,time=0,reduce=false,view={yaw:0,pitch:.6}){
  f.begin(view);
  // Read the live quality control every time. Small surfaces keep the
  // routes, warning silhouette and all impacts, with less airborne dust.
  f.compact=(art.paint?.uniforms?.detailTier?.value??1)<=.05;
  const body=pose(),clock=reduce?0:time;
  const kind=e?.kind;
  const air=kind==='launch'?smooth(.11,.57,t):kind==='dive'?1-smooth(.68,.992,t):s.airborne?1:0;
  const lane=(kind==='launch'?e.frame:s)?.intents?.find(x=>x.kind==='dive');
  if(lane?.tiles?.length&&air>0){
   const a=kind==='dive'?1-smooth(.392,.587,t):air;
   laneShadow(f,lane.tiles.map(ground).filter(Boolean),clock,a);
  }
  const dead=s.units?.some(u=>u.id==='boss'&&u.hp===0);
  if(dead&&bird.root.visible)embers(f,home,clock,kind==='win'||kind==='rebirth'?1-smooth(.113,.721,t):1,reduce);
  const life=kind==='win'?1-smooth(.04,.51,t):bird.root.visible?1:0;
  resting(f,body,clock,life*(1-.58*air),reduce);
  for(const hand of body.hands){
   const sweeping=kind==='gust'&&(e.actor==='boss'||e.actor===(hand.sign<0?'left':'right'));
   const charge=sweeping?windowAt(.013,.204,.299,.538,t):0;
   streamers(f,body,hand,clock,life*clamp(air+.83*charge),reduce);
  }
  if(kind==='gust')sweep(f,body,ground,e,t,reduce);
  else if(kind==='dive')dive(f,body,ground,e,t,reduce);
  else if(kind==='peck')featherDart(f,ground(board.spawns[e.actor])||ground(e.from),
   ground(e.to)||ground(e.hits?.[0]?.at),e.actor,t,reduce);
  else if(kind==='hatch'||kind==='shatter'){
   const p=ground(board.spawns[e.actor])||ground(e.to)||ground(e.from);
   if(p)kindle(f,p,e.actor,kind,t,reduce);
  }else if(kind==='rebirth'||kind==='win'||kind==='launch'){
   ascend(f,home,kind,t,reduce,ground(e.from));
  }
  f.finish();
 }
 return {update};
}
