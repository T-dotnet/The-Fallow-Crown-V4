import {PI,TAU,arc,shift,clamp,sin,cos,smooth,lerp,sub,add,mul,unit,cross,up} from './forge.mjs';
import {gilt,foil,paper,pearl,ice,lapis,sea,jade,scarlet,flame,wine} from '../v2/effects-paint.mjs';
import {raise,place,pulse,phase,flight,grain,stroke,sparks,fork,icicle,wake} from './foreshore-effects-craft.mjs';

const contact=.56,release=.32;
const atTarget=(c,id)=>c.body(id,c.e.hits.find(h=>h.id===id)?.at||c.e.to);
const tip=(model,y,fallback)=>place(model?.sword,[0,model?.sword?.userData?.tipY||y,0],fallback);

function blade({f,e,p,model,origin,end}){
 const spear=e.actor==='mire',tint=spear?flame:foil;
 const point=tip(model,spear?1.305:.844,end),grip=place(model?.sword,[0,.1,0],raise(origin,.89));
 const flash=pulse(p,.25,.49,.59,.79);
 if(!flash)return;
 f.line(grip,point,.081,tint,0,.72*flash,1);
 f.line(grip,point,.013,paper,0,flash);
 f.gleam(point,.217,tint,.83*flash,p);
 const dir=unit(sub(end,origin)),across=unit(cross(up,dir));
 if(spear){
  const k=pulse(p,.375,.517,.614,.7);
  for(const s of [-1,1])stroke(f,u=>add(lerp(grip,point,u),mul(across,s*.086*sin(PI*u))),flame,.016,k,9);
 }else{
  // The cut comes off the right shoulder and crosses the body. Project
  // its afterimage into the plane of the current blade and the upswing.
  const blade=sub(point,grip);
  const sweep=add(mul(across,.791),mul(up,.611));
  const tangent=mul(unit(cross(cross(blade,sweep),blade)),Math.hypot(...blade));
  const extent=smooth(.286,.537,p)*(1-.89*smooth(.587,.791,p));
  const arcAt=u=>{
   const a=(1-u)*extent*1.78;
   return add(grip,add(mul(blade,cos(a)),mul(tangent,sin(a))));
  };
  const inner=u=>lerp(grip,arcAt(u),1-.248*sin(PI*u));
  for(let i=0;i<14;i++){
   const a=i/14,b=(i+1)/14;
   f.ink.quad(arcAt(a),arcAt(b),inner(b),inner(a),gilt,.58*b*flash,0);
  }
  stroke(f,arcAt,gilt,.034,flash);
  stroke(f,inner,foil,.011,.64*flash);
 }
}

function arrow({f,e,p,model,origin,end,target}){
 const special=e.kind==='art',foe=e.actor==='extra',tone=foe?flame:special?ice:gilt;
 const lift=raise(origin,1),h=Math.hypot(...sub(target,origin))*.12;
 // The posed right glove and arrow shelf define the instant of release,
 // even if the recorder seeks straight to the flight without a draw frame.
 const tail=place(model?.arms?.[0]?.hand,[0,0,0],lift);
 const aim=place(model?.sword,[-.027,.058,.032],lerp(lift,end,.17));
 const shaft=.636*(model?.root?.scale.x||1);
 const first=add(tail,mul(unit(sub(aim,tail)),shaft));
 const start=lerp(first,add(lift,mul(unit(sub(end,lift)),shaft)),smooth(release,.457,p));
 const draw=pulse(p,.108,.26,release,.396);
 f.glow(aim,.327,tone,.39*draw);
 if(special)f.gleam(aim,.206,paper,.97*draw,p);
 if(p<release)return;
 const t=phase(p,release,contact),a=1-smooth(contact,.693,p);
 const at=u=>flight(start,end,u,h),head=at(t);
 if(a){
  const direction=unit(lerp(unit(sub(first,tail)),unit(sub(head,at(t-.013))),smooth(0,.35,t)));
  const base=sub(head,mul(direction,shaft)),across=unit(cross(direction,f.eye));
  stroke(f,at,tone,special?.045:.025,a,11,clamp(t-.63),t);
  f.line(base,head,.012,foe?wine:gilt,a,a,0,f.ink);
  f.line(base,head,.005,foil,a);
  f.gem(sub(head,mul(direction,.134)),head,.031,foe?wine:lapis,paper,a);
  for(const s of [-1,1]){
   const wing=add(base,mul(across,.046*s));
   f.ink.tri(base,wing,lerp(base,head,.237),foe?scarlet:pearl,a);
   if(special)stroke(f,u=>add(at(u),mul(across,.102*s*sin((t-u)*8))),foil,.009,.78*a,10,clamp(t-.52),t);
  }
  f.gleam(head,.122+(special?.119:0),tone,a,t);
  f.illuminate(head,tone,.28*a);
 }
 if(special&&p>=contact){
  const r=e.hits[0].id==='boss'?.628:.44,lock=smooth(contact,.749,p),a=pulse(p,contact,.621,.795,.998);
  for(let i=0;i<4;i++){
   const q=arc(target,i*PI*.5+.7,r*(1.9-.83*lock),.086);
   const v=lerp(end,raise(target,.281),lock);
   stroke(f,u=>flight(v,q,u,.17*(1-lock)),ice,.016,a,9);
   f.gem(q,raise(q,.314),.069,lapis,foil,a,p);
   f.gleam(q,.169,pearl,a,p);
  }
  wake(f,target,phase(p,.549,.916),ice,r*1.89);
 }
}

function storm(c){
 const {e,f,p,model,origin,target,end}=c;
 const power=pulse(p,.037,.254,.52,.71),arc=pulse(p,.415,.552,.647,.832);
 const source=tip(model,.844,raise(origin,1.31));
 const far=raise(end,3.8),seal=raise(end,2.489+.54*(1-smooth(.22,.535,p)));
 const charge=pulse(p,.18,.406,.532,.78);
 f.glow(source,.598,ice,.65*power);
 f.gleam(source,.39,pearl,.94*power,p*2);
 f.medallion(raise(origin,.113),.496*power,foil,.73*power,p*.58);
 if(power>.01){
  const to=u=>flight(source,end,u,.764);
  stroke(f,to,ice,.021,power,18,smooth(.52,.687,p),smooth(.174,.496,p));
  for(const s of [-1,1]){
   stroke(f,u=>add(to(u),mul(f.x,s*.163*sin(u*9)*sin(u*PI))),foil,.009,power*.85,18,
    smooth(.498,.659,p),smooth(.249,.502,p));
  }
 }
 if(charge){
  f.medallion(seal,.719,foil,.96*charge,p*1.28,undefined,undefined,12);
  for(let i=0;i<8;i++){
   const a=TAU*(i/8)+p;
   const q=shift(seal,.59*sin(a),0,.59*cos(a));
   f.line(q,raise(q,-.43*charge),.007,paper,charge*.91,0);
  }
 }
 if(arc){
  const half=phase(p,.405,.56),bolt=lerp(far,end,half);
  fork(f,far,bolt,p,arc,.039,2);
  f.glow(bolt,.71,ice,.56*arc);
  f.line(far,bolt,.23,lapis,.1*arc,.5*arc,1);
  f.line(end,raise(target,.127),.071,pearl,arc*half,0,1);
  for(const hit of e.hits.filter(h=>h.at!==e.to)){
   const d=atTarget(c,hit.id);
   fork(f,end,d,p,pulse(p,.517,.573,.681,.83),.032,2,hit.at.charCodeAt(0));
  }
 }
 const burn=pulse(p,.477,.56,.594,.813);
 f.illuminate(lerp(source,raise(end,.22),smooth(.392,.522,p)),ice,.28*power+.978*burn,.143*burn);
 wake(f,target,phase(p,.532,.923),ice,1.427);
 sparks(f,end,p-contact,pearl,25,1.38);
}

function rime(c){
 const {e,f,p,model,origin,target,end}=c;
 const frost=e.kind==='art',source=tip(model,.688,raise(origin,1.42));
 const charge=pulse(p,.037,.196,.359,.596);
 f.glow(source,.397,ice,charge*.74);
 f.gleam(source,.276,pearl,charge,p*1.32);
 const t=phase(p,.254,contact),a=1-smooth(.537,.664,p);
 const at=u=>flight(source,end,u,.173*Math.hypot(...sub(source,end)));
 if(t&&a){
  const tip=at(t);
  stroke(f,at,ice,.047,a,16,clamp(t-.59),t);
  f.gem(at(t-.114),tip,.092,lapis,pearl,a,p*6);
  f.glow(tip,.33,ice,.63*a);
  if(frost){
   for(const s of [-1,1])stroke(f,u=>add(at(u),mul(f.x,s*.221*sin(PI*u))),sea,.018,a,10,clamp(t-.419),t);
   f.medallion(tip,.291,pearl,.93*a,p*4,f.x,f.y,6);
  }
 }
 const radius=frost?1.45:.73,bloom=pulse(p,.436,.565,.64,.911);
 if(bloom){
  f.medallion(raise(target,.104),radius*(.691+.26*smooth(.451,.743,p)),ice,bloom,p*.19,undefined,undefined,6);
  wake(f,target,phase(p,.521,.896),sea,radius);
  f.illuminate(raise(target,.761),ice,bloom*.83,.067*bloom);
 }else if(a)f.illuminate(at(t),ice,.43*charge);
 for(const h of e.hits){
  if(h.heal!=null)continue;
  const q=c.base(h.id,h.at),n=frost?7:4;
  for(let i=0;i<n;i++){
   const angle=TAU*(i+.22*grain(i))/n;
   const k=pulse(p,.501+.065*grain(i+5),.637+.092*grain(i),.728,.976-.055*grain(i+2));
   const b=arc(q,angle,.24+.19*grain(i+2),.031);
   icicle(f,b,angle,k*(.354+grain(i+9)*.74),k*.149,k,.28);
  }
 }
}

export function ward(f,q,p,heal=false){
 const light=heal?jade:ice,stage=smooth(0,.57,p),a=pulse(p,0,.29,.68,1);
 if(!a)return;
 const centre=raise(q,.067);
 f.medallion(centre,.563,light,.87*a,.2*stage);
 for(let i=0;i<3;i++){
  const theta=i*TAU/3+.21;
  const at=t=>arc(q,theta+t*3,.438+.121*sin(PI*t),.071+t*1.198);
  const u=.18+.82*stage;
  stroke(f,at,i===0?foil:light,.024,a,10,clamp(1.34*p-.39),u);
  f.gleam(at(u),.134,paper,.74*a,p);
 }
 if(heal){
  f.glow(raise(q,.686),.628,jade,.31*a,.861);
  for(let i=0;i<6;i++)f.gleam(arc(q,i*TAU/6,.39,.19+1.359*((p+i*.337)%1)),.114,foil,a,.36);
 }
}

export function attack(c){
 const {e,f,p,origin}=c;
 if(e.kind==='guard'){
  ward(f,origin,p);
  f.illuminate(raise(origin,.806),sea,.48*pulse(p,.087,.43,.587,.887));
 }else if(e.actor==='archer'||e.actor==='extra')arrow(c);
 else if(e.actor==='mage')rime(c);
 else if(e.actor==='mara'&&e.kind==='art')storm(c);
 else blade(c);
}
