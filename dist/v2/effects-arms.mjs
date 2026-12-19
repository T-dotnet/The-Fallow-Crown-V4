import {PI,add,sub,mul,cos,sin,arc,clamp,smooth,unit,lerp,up,side,cross} from '../shrine/forge.mjs';
import {point,aim} from './board.mjs';
import {paper,pearl,foil,gilt,ice,flame,wine,scarlet,sea as aqua} from './effects-paint.mjs';
import {pulse,lift,impact,release,ground,place} from './effects-motion.mjs';
import {ribbon,sparks,flight,lineOfFire,grain} from './effects-trails.mjs';

export const bowShot=kind=>['arrow','ember','pin','volley','fire'].includes(kind);

export function flights(e,sea){
 if(e.kind==='volley'){
  // Individual shafts fall on the same cross as the rules, even if the
  // heroes have moved away from the tiles announced one round earlier.
  return e.tiles.map(id=>{
   const hit=e.hits.find(h=>h.at===id);
   return hit?lineOfFire(e,hit,sea):lift(ground(id,sea),.07);
  });
 }
 return [lineOfFire(e,e.hits.find(h=>h.at===e.to),sea)];
}
function arrow(f,p,direction,length,tone,a,fire){
 const right=unit(cross(direction,Math.abs(direction[1])<.93?up:side));
 const high=cross(right,direction);
 const xy=(u,r,h)=>add(add(p,mul(direction,-u*length)),add(mul(right,r),mul(high,h)));
 const tail=xy(1,0,0);
 f.line(tail,xy(.05,0,0),.018,wine,a,a,0,f.ink);
 f.line(tail,p,.007,foil,.92*a,.94*a);
 for(const axis of [right,high]){
  const off=(u,r)=>add(xy(u,0,0),mul(axis,r));
  for(const s of [-1,1]){
   f.ink.tri(p,off(.176,s*.04),off(.113,0),s>0?paper:gilt,a);
   f.ink.quad(off(.74,0),off(.835,s*.04),off(.98,s*.046),tail,tone,a);
  }
 }
 if(fire)f.glow(p,.231,flame,.524*a);
}
export function shot(f,e,archer,t,sea,launch,mist){
 const fire=e.kind==='ember'||e.kind==='fire',pin=e.kind==='pin';
 const tone=fire?flame:pin?aqua:foil;
 const lead=release(e),hero=e.actor==='ivo';
 const bow=hero?archer?.sword:archer?.stave;
 const socket=place(bow,hero?[-.027,.058,.032]:[0,0,.015],lift(ground(e.from,sea),1.01));
 const targets=flights(e,sea);
 const focus=pulse(t,.112,lead-.026,lead,lead+.005);
 if(focus>0){
  const arrowTip=hero?archer?.nocked:archer?.shaft;
  const nock=arrowTip?.visible?place(arrowTip,[0,0,hero?.636:.788]):socket;
  f.gleam(nock,.17,tone,.92*focus,t*2);
  if(fire||pin){
   f.glow(nock,.34,tone,.33*focus);
   f.ring(nock,.206-.107*focus,.008,tone,focus*.57,20,f.x,f.y);
  }
 }
 let lamp=socket;
 if(t>=lead&&t<.62){
  const u=clamp((t-lead)/(impact-lead));
  for(const [i,target] of targets.entries()){
   const distance=Math.hypot(...sub(target,socket));
   const h=Math.min(1.05,.08+distance*(e.kind==='volley'?.113:.067));
   const origin=launch?.tip||lerp(socket,target,Math.min(.41,.172/Math.max(.15,distance)));
   const at=v=>flight(origin,target,v,h);
   const p=at(u),tangent=unit(sub(at(u+.002),at(u-.002)));
   const d=launch?unit(lerp(unit(sub(launch.tip,launch.tail)),tangent,smooth(0,.27,u))):tangent;
   const length=launch?Math.hypot(...sub(launch.tip,launch.tail)):Math.min(distance+.08,hero?.59:.554);
   const a=1-smooth(.462,.546,t);
   // As the arrow reaches its mark the trailing glow catches up to it,
   // so there is no stationary beam from bow to victim after the hit.
   const end=smooth(.427,.582,t);
   ribbon(f,at,tone,(1-end)*(fire?.96:i?.51:.76),fire?.059:.026,9,
    Math.max(0,u-Math.min(.93,1.52/Math.max(.12,distance))*(1-end)),u);
   if(t<.546)arrow(f,p,d,length,tone,a,fire);
   if(!i){
    lamp=p;
    f.gleam(p,fire?.23:pin?.2:.119,tone,.99*a,.73);
   }
  }
 }
 const target=targets[0],burst=pulse(t,.406,.469,.495,.78);
 if(fire&&t>=impact){
  const c=lift(ground(e.to,sea),.078);
  const spread=smooth(.447,.74,t);
  f.ring(c,.12+spread*.63,.036,flame,.91*burst,28);
  f.glow(c,.85,scarlet,.414*burst,.49);
  for(let i=0;i<10;i++){
   const j=grain(i),v=clamp((t-impact)/(.32+j*.18));
   const at=s=>arc(c,i*2.39+s*.87,.14+(.16+.48*j)*s,s*(1.9-1.6*s)*(.51+j));
   const col=mist&&i%2===0?aqua:i%3===0?scarlet:flame;
   ribbon(f,at,col,.65*(1-v),.069,8,Math.max(0,v-.41),v);
  }
  sparks(f,c,t-impact,flame,mist?12:24,1.06,.448);
  // The Cantor's explosion damages a cross, but lingering fire can
  // only light its centre. Trace each threatened stone just once.
  if(e.kind==='fire')for(const id of e.tiles){
   if(id===e.to)continue;
   const blast=lift(ground(id,sea),.091);
   const v=smooth(.446,.704,t),p=smooth(.457,.553,t),a=sin(v*PI);
   ribbon(f,u=>flight(c,blast,u,.276),gilt,a*.76,.043,9,Math.max(0,v-.41),p);
   f.ring(blast,.123+.23*v,.021,flame,a*.814,16);
   sparks(f,blast,t-.506,foil,6,.47,.246);
  }
  for(const id of mist||[]){
   const source=lift(ground(id,sea),.081);
   const v=smooth(.456,.896,t),a=sin(v*PI);
   f.ring(source,.139+.326*v,.021,aqua,a,20);
   for(const sign of [-1,1]){
    const path=u=>arc(source,sign*1.571+u*2.83,.183+.097*u,.06+.774*u);
    ribbon(f,path,ice,.75*a,.031,11,Math.max(0,v-.55),v);
    f.glow(path(v),.209,ice,.307*a,.334);
   }
  }
 }
 if(pin&&t>impact){
  const a=pulse(t,.455,.493,.58,.77);
  const c=lift(ground(e.to,sea),.077);
  f.medallion(c,.506,tone,a,.46);
  for(let i=0;i<4;i++){
   const v=clamp((t-impact)/.31);
   const at=u=>arc(c,i*PI*.5+v+u*1.72,.49-.219*u,u*1.22);
   ribbon(f,at,aqua,a*.74,.024,13,Math.max(0,v-.72),Math.min(1,2.4*v));
  }
 }
 const a=.39*focus+1.12*burst;
 f.illuminate(t>impact?target:lamp,tone,a*(fire?1.32:.81));
}

function sweep(f,trace,tip,t,tone,a){
 if(!trace?.points||a<=.001)return;
 const at=(time,key)=>{
  const u=clamp((time-.21)/.035,0,14),i=Math.min(13,Math.floor(u));
  return lerp(trace.points[i][key],trace.points[i+1][key],u-i);
 };
 const from=Math.max(.21,t-.158);
 const edgeTime=v=>from+v*(t-from);
 const trail=v=>lerp(at(edgeTime(v),'edge'),tip,v**8);
 let prev=trail(0),inner=at(from,'heel');
 for(let i=1;i<=13;i++){
  const v=i/13,next=trail(v),heel=at(edgeTime(v),'heel');
  f.light.quad(inner,prev,next,heel,tone,.229*a*v,.24*a*v);
  f.line(prev,next,.029,tone,.73*a*v,.82*a*v,.831);
  f.line(prev,next,.008,pearl,.52*a*v,.67*a*v);
  f.line(lerp(inner,prev,.744),lerp(heel,next,.744),.008,foil,.44*a*v,.47*a*v);
  prev=next;inner=heel;
 }
}

// A split rush of bronze travels along the exact lane the Knight telegraphed.
// The centre follows the spear's ferrule and splits over the final stones.
export function slam(f,e,knight,t,sea,trace){
 const tip=place(knight?.blade,[0,-1.273,0],lift(ground(e.from,sea),.33));
 const p=lift(ground(e.to,sea),.14),from=ground(e.from,sea);
 const v=clamp((t-.404)/.088);
 const liftUp=pulse(t,.117,.32,.356,.493);
 sweep(f,trace,tip,t,flame,.86*pulse(t,.3,.394,.477,.591));
 const a=pulse(t,.383,.465,.52,.86);
 f.gleam(tip,.423,flame,liftUp,-1.025*t);
 if(liftUp>0)f.ring(tip,.16+.15*(1-liftUp),.009,gilt,liftUp*.92,18,f.x,f.y);
 if(a<=.001){f.illuminate(tip,gilt,.66*liftUp);return}
 const angle=aim(e.from,e.to);
 const dir=[cos(angle),0,-sin(angle)],forward=[sin(angle),0,cos(angle)];
 const path=[lift(from,.074)];
 for(const id of e.tiles){
  const d=point(id);
  if((d[0]===from[0]&&p[0]===from[0])||(d[2]===from[2]&&p[2]===from[2]))path.push(lift(ground(id,sea),.092));
 }
 const end=Math.max(1,path.length-1);
 const rail=(u,s)=>{
  const t=clamp(u)*end,i=Math.min(Math.floor(t),end-1);
  return add(lerp(path[i],path[i+1]||path[i],t-i),mul(dir,s*(.064+.256*t/end)));
 };
 for(const s of [-1,1])ribbon(f,u=>rail(u,s),flame,a,.045,14,0,v);
 const src=rail(v,0);
 f.line(tip,src,.027,foil,.73*a,.45*a,.72);
 for(const [i,id] of e.tiles.entries()){
  const time=clamp((t-.429-.009*i)/.337),force=sin(time*PI);
  const home=lift(ground(id,sea),.025);
  const scale=.132+.28*smooth(.0,.56,time);
  f.ring(home,scale,.031,flame,force*.93,8);
  for(const s of [-1,1]){
   const j=grain(i*4+s),off=add(home,mul(dir,s*(.12+j*.21)));
   const rise=add(lift(off,force*(.31+j*.63)),mul(forward,.367*force));
   f.gem(off,rise,.093*force,wine,flame,.87*force,s*2.72);
   f.line(off,rise,.047,gilt,force*.81,.08*force,.8);
  }
  sparks(f,home,time*.32,flame,4,.72,.28);
 }
 f.illuminate(src,flame,1.63*a,.18*liftUp);
}

export function melee(f,e,actor,t,sea,kind,trace){
 const target=lineOfFire(e,e.hits.find(h=>h.at===e.to),sea);
 const start=ground(e.from,sea),yaw=aim(e.from,e.to);
 const boss=kind==='cleave',bash=kind==='bash',parry=kind==='riposte';
 const tip=place(boss?actor?.blade:bash?actor?.guard:actor?.sword,boss?[0,-1.273,0]:bash?[0,0,.15]:[0,actor?.sword?.userData.tipY||.844,0],target);
 const color=boss?flame:parry?ice:foil;
 const a=pulse(t,.239,.407,.475,.706);
 if(a<.001)return;
 const u=smooth(.277,.661,t);
 if(!bash){
  sweep(f,trace,tip,t,color,a);
  const r=boss?1.94:1.04;
  const base=lift(start,boss?.996:target[1]-start[1]);
  const at=v=>arc(base,yaw+(v-.5)*(boss?5.03:-2.89),r,
   (boss?.211:.401)*cos(PI*v)+(tip[1]-base[1])*.25);
  const lo=Math.max(0,u-(boss?.69:.56));
  if(boss||!trace){
   ribbon(f,at,color,a,boss?.073:.047,26,lo,u);
   ribbon(f,v=>lift(at(v),boss?.149:.085),color,a*.725,.012,21,lo,u);
  }
  if(boss)for(const id of e.tiles){
   const q=lift(ground(id,sea),.07);
   const strength=pulse(t,.422,.473,.497,.731);
   f.ring(q,.19+.26*u,.019,gilt,strength*.76,12);
   f.glow(q,.43,scarlet,strength*.36,.16);
  }
 }else{
  const side=[cos(yaw),0,-sin(yaw)];
  f.medallion(tip,.236+.19*u,gilt,a,.1+u*.247,side,up);
  const c=lerp(tip,target,smooth(.366,.455,t));
  f.ring(c,.06+.42*smooth(.376,.61,t),.027,foil,.94*a,24,side,up);
 }
 f.gleam(tip,.211,color,a*.93,.52);
 f.illuminate(lerp(tip,target,smooth(.37,.476,t)),color,.87*a,.154*a);
}
