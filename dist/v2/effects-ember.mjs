// The gilded arrow and its flame share one trajectory. Sample the moving
// shaft itself through release, then the same ballistic curve as the bow.
import {TAU,PI,add,sub,mul,cos,sin,arc,clamp,smooth,unit,cross,shift,lerp,up,side,front} from '../shrine/forge.mjs';
import {red,orange,gold,ivory,ribbon,plume} from '../shrine/cinder-strokes.mjs';
import {pulse,lift,ground,impact,place} from './effects-motion.mjs';
import {grain,sparks,ribbon as stroke,flight,lineOfFire} from './effects-trails.mjs';
import {ice,pearl,gilt,wine,foil,flame} from './effects-paint.mjs';

export function kindle(f,tip,focus,t){
 const r=.107+.117*focus;
 const at=(a,k)=>add(tip,add(mul(f.x,r*k*cos(a)),mul(f.y,r*k*sin(a))));
 f.ring(tip,r*.81,.005,gold,.89*focus,30,f.x,f.y);
 for(let i=0;i<12;i++){
  const q=TAU*i/12+t*2.4;
  f.ink.quad(at(q,.46),at(q+.093,.81),at(q,i%2?1:1.34),at(q-.093,.81),gold,focus);
  f.ink.tri(at(q-.24,.67),tip,at(q+.24,.67),i%2?red:orange,.86*focus);
 }
}

export function fireTrail(f,at,direction,u,distance,t){
 const a=smooth(0,.14,u)*(1-smooth(impact,.546,t));
 if(a<.005)return;
 const x=unit(cross(direction,Math.abs(direction[1])<.91?up:side)),y=cross(x,direction);
 const length=Math.min(u,1.96/Math.max(.1,distance))*(1-smooth(.449,.545,t));
 const wind=(v,q,r)=>add(at(u-v*length),add(mul(x,r*cos(q)),mul(y,r*sin(q))));
 for(let i=0;i<5;i++){
  const path=[];
  for(let j=0;j<=13;j++){
   const v=j/13,q=i*TAU/5+v*4.26-t*16;
   path.push(wind(v,q,(.018+.069*sin(PI*v)+v*.098)*a));
  }
  ribbon(f.ink,f.eye,path,k=>.069*(1-k),red,.93*a);
  ribbon(f.ink,f.eye,path,k=>.041*(1-k),i%2?orange:gold,a);
  ribbon(f.light,f.eye,path,k=>.014*(1-k),ivory,.63*a);
 }
 for(let i=0;i<17;i++){
  const v=(grain(i)+u*1.3)%1,p=wind(v,i*2.4,.14+v*.17);
  f.line(p,lift(p,.068),.011,gold,sin(v*PI)*a,0);
 }
 f.glow(at(u),.29,red,.69*a);
}

// Mara gathers fire on the point of her equipped weapon. Ana sends a
// smaller, non-igniting light out of the lantern in her right hand.
export function cast(f,e,actor,t,sea,kind,source){
 const sun=kind==='sunburst',lamp=kind==='lamp',tone=lamp||sun?foil:flame;
 const tip=place(actor?.sword,[0,actor?.sword?.userData.tipY??.844,0],lift(ground(e.from,sea),1.19));
 const end=lineOfFire(e,e.hits.find(h=>h.at===e.to),sea);
 const wind=pulse(t,.014,.233,.28,.419),bright=pulse(t,.23,.31,impact,.553);
 const u=clamp((t-.266)/(impact-.266)),path=v=>flight(tip,end,v,sun?.74:.33);
 const core=path(u);
 if(wind>0){
  if(!lamp)kindle(f,tip,wind,t);
  f.glow(tip,.38,tone,.47*wind);
  f.gleam(tip,.197,ivory,wind,t*4);
 }
 if(bright>0){
  if(!lamp){
   const d=unit(sub(path(u+.001),path(u-.001)));
   fireTrail(f,path,d,u,Math.hypot(...sub(end,tip)),t);
  }
  for(let i=0;i<(sun?4:2);i++){
   const at=v=>arc(path(v),i*TAU/(sun?4:2)+7*v,(sun?.222:.107)*sin(PI*v));
   stroke(f,at,i%2?tone:ivory,.743*bright,.017,12,Math.max(0,u-.63),u);
  }
  f.gleam(core,sun?.397:.238,ivory,bright,.017+t*4);
 }
 if(t<impact||lamp){
  f.illuminate(core,tone,.48*wind+.69*bright);
  return tone;
 }
 if(!sun){
  emberHit(f,e,source,t,sea,end);
  return tone;
 }
 // Only the tiles specified by Sunburst receive the gilded shockwave.
 // It leaves the floor and any ice intact.
 const floor=lift(ground(e.to,sea),.104),k=pulse(t,.46,.517,.63,.954);
 const v=smooth(.46,.774,t);
 f.medallion(floor,.338+.78*v,gilt,k,t*.74,side,front,12);
 for(const id of e.tiles){
  const p=lift(ground(id,sea),.088);
  if(id!==e.to)stroke(f,s=>flight(floor,p,s,.138),gilt,.814*k,.024,10,0,v);
  f.ring(p,.118+.27*v,.014,foil,k,16);
  sparks(f,p,t-impact,foil,8,.743,.41);
 }
 for(let i=0;i<12&&k>.001;i++){
  const a=i*TAU/12+t*.41;
  const p=arc(floor,a,.179+.351*v,.21+.41*v);
  const q=arc(floor,a,.691+.522*v,.426+v*(i%2?.36:1.31));
  f.gem(p,q,.061*k,wine,gilt,k,a);
  f.line(p,q,.014,ivory,.84*k,.28*k);
 }
 f.illuminate(end,gilt,.61*bright+1.37*k,.173*k);
 return tone;
}

// A hot strike ignites exactly one square. On ice the legal thaw footprint
// determines each billow, while a breaking bridge throws scorched splinters.
export function emberHit(f,e,source,t,sea,contact){
 const center=lift(ground(e.to,sea),.068),age=(t-impact)/(1-impact);
 const power=pulse(age,0,.13,.41,.96),flash=1-smooth(.09,.33,age);
 if(age<0||age>=1)return;
 const pool=h=>contact?lerp(contact,lift(center,h),smooth(0,.222,age)):lift(center,h);
 f.gleam(center,.41,ivory,.91*flash,t*2);
 if(source?.mist){
  for(const [i,id] of source.mist.entries()){
   const p=lift(ground(id,sea),.06),v=clamp((age-(i?.085:0))*(i?1.13:1));
   const a=pulse(v,0,.17,.45,.97);
   f.ring(p,.12+.34*Math.sqrt(v),.013,ice,a,24);
   for(let j=0;j<(i?6:15);j++){
    const q=j*2.4+v,life=clamp(v*1.24-grain(j)*.21);
    const b=arc(p,q,.071+life*.47,life*(.97+grain(j+7)*.94)),r=.14+.34*life;
    f.ink.spot(b,mul(f.x,r),mul(f.y,r*1.21),j%2?[.54,.74,.81]:pearl,.49*a);
    if(j%4===0)f.ring(b,r*.56,.005,pearl,.61*a,12,f.x,f.y,q,1.91);
   }
   sparks(f,p,t-impact,ice,i?5:12,1,.47);
  }
  f.illuminate(pool(.29),ice,.61*power+.47*flash);
  return;
 }
 const boards=source?.planks;
 const light={quad:f.light.quad,glow:(p,w,h,c,a)=>f.glow(p,w,c,a,h)};
 f.ring(center,.119+.42*Math.sqrt(age),.018,gold,power,32);
 for(let i=0;i<7;i++){
  const q=TAU*i/7;
  const height=source?.fire?1.06:.42;
  plume(f.ink,light,f.eye,arc(center,q+age,.257*power),
   height*(1+.29*cos(q*3+age*9))*power,.117,q,age*9,power);
 }
 for(let i=0;i<39;i++){
  const q=i*2.4,delay=grain(i)*.081,v=clamp((age-delay)*(1+.49*grain(i+5))/(1-delay));
  const a=pulse(v,0,.078,.48,1);
  if(a<.005)continue;
  const at=k=>arc(center,q+.44*k,(.45+.59*grain(i+1))*k,
   (.45+grain(i+12)*1.14)*k*(3.7-3.06*k));
  const p=at(v),tail=at(Math.max(0,v-.054));
  if(boards&&i%3===0)f.gem(tail,p,.037,wine,gilt,a,q+v*9);
  else f.line(p,tail,.016,orange,a,0,0,f.ink);
  f.line(p,tail,.008,ivory,a,0);
  f.glow(p,.056,orange,.77*a);
 }
 f.illuminate(pool(.39),orange,.89*power+.76*flash);
}
