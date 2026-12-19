import {point,aim} from './edition.mjs';
import {PI,add,sub,mul,cos,sin,arc,clamp,smooth,unit,lerp,up,side,cross} from '../shrine/forge.mjs';
import {paper,pearl,foil,gilt,ice,flame,wine,scarlet,sea as aqua} from './effects-paint.mjs';
import {pulse,lift,impact,release,ground,place,shieldDepth,firstContact} from './effects-motion.mjs';
import {ribbon,sparks,flight,lineOfFire,grain} from './effects-trails.mjs';

import {kindle,fireTrail,emberHit} from './effects-ember.mjs';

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
export function shot(f,e,archer,t,sea,launch,source){
 const ember=e.kind==='ember',mist=source?.mist;
 const fire=e.kind==='ember'||e.kind==='fire',pin=e.kind==='pin';
 const venom=e.kind==='volley'&&e.actor==='extra';
 const tone=fire?flame:pin?aqua:venom?[.52,.94,.18]:foil;
 const lead=release(e),handBow=e.actor==='ivo'||e.actor==='extra';
 const bow=handBow?archer?.sword:archer?.stave;
 const socket=place(bow,handBow?[-.027,.058,.032]:[0,0,.015],lift(ground(e.from,sea),1.01));
 const targets=flights(e,sea);
 let lamp=socket;
 const focus=pulse(t,.112,lead-.026,lead,lead+.005);
 if(focus>0){
  const arrowTip=handBow?archer?.nocked:archer?.shaft;
  const nock=arrowTip?.visible?place(arrowTip,[0,0,handBow?.636:.788]):socket;
  lamp=nock;
  if(ember&&t<lead)kindle(f,nock,focus,t);
  f.gleam(nock,.17,tone,.92*focus,t*2);
  if(fire||pin||venom){
   f.glow(nock,.34,tone,.33*focus);
   f.ring(nock,.206-.107*focus,.008,tone,focus*.57,20,f.x,f.y);
  }
 }
 if(t>=lead&&t<.62){
  const u=clamp((t-lead)/(impact-lead));
  for(const [i,target] of targets.entries()){
   const distance=Math.hypot(...sub(target,socket));
   const h=Math.min(1.05,.08+distance*(e.kind==='volley'?.113:.067));
   const origin=launch?.tip||lerp(socket,target,Math.min(.41,.172/Math.max(.15,distance)));
   const at=v=>flight(origin,target,v,h);
   const p=at(u),tangent=unit(sub(at(u+.002),at(u-.002)));
   const d=launch?unit(lerp(unit(sub(launch.tip,launch.tail)),tangent,smooth(0,.27,u))):tangent;
   const length=launch?Math.hypot(...sub(launch.tip,launch.tail)):Math.min(distance+.08,handBow?.59:.554);
   const a=1-smooth(.462,.546,t);
   // As the arrow reaches its mark the trailing glow catches up to it,
   // so there is no stationary beam from bow to victim after the hit.
   const end=smooth(.427,.582,t);
   if(!ember)ribbon(f,at,tone,(1-end)*(fire?.96:i?.51:.76),fire?.059:.026,9,
    Math.max(0,u-Math.min(.93,1.52/Math.max(.12,distance))*(1-end)),u);
   if(t<.546)arrow(f,p,d,length,tone,a,fire);
   if(ember){
    if(u<.23)kindle(f,p,1-smooth(0,.23,u),t);
    fireTrail(f,at,d,u,distance,t);
   }
   if(!i){
    lamp=p;
    f.gleam(p,fire?.23:pin?.2:.119,tone,.99*a,.73);
   }
  }
 }
 const target=targets[0],burst=pulse(t,.406,.469,.495,.78);
 if(ember){
  if(t>=impact)emberHit(f,e,source,t,sea);
  else f.illuminate(lamp,tone,.51*smooth(.112,lead,t)+.25*smooth(lead,impact,t));
  return tone;
 }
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
 return tone;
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

// The Warden's attack is a straight thrust. A pair of narrow, counterwound
// fillets follows the actual shaft through the palm, right up to the boss
// of a blocking shield. The impact colour changes the instant it is caught.
function thrust(f,e,actor,t,sea,trace){
 const a=pulse(t,.171,.335,.483,.701);
 if(a<=.001)return;
 const hit=firstContact(e);
 const tip=actor?.contact?.('tip')||lineOfFire(e,hit,sea);
 const heel=place(actor?.sword,[0,.687,0],lift(ground(e.from,sea),.893));
 const axis=unit(sub(tip,heel)),right=unit(cross(axis,Math.abs(axis[1])<.95?up:side));
 const high=cross(right,axis);
 const caught=hit?.guarded&&t>=impact,color=caught?ice:flame;
 const advance=smooth(.214,.446,t),fade=smooth(.464,.624,t);
 sweep(f,trace,tip,t,color,.67*a);
 for(const sign of [-1,1]){
  const at=v=>{
   const r=sign*(.019+.106*sin(PI*v))*(1-.67*fade),angle=6.9*v-9.4*t;
   const offset=add(mul(right,r*cos(angle)),mul(high,r*sin(angle)));
   return add(lerp(heel,tip,v),offset);
  };
  const begin=Math.max(0,advance-.726+.677*fade);
  ribbon(f,at,color,a*.81,.033,13,begin,advance);
  ribbon(f,at,foil,a*.92,.008,13,begin,advance);
 }
 const blow=pulse(t,.417,impact,.493,.588);
 f.gleam(tip,.181+.218*blow,color,a,.45+t);
 if(blow>0){
  const c=add(tip,mul(axis,-.012));
  f.ring(c,.039+.24*smooth(.414,.591,t),.019,foil,.92*blow,18,right,high,.15);
  f.line(heel,tip,.042,color,.21*blow,blow,.91);
 }
 f.illuminate(tip,color,a*(.463+.79*blow),.11*blow);
}

// A Thornback can finish its charge standing on the last marked stone.
// Read the lane itself for heading, including when from and to coincide.
function stamp(f,e,actor,t,sea){
 const rise=pulse(t,.093,.303,.395,.5),a=pulse(t,.369,impact,.54,.832);
 if(!rise&&!a)return;
 const end=e.tiles.at(-1),start=e.tiles.at(-2);
 const yaw=start?aim(start,end):aim(e.from,e.to);
 const side=[cos(yaw),0,-sin(yaw)],forward=[sin(yaw),0,cos(yaw)];
 const horn=actor?.contact?.('tip')||lift(ground(e.from,sea),.73);
 const stone=lift(ground(e.from,sea),.041);
 const focus=add(stone,mul(forward,.331));
 f.gleam(horn,.128+.111*rise,foil,rise+.74*a,.792-t);
 if(a>0){
  const v=smooth(.411,.79,t);
  f.ring(focus,.107+v*.78,.031,gilt,.96*a,24);
  f.ring(focus,.093+v*.62,.011,foil,.83*a,14);
  for(const sign of [-1,1]){
   const hoof=add(focus,mul(side,.179*sign));
   sparks(f,hoof,t-impact,foil,9,.811,.304);
   const hairline=u=>add(add(hoof,mul(side,sign*u*(.352+.074*sin(u*19)))),mul(forward,.506*u));
   ribbon(f,hairline,flame,.88*a,.022,10,0,smooth(.422,.572,t));
  }
  for(const [i,id] of e.tiles.entries()){
   const p=lift(ground(id,sea),.047);
   const wave=clamp((t-.404-.014*i)/.351),k=sin(PI*wave);
   f.ring(p,.138+.321*wave,.012,gilt,.74*k,8);
   // Sunlit flakes thrown away from the hoof in two curved fans.
   for(let j=0;j<6&&k>.005;j++){
    const seed=grain(i*7+j),angle=yaw+(j%2?1:-1)*(.47+seed*1.98);
    const r=.163+wave*(.193+.23*seed),height=k*(.157+.337*seed);
    const base=arc(p,angle,r,height*.75);
    const peak=arc(p,angle,r+.081*seed,height);
    f.gem(base,peak,.041*k,wine,j%2?foil:gilt,.819*k,j*2.39+v);
   }
  }
 }
 f.illuminate(lerp(horn,focus,smooth(.36,.477,t)),gilt,.48*rise+1.153*a,.161*a);
}

// A split rush of bronze travels along the exact lane the Knight telegraphed.
// The centre follows the spear's ferrule and splits over the final stones.
export function slam(f,e,knight,t,sea,trace){
 if(e.actor==='thorn')return stamp(f,e,knight,t,sea);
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
 if(e.actor==='mire')return thrust(f,e,actor,t,sea,trace);
 const target=lineOfFire(e,e.hits.find(h=>h.at===e.to),sea);
 const start=ground(e.from,sea),yaw=aim(e.from,e.to);
 const boss=kind==='cleave',bash=kind==='bash',parry=kind==='riposte';
 const tip=place(boss?actor?.blade:bash?actor?.guard:actor?.sword,boss?[0,-1.273,0]:bash?[0,0,shieldDepth]:[0,actor?.sword?.userData.tipY||.844,0],target);
 const hook=kind==='hook',hammer=kind==='hammer';
 const color=boss?flame:parry||hook?ice:hammer?gilt:foil;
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
 // Carry short tools and two-tile hooks to the real hit point, even
 // when the target is a moving part high above a giant's footprint.
 if(actor?.ally){
  const beat=pulse(t,.341,.447,.485,.611);
  const front=smooth(.35,impact,t);
  const at=v=>flight(tip,target,v,hammer?.133:.044);
  ribbon(f,at,color,.96*beat,.033,13,0,front);
  if(hook)for(const sign of [-1,1]){
   const q=v=>arc(at(v),sign*PI*.5+v*4,.118*sin(v*PI));
   ribbon(f,q,aqua,.79*beat,.023,11,0,front);
  }
 }
 f.illuminate(lerp(tip,target,smooth(.37,.476,t)),color,.87*a,.154*a);
}

export function toolImpact(f,e,t,sea,kind){
 const hammer=kind==='hammer',color=hammer?gilt:ice;
 const k=pulse(t,.433,impact,.549,.839);
 if(k<=.001)return;
 const v=smooth(.435,.758,t);
 const hit=lift(ground(e.to,sea),.084);
 if(hammer){
  // Drive cracks out along the tiles actually swept by the hammer.
  f.ring(hit,.136+v*1.21,.019,gilt,.88*k,28);
  for(const id of e.tiles){
   const p=lift(ground(id,sea),.069);
   if(id!==e.to)ribbon(f,u=>flight(hit,p,u,.039),gilt,k,.034,12,0,v);
   f.ring(p,.084+.277*v,.017,foil,k,8);
   sparks(f,p,t-impact,gilt,id===e.to?16:8,.91,.357);
  }
 }else{
  for(let i=0;i<6;i++){
   const angle=i*PI/3;
   const p=arc(hit,angle,.283),q=arc(hit,angle,.47,.76*k);
   f.gem(p,q,.059*k,ice,pearl,.82*k,v+angle);
   f.gleam(q,.117,pearl,k,angle);
  }
  f.medallion(hit,.461,ice,k,.23-.55*v);
 }
 f.illuminate(lift(hit,.385),color,.91*k,.15*k);
}
