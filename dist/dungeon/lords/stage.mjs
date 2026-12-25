// What all five boss bodies share: reading the battle into a pose, arms that
// reach between two moving points, and the great hands of the first boss.
import {clamp,smooth,mix,sub,sin,cos,lerp,shift,group,PI,TAU} from '../../shrine/forge.mjs';
import {link,hinge} from '../../lantern/foes-work.mjs';
import {bone,bonePiece,claws,HORN,METAL,ENAMEL,GLOW,gilt,band,stud,night,sides,zero} from '../bodies/craft.mjs';

const find=(s,id)=>s?.units?.find(u=>u.id===id);
const beat=(a,b,c,d,t)=>smooth(a,b,t)*(1-smooth(c,d,t));
export function reading(b,origin,s,e,progress,reduce,view){
 const t=clamp(progress),kind=e?.kind,still=reduce?+(t>=.46):t;
 const damage=id=>e?.hits?.find(h=>h.id===id&&(h.dead||h.damage>0));
 const hurt=id=>!reduce&&damage(id)?beat(.39,.49,.53,.91,t):0;
 const broken=id=>find(s,id)?.hp===0?1:damage(id)?.dead||find(e?.frame,id)?.hp===0?smooth(.44,.99,still):0;
 const strike=kind==='sweep'||kind==='decree',won=kind==='win';
 const fall=won?reduce?1:.2+.8*smooth(.03,.97,t):s.result==='win'?1:.2*broken('boss');
 const open=kind==='breach'&&e.heroic==='expose'?smooth(.12,.8,still):s.phase?1:0;
 const lit=b.controls.length?s.bells.length/b.controls.length:0,then=e?.frame?.bells?e.frame.bells.length/b.controls.length:lit;
 return {t,enter:kind==='entrance'&&!reduce?clamp(view?.entrance??t):1,
  actor:strike?e.actor:null,name:e?.name,strike:strike&&!reduce?t:0,
  wind:strike&&!reduce?beat(.02,.29,.33,.47,t):0,push:strike&&!reduce?beat(.31,.47,.58,.96,t):0,
  to:strike&&e.to?sub(b.point(e.to),origin):[0,-.8,5],
  hit:hurt('boss'),hurt:{left:hurt('left'),right:hurt('right')},broken:{left:broken('left'),right:broken('right')},
  open,rage:s.phase===2||kind==='breach'&&e.heroic==='enrage'?kind==='breach'&&!reduce?smooth(.2,.7,t):1:0,
  shock:kind==='breach'&&!reduce?beat(.1,.38,.43,.94,t):0,lit:mix(lit,then,smooth(.4,.7,still)),fall};
}
// Two rigid bones between a shoulder and a hand. Both ends stay in their
// sockets however far the hand travels.
export function reach(upper,lower,elbow,a,b,guide,l1,l2){
 const d=sub(b,a),span=Math.hypot(...d),full=l1+l2,k=span>full*.985?span/(full*.985):1;
 const p=hinge(a,b,l1*k,l2*k,sub(guide,a));
 link(upper,a,p,1);link(lower,p,b,1);elbow?.position.set(...p);return p;
}
export function greatHand(r,parent,s,{skin=bone,nail=gilt,ring=true,size=1,gem='6fe0c0'}={}){
 const g=group(parent),z=size;g.name='Great hand';
 r.part(g,'Palm',zero,m=>{
  m.lathe([0,.02,.05],[[-.14,.3*z,.34*z],[-.03,.42*z,.44*z],[.09,.38*z,.4*z],[.17,.2*z,.24*z]],skin,HORN,14,0,.7);
  m.lathe([0,.06,-.38*z],[[-.17*z,.17*z,.13*z],[0,.24*z,.2*z],[.19*z,.18*z,.15*z]],skin,HORN,12,0,.6);
  for(let i=0;i<4;i++){const x=(i-1.5)*.2*z;bonePiece(m,[x*.55,.17,-.24*z],[x,.13,.4*z],.055*z,skin)}
  m.lathe([0,.215,.03],[[-.03,.17*z],[.02,.18*z],[.05,.1*z]],gilt,METAL,16);stud(m,[0,.28,.1*z],.0001,.0001,gem);m.oval([0,.26,.03],[.1*z,.05,.1*z],gem,GLOW,12,6);
  for(let i=0;i<8;i++){const a=i*TAU/8;m.rod([.17*z*sin(a),.225,.03+.17*z*cos(a)],[.26*z*sin(a),.2,.03+.26*z*cos(a)],.025,.003,gilt,METAL,5)}
 });
 const fingers=[-1.5,-.5,.5,1.5].map((x,i)=>{
  const l=(i===1||i===2?.42:.36)*z,a=r.part(g,'Finger',[x*.2*z,.12,.42*z],m=>{bonePiece(m,zero,[0,0,l],.075*z,skin);if(ring){m.rod([0,0,l*.42],[0,0,l*.6],.082*z,.082*z,gilt,METAL,10);m.oval([0,.09*z,l*.51],[.04*z,.03*z,.04*z],gem,GLOW,8,5)}});
  const b=r.part(a,'Knuckle',[0,0,l],m=>{bonePiece(m,zero,[0,0,l*.8],.062*z,skin);m.tube([[0,0,l*.8],[0,.02,l*1.05],[0,-.05,l*1.38]],[.062*z,.05*z,.004],nail,HORN,8,true)});
  a.rotation.y=x*.12;return [a,b];
 });
 const ta=r.part(g,'Thumb',[-s*.36*z,.02,-.06*z],m=>bonePiece(m,zero,[-s*.24*z,0,.28*z],.08*z,skin)),tb=r.part(ta,'Thumb tip',[-s*.24*z,0,.28*z],m=>{bonePiece(m,zero,[-s*.04*z,0,.3*z],.065*z,skin);m.tube([[-s*.04*z,0,.3*z],[-s*.03*z,.02,.42*z],[0,-.05,.58*z]],[.065*z,.05*z,.004],nail,HORN,8,true)});
 return {root:g,curl(k,spread=0){fingers.forEach(([a,b],i)=>{a.rotation.x=.02+.55*k;b.rotation.x=.3+1.1*k;a.rotation.y=(i-1.5)*(.1+.16*spread)});ta.rotation.x=.1+.5*k;tb.rotation.x=.2+.9*k}};
}
// Rise, breathe and sink. Returns the values every body starts from.
export function carriage(rig,p,time,depth=9.5){
 const rise=smooth(-.05,.6,p.enter),sink=smooth(.26,1,p.fall),bow=smooth(.05,.6,p.fall);
 rig.visible=p.enter>.03&&p.fall<.998;
 rig.position.set(.05*sin(p.t*90)*p.shock,-depth*(1-rise)-depth*sink,-1.2*(1-rise));
 return {rise,sink,bow,alive:1-sink,breath:sin(time*1.7),settle:sin(PI*smooth(.48,.75,p.enter))};
}
export const handOn=(p,id,rest,{height=2.7,far=1,drop=.1}={})=>{
 const mine=p.actor===id,all=p.actor==='boss';
 const w=mine?p.wind:0,k=mine?p.push:0,s=id==='left'?-1:1;
 const target=[mix(rest[0],p.to[0],far),p.to[1]+drop,mix(rest[2],p.to[2],far)-.45];
 let q=lerp(shift(rest,s*.35*w,height*w,-.5*w),target,k);
 if(all)q=shift(q,s*.5*p.wind,1.1*p.wind,0);
 return shift(q,0,-1.6*p.broken[id],0);
};
export {find,beat};
// Embers, souls and sparks that climb around a boss and wink out above it.
export function motes(r,parent,n,cols,{wide=2.4,tall=5.5,low=-1,size=.09,z=0}={}){
 const bits=Array.from({length:n},(_,i)=>r.part(parent,'Mote',zero,m=>{const s=size*(.7+.6*((i*.618)%1));m.lathe(zero,[[-s*2,.002],[0,s],[s*2.6,.002]],cols[i%cols.length],GLOW,6)}));
 return (time,alive=1,rush=0)=>bits.forEach((o,i)=>{
  const u=(time*(.11+.05*((i*.38)%1))*(1+.6*rush)+i*.618)%1,a=i*2.4+time*(.25+.1*(i%3)),q=wide*(.72+.28*sin(i*1.9))*(1-.35*u);
  o.position.set(q*sin(a),low+tall*u,z+q*.6*cos(a));o.scale.setScalar(Math.max(.001,alive*sin(PI*u)*(1+.5*rush)));o.rotation.z=.3*sin(time*2+i);
 });
}
