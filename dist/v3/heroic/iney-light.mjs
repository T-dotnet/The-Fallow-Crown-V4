import {PI,TAU,sin,cos,shift,add,mul,lerp,arc,smooth,side,front} from '../../shrine/forge.mjs';
import {paintBox,pearl,ice,lapis,sea,foil,gilt} from '../../v2/effects-paint.mjs';
import {grain,fract,windowAt,stroke,flake} from '../../lantern/phoenix-fire-brush.mjs';

const rime={base:[.044,.327,.746],wash:ice,fillet:pearl};
const wind={base:[.047,.346,.415],wash:sea,fillet:pearl};
const chime={base:[.651,.255,.029],wash:gilt,fillet:foil};


// The glow follows a point on the enamel. Lifting it a few millimetres
// towards the camera avoids z-fighting without making it visible from
// directly behind the solid silhouette.
function candle(f,p,r,c,alpha,time){
 const q=add(p,mul(f.eye,.053));
 f.glow(q,r,c,.37*alpha);
 f.gleam(q,.36*r,pearl,.76*alpha,time*.233);
}

function breath(f,muzzle,time,power){
 if(power<.01)return;
 for(let j=0;j<7;j++){
  const t=fract(time*.633+j/7),p=shift(muzzle,
   (.246*sin(time*1.72+j*4)-.34)*t,-.657*t+.36*t*t,.112+1.106*t);
  f.glow(p,.183+.37*t,ice,power*.177*sin(t*PI),.122+.271*t);
 }
}

function brokenGlass(f,center,dir,t,strength=1){
 const pulse=windowAt(.386,.469,.611,.927,t);
 if(pulse<.01)return;
 const v=smooth(.411,.921,t),burst=windowAt(.446,.529,.573,.741,t);
 f.glow(center,1.33,pearl,pulse*.336);
 f.ring(center,.31+v*1.315,.026,ice,pulse,28,f.x,f.y);
 f.gleam(center,.764*burst,foil,burst,.952*v);
 for(let j=0;j<(f.compact?21:34);j++){
  const k=j*157+dir,l=grain(k),a=l*TAU+v*.533;
  const offset=(.167+grain(k+1)*1.413)*v*strength;
  const q=shift(center,dir*(.395*v+.2)+offset*sin(a),offset*cos(a)-v*v*2.813+.412*v,
   offset*(.531+cos(a*3.47)));
  flake(f,q,(.068+.184*grain(k+9))*strength,a+v*(j%7),.759*pulse,j%5?pearl:gilt,j%5?lapis:chime.base);
 }
}

// A needle bursts through every actual square in the attack pattern,
// including empty water. A struck fighter gets an additional pair of
// small blades to either side, leaving the damage reading in the middle.
function splinter(f,p,t,strength,hit,key){
 const flash=windowAt(.013,.158,.472,.973,t);
 if(flash<.01)return;
 const k=smooth(.001,.291,t)*(1-smooth(.53,.937,t));
 const h=k*strength*(.518+.517*grain(key));
 f.glow(shift(p,0,.32*h),.829,ice,.406*flash,.735*h);
 f.ring(p,.164+.381*t,.027,pearl,.55*flash,12);
 for(let j=0;j<(hit?3:1);j++){
  const dx=j===1?-.309:j===2?.309:0;
  const q=shift(p,dx,0,j?-.129:0);
  const tip=shift(q,dx*1.44+.157*sin(key),h*(j?.751:1),.266*k);
  f.gem(shift(q,0,-.116),tip,.196*k,rime.base,pearl,.884*flash,key);
  f.gleam(tip,.182,pearl,.915*flash,key-.283*t);
 }
}
function strikeTiles(f,e,b,t,storm){
 for(let j=0;j<(e.tiles?.length??0);j++){
  const id=e.tiles[j];
  if(id===e.from)continue;
  const p=b.point(id);
  const offset=storm?(p[2]+2)*.015:(p[2]+2)*.032;
  const v=(t-.337-offset)/.464;
  if(v<0||v>1)continue;
  const hit=e.hits?.some(h=>h.at===id);
  splinter(f,shift(p,0,.069),v,hit?1.77:storm?1.391:1.079,hit,j*31+183);
 }
}

function lance(f,model,b,e,t){
 const s=e.actor==='left'?-1:1;
 const start=model.anchor(e.actor),root=model.tip(e.actor);
 const target=shift(b.point(e.to),0,.317);
 const arcPower=windowAt(.191,.344,.522,.804,t),v=smooth(.211,.539,t);
 const draw=windowAt(.029,.181,.235,.427,t);
 candle(f,start,1.346,ice,draw+arcPower,t);
 if(draw>.005){
  const r=(.269+.626*smooth(.036,.202,t));
  f.medallion(start,r,pearl,draw*.755,s*t*3.313,f.x,f.y,6);
  for(const p of model.stars(e.actor))stroke(f,u=>lerp(p,start,u),.043,draw,rime,9);
 }
 if(arcPower>.005){
  // The bright edge follows the moving antler from its seal to its
  // tip. A wider blue crescent trails the point.
  for(let i=-1;i<=1;i++){
   const heel=lerp(start,root,(i+1)*.471);
   const tex=u=>{
    const d=Math.min(1,u*v);
    const bend=sin(d*PI);
    return shift(lerp(heel,target,d),s*bend*(1.124+i*.397),bend*(i*.32+.093),bend*.604);
   };
   stroke(f,tex,i?.074:.137,arcPower*(i?.76:1),i<0?wind:rime,21);
   f.glow(tex(1),.881,pearl,.55*arcPower);
  }
  for(let j=0;j<18;j++){
   const u=grain(j+824)*v;
   const q=shift(lerp(root,target,u),s*sin(u*PI)*1.09,sin(29*u+t*4)*.485,.254);
   flake(f,q,.102,t*11+j,.79*arcPower,j%5?pearl:foil,rime.base);
  }
 }
 strikeTiles(f,e,b,t,false);
}

function whiteout(f,model,b,e,t,rage){
 const muzzle=model.anchor('muzzle'),target=shift(b.point(e.to),0,.387);
 const gather=windowAt(.032,.19,.278,.449,t),blow=windowAt(.199,.322,.592,.844,t);
 const travel=smooth(.243,.499,t),spiral=4.467*t;
 f.glow(muzzle,1.076,pearl,.833*gather+.77*blow);
 if(gather>.005){
  for(let j=0;j<5;j++){
   const a=j*TAU/5;
   stroke(f,u=>arc(shift(muzzle,0,1.188*(1-u)),a+spiral+3*u,(1-u)*2.1),.049,.77*gather,rime,13);
  }
 }
 if(blow>.004){
  const path=(u,spread=0)=>{
   const v=u*travel;
   return shift(lerp(muzzle,target,v),spread*2.778*v*v,.311*sin(PI*v),.118*sin(v*TAU));
  };
  for(let j=0;j<6;j++){
   const a=j*TAU/6;
   const cloud=u=>{
    const p=path(u,(j-2.5)*.436);
    const k=sin(u*PI)*(.177+.653*u);
    return shift(p,k*sin(a+8*u-12*t),k*cos(a+11*u-12*t),.53*k);
   };
   stroke(f,cloud,j%2?.103:.172,.754*blow,j%2?wind:rime,18);
   f.glow(cloud(1),.95,ice,.364*blow);
  }
  for(let i=0;i<6;i++){
   const k=fract(i/6+2.94*t);
   const p=path(k),q=shift(p,0,.087);
   f.ring(q,.081+k*.763,.017+k*.052,ice,.439*blow,24,f.x,f.y);
  }
  for(let j=0;j<(f.compact?26:51);j++){
   const v=fract(t*2.36+grain(j*8+379));
   const p=path(v,grain(j*6)*2.68-1.34);
   const n=shift(p,.413*cos(j*22+v*6),.834*sin(j*323+v*4),.426*grain(j));
   flake(f,n,.061+.151*v,j*214+v*8,.758*blow,rage&&j%6===0?foil:pearl,lapis);
  }
 }
 strikeTiles(f,e,b,t,true);
}

function thaw(f,b,e,t){
 if(e.kind==='thaw'){
  for(let i=0;i<e.tiles.length;i++){
   const p=b.point(e.tiles[i]);
   const v=smooth(.017,.951,t);
   const burst=windowAt(.016,.211,.58,.951,t);
   f.ring(shift(p,0,-.126),.117+.572*v,.026,pearl,burst,22);
   for(let j=0;j<7;j++){
    const q=arc(p,j*TAU/7+t*.344,v*.63,.57*sin(PI*v)-.219*v);
    flake(f,q,.077+.059*grain(j+i),v*4.947+i+j,burst,pearl,lapis);
   }
  }
  return;
 }
 const source=b.point(e.to);
 const power=windowAt(.073,.29,.514,.911,t);
 const rise=smooth(.087,.507,t);
 const opening=b.sluices.indexOf(e.to);
 f.medallion(shift(source,0,.184),.314+rise*.475,opening>=0?ice:foil,power,t*2);
 f.glow(shift(source,0,.684),.68,gilt,power*.41,1.183);
 if(opening>=0){
  for(const id of b.crossings[opening]){
   const p=shift(b.point(id),0,.071);
   stroke(f,u=>shift(lerp(source,p,u*rise),0,.786*sin(u*PI)),.05,power,rime);
  }
 }
}

// The central halo is solid chased gold. This larger broken aureole
// only appears when the court opens, or when the exposed Hart enrages.
function aureole(f,head,time,power,anger){
 if(power<.008)return;
 const c=add(head,mul(f.eye,-1.546));
 const r=1.617+.057*sin(time*1.77),warm=anger?gilt:ice;
 const P=(a,r)=>add(c,add(mul(f.x,r*cos(a)),mul(f.y,r*sin(a))));
 f.glow(c,r*1.592,warm,power*.296);
 f.ring(c,r,.022,warm,power*.874,54,f.x,f.y);
 f.ring(c,r*.937,.011,foil,power*.854,54,f.x,f.y);
 for(let j=0;j<20;j++){
  const a=j*TAU/20+time*.088;
  const tip=P(a,r*(j%5===0?1.433:j%2?1.219:1.101));
  f.light.tri(P(a-.038,r*.984),tip,P(a+.038,r*.984),j%2?warm:foil,power*.88);
  f.gleam(P(a+PI/20,r*.958),.083,pearl,power*.79,a);
  if(j%2)f.line(P(a,r*.645),P(a,r*.923),.018,warm,.04*power,.773*power);
 }
}

function peal(f,model,home,t,entry,angry){
 const left=windowAt(.071,.207,.335,.674,t);
 const echo=windowAt(.438,.566,.673,.927,t);
 const head=model.anchor('boss'),v=smooth(.238,.864,t);
 const strength=entry?.79:1;
 aureole(f,head,3*t,left,angry);
 for(let i=0;i<2;i++){
  const sign=i===0?-1:1;
  const level=entry?model.anchor(i===0?'left':'right'):shift(head,sign*.969,.18);
  const a=windowAt(.181,.291,.428,.639,t);
  stroke(f,u=>shift(lerp(level,shift(home,sign*1.676,.192,.172),u),sign*1.71*sin(PI*u),
   .042*sin(u*13),.192*sin(u*9)),.046*strength,a*.811,angry?chime:rime,19);
  const stamp=shift(home,sign*.352,.061,.231);
  const size=.28+v*1.606;
  f.medallion(stamp,size,angry?gilt:ice,echo*.865,sign*2.554*t,side,front,6);
 }
 const lift=windowAt(.153,.254,.578,.854,t)*strength;
 for(let j=0;j<(f.compact?19:31);j++){
  const a=grain(711+j)*TAU+2.301*t;
  const p=arc(home,a,1.067+grain(104+j)*2.047,.17+fract(grain(j*73)+1.331*t)*6.06);
  flake(f,p,.081+.082*grain(j*54),3*a+t,lift,j%4?pearl:gilt,angry?chime.base:rime.base);
 }
}

function requiem(f,model,home,t){
 const a=windowAt(.013,.146,.299,.563,t);
 const stamp=windowAt(.413,.604,.712,.981,t);
 const v=smooth(.141,.942,t);
 aureole(f,model.anchor('boss'),t*7,a,false);
 const last=shift(home,0,.068,.094);
 f.ring(last,.314+v*2.743,.036,foil,stamp*.911,42);
 f.ring(last,.271+v*2.291,.029,ice,stamp*.753,42);
 f.glow(shift(last,0,.366),2.531,ice,stamp*.647,1.497);
 // The chime falls silent. A spiral of golden leaves and blue frost
 // rises out of the collar even as the head and chest sink.
 const wind=windowAt(.141,.318,.683,.987,t);
 for(let j=0;j<4;j++){
  const a=j*TAU/4+v*2.149;
  stroke(f,u=>arc(last,a-3.664*u,(.644+u*1.912)*(1+v*.444),.313+u*(2.488+v*2.097)),
   .042,wind*.773,j%2?rime:chime,24);
 }
 for(let j=0;j<(f.compact?37:61);j++){
  const a=TAU*grain(j+1171)+2.611*v;
  const p=arc(last,a,(.24+v*3.247)*(.354+grain(j*1273)),
   1.231+grain(j*11)*4.223+.429*sin(4*a)+v*1.871);
  flake(f,p,.068+.132*grain(j*6),j+4.471*t,wind,j%3?foil:pearl,j%3?chime.base:rime.base);
 }
}

function answer(f,model,b,e,t){
 for(const h of e.hits||[]){
  if(!['left','right','boss'].includes(h.id)||h.damage<0)continue;
  const center=model.anchor(h.id),part=h.id!=='boss',dir=h.id==='right'?1:-1;
  const lit=windowAt(.337,.452,.51,.788,t);
  const spring=e.kind==='use'&&b.workers.includes(e.to);
  if(spring||e.from&&b.cell(e.from)){
   const sender=spring?e.to:e.from,source=shift(b.point(sender),0,spring?.211:1.014);
   const v=smooth(.206,.474,t),power=windowAt(.211,.377,.46,.613,t);
   // Link the floor-level impact to its high seal. Do not bend or
   // displace any of the party's attacks or the ordinary damage stream.
   stroke(f,u=>shift(lerp(source,center,u*v),dir*(spring?.537:.182)*sin(PI*u*v),
     .351*sin(u*PI*v)),spring?.079:.031,power*(spring?1:.535),spring?chime:rime,17);
  }
  f.gleam(center,.858,foil,lit,1.188*t);
  f.glow(center,.693,h.damage>0?gilt:ice,lit*.82);
  if(!h.damage)f.medallion(center,1.36,ice,.87*lit,-t*1.147,f.x,f.y,8);
  if(part&&(h.dead||h.hp===0)){
   const origin=shift(model.anchor('boss'),dir*2.281,1.314,-.538);
   brokenGlass(f,origin,dir,t,1.244);
  }else if(part)brokenGlass(f,center,dir,t,.473);
 }
}

export function winterLight(field,model,b){
 const f=paintBox({hidden:field}),home=b.point(b.spawn.boss);
 return (s,e,t,time,view,pose)=>{
  f.begin(view);
  f.compact=view.span>23;
  const kind=e?.kind,anger=s.phase>=2;
  const head=model.anchor('boss');
  const action=!pose.still;
  if(pose.fall<1){
   for(const id of ['left','right']){
    if(pose[id]>=1)continue;
    const power=(1-pose[id]);
    const shine=.45+.21*cos(time*2.32+(id==='left'?0:PI));
    candle(f,model.anchor(id),.566,ice,power*shine,time);
    model.stars(id).forEach((q,i)=>{
     const blink=smooth(.513,.99,cos(time*2.133+i*2.41+(id==='left'?1:0)));
     f.glow(q,.401,ice,power*(.121+.203*blink));
     f.gleam(q,.093+.257*blink,pearl,power*(.309+.594*blink),.741+.129*time);
    });
   }
   if(anger&&kind!=='win')aureole(f,head,time,.694+.161*sin(time*3.048),true);
   candle(f,head,.424+.161*pose.glow,anger?foil:ice,.447+.481*pose.glow,time);
   if(action)breath(f,model.anchor('muzzle'),time,1-pose.fall);
  }
  if(action&&e){
   if(kind==='entrance'||kind==='breach')peal(f,model,home,t,kind==='entrance',e.heroic==='enrage');
   if(kind==='sweep'&&e.to)lance(f,model,b,e,t);
   if(kind==='decree'&&e.to)whiteout(f,model,b,e,t,anger);
   if(kind==='use'||kind==='thaw')thaw(f,b,e,t);
   if(kind==='win')requiem(f,model,home,t);
   if(e.hits?.length)answer(f,model,b,e,t);
  }
  f.finish();
 };
}
