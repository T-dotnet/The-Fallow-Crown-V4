// The elemental patrols of Acts IV and V pose themselves, outside the shared
// skeleton. This lays the same weight over them: they gather, throw their
// whole body into a blow and are knocked away from the hand that hit them.
// Like the game's own pose, everything here is a function of the clock.
export * from '/lantern/foes.mjs';
import {makeFoes as original,poseFoe as pose} from '/lantern/foes.mjs';
import {Group} from '../../../shrine/vendor/three.module.min.js';
import {clamp,smooth} from '../../../shrine/forge.mjs';
import {carve} from './carve.mjs';
import {stride,pawRoute,landing} from './stride.mjs';
import {hasGraphicsChoice} from '../../../v5/graphics.mjs';
import {engineStride} from '../dungeon/engines.mjs';
import {cueOf,topple} from '../realm/performance.mjs';

const {sin,cos,atan2}=Math;
const arc=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
// reach: how far a blow carries them. tilt: long bodies pitch less, so that
// no paw sinks into the floor. leap: spring off the ground. mass: how much of
// a knock they take. hover: carried by the air.
const builds={
 wolf:{reach:1.25,tilt:.35,leap:.11,mass:1.1},bull:{reach:1.1,tilt:.25,leap:0,mass:.6},
 crane:{reach:.8,tilt:.8,leap:.07,mass:1.15},eel:{reach:.8,tilt:.7,leap:0,mass:.9},
 sentinel:{reach:1,tilt:1,leap:0,mass:1.1,hover:.022},coil:{reach:.35,tilt:.6,leap:.05,mass:.7},
 kite:{reach:1.1,tilt:.9,leap:.08,mass:1.1},duelist:{reach:1.1,tilt:.9,leap:0,mass:1},mason:{reach:.8,tilt:.9,leap:0,mass:.75}
};
export async function makeFoes(...given){
 const foes=await original(...given);
 for(const a of Object.values(foes)){
  // The siege dog climbs real steps. Its joints have to reach the tread
  // before the costume is fitted. Other patrols bring their own skin.
  a.kennel=a.type==='candleHound'&&(given[1].dungeon?.siege||!hasGraphicsChoice());
  if(a.kennel)a.stride=stride(a,given[1]);
  carve(a);
  if(a.planted&&given[1].stairs?.length)a.stairAt=landing(given[1],.211);
  if(!a.stride&&!a.planted)a.stride=stride(a,given[1])||engineStride(a);
  given[0].hall?.dress(a);
  const body=a.body_=new Group();
  body.add(...a.root.children);a.root.add(body);
 }
 return foes;
}
export function poseFoe(a,time,state={}){
 const {move=0,attack:t=0,hit=0,fall=0,phase=0,reduce=false}=state,body=a.body_;
 if(!body)return pose(a,time,reduce?state:{...state,fall:topple(fall)});
 body.position.set(0,0,0);body.rotation.set(0,0,0);body.scale.set(1,1,1);
 if(a.planted)body.pawRoute=pawRoute(a,state);
 if(reduce){
  body.updateMatrix();
  pose(a,time,state);
  a.stride?.(time,state);
  return a;
 }
 const b=builds[a.type]||builds.duelist,live=1-smooth(0,.7,fall),clock=time+phase;
 const coil=arc(t,.02,.19,.23,.40),drive=arc(t,.25,.41,.50,.80),through=arc(t,.50,.62,.68,.92),settle=arc(t,.74,.85,.88,1);
 const c=cueOf(a),p=body.position,r=body.rotation;
 p.z+=b.reach*(-.10*coil+.03*drive+.10*through);
 p.y+=b.leap*arc(t,.23,.33,.36,.46)-.012*settle+(b.hover||0)*sin(clock*1.7)*live;
 r.x+=b.tilt*(-.12*coil+.16*through-.05*settle);r.y+=.11*coil-.13*through;
 r.z+=.012*sin(clock*.9)*live;
 // Lean into the road, and sway from foot to foot.
 r.x+=.05*b.tilt*move;r.z+=.03*move*sin(clock*9);
 let squash=-.055*coil+.045*drive-.03*through;
 if(c?.harm&&hit){
  const angle=atan2(c.x-a.root.position.x,c.z-a.root.position.z)-a.root.rotation.y,ax=-sin(angle),az=-cos(angle);
  const shock=clamp(hit)*clamp(c.harm/11,.3,1)*b.mass*(c.guarded?.55:1);
  if(!c.moved){p.x+=.17*ax*shock;p.z+=.17*az*shock}
  r.x+=.24*az*b.tilt*shock;r.z+=-.26*ax*shock;r.y+=.12*sin(angle)*shock;squash-=.05*shock;
 }
 if(c?.wound&&!c.dead){
  const k=c.wound*live*(1-Math.max(coil,drive,through,move)),pant=sin(clock*2.9);
  p.y-=.012*k;r.x+=(.05+.012*pant)*b.tilt*k;r.z+=.035*k;squash+=(-.025+.012*pant)*k;
 }
 body.scale.set(1-squash*.45,1+squash,1-squash*.45);
 if(a.planted)body.updateMatrix();
 pose(a,time,{...state,move:a.stride?0:move,fall:topple(fall)});
 a.stride?.(time,state);
 return a;
}
