import {perform} from './performance.mjs';
import {rite} from '../shrine/callings.mjs';
import {aim,cell,point} from './edition.mjs';
import {impact,pulse,lift,place} from './effects-strokes.mjs';
export {impact,pulse,lift,place};
import {animate} from '../shrine/motion.mjs';
import {sin,cos,mix,smooth} from '../shrine/forge.mjs';
import {dazed} from './terrain-motion.mjs';
import {support,walkPose,stanceYaw,turned,landing} from './effects-steps.mjs';
export {moveSeconds} from './effects-steps.mjs';

// Match the local boss used by the shared wrist and spear solver.
export const shieldDepth=.136;
export const release=e=>e.actor==='ivo'?.345:.371;
export const ground=(id,sea)=>{
 const p=point(id);
 return [p[0],Math.max(p[1],sea),p[2]];
};
const role=id=>({ivo:'archer',sela:'mage'}[id]||id);
const weapons={ivo:'arrow',sela:'staff',scout:'spear',healer:'lamp'};
export const schoolArt=e=>e.actor==='mara'&&rite(e.order);
export function attack(e){
 if(!e)return null;
 // V2 orders share resolution kinds. Pick the performance by the
 // actual order and weapon, so Mara casts Ember and Ivo shoots it.
 if(e.kind==='move')return e.order==='jump'?'jump':'move';
 if(e.kind==='ember'&&e.actor==='mara')return 'cast';
 const motion=schoolArt(e)?.motion;
 if(motion)return motion==='lightning'?'storm':motion;
 if(['oath','dressing','hammer','hook','lantern','sunburst','lunge','tempest',
     'sanctuary','vesna','harvest','tonic','balm','salt','recovery','venom'].includes(e.order))return e.order;
 if(e.kind==='parry'&&e.actor==='torch')return 'lamp';
 if(e.kind==='parry'&&e.actor==='marshal')return 'spear';
 if(e.kind==='strike'||e.kind==='parry')return weapons[e.actor]||(e.kind==='strike'?'strike':'riposte');
 return e.kind;
}
export function firstContact(e){
 for(const id of e.tiles){
  const hit=e.hits.find(h=>h.at===id);
  if(hit)return hit;
 }
}
export function shotEvent(e){
 if(!e)return null;
 const action=e.order==='lunge'?'lunge':attack(e);
 const kind={pin:'arrow',volley:'arrow',storm:'lightning',slam:'bash',cleave:'strike',fire:'arrow',
  ember:'arrow',ring:'beacon',repair:'beacon',staff:'frost',riposte:'strike',cast:'ember',lamp:'lantern',
  hook:'spear',hammer:'strike',dressing:'rally',oath:'sanctuary',salt:'lantern',tonic:'lantern',balm:'lantern',
  venom:'poison'}[action]||action;
 // Model role and combat identifier are distinct. The shared motion rig uses
 // the role to choose its stance, quiver, two-handed draw and weapon limits.
 return {...e,actor:role(e.actor),kind,guard:'parry',
  hits:e.hits.filter(h=>h.damage>0).map(h=>role(h.id)),defeated:e.hits.filter(h=>h.dead).map(h=>role(h.id))};
}
export function response(unit,e,shot){
 if(!e)return null;
 const hit=e.hits.find(h=>h.id===unit.id);
 if(!e.actor||!hit||hit.dead||(!hit.dodged&&!hit.guarded))return shot;
 // A steam dodge is a lateral step through the old aiming line. A guard
 // braces during the incoming blow, then the separate parry order ripostes.
 return {...shot,actor:role(unit.id),kind:hit.dodged?'dodge':'parry',hits:[],defeated:[]};
}

// Sample the actual blade once per order, including its changes in reach as
// the wrist rolls. Only the result is cached. It never changes with the camera,
// frame rate or the direction in which a capture seeks through the animation.
const tracks=new WeakMap();
function animationTime(e,t){
 if(e.order!=='lunge')return t;
 if(e.kind==='move')return landing*t;
 return t<impact?landing+(impact-landing)*t/impact:t;
}
function trace(unit,e,shot,bells,distance,height,blocked){
 const cached=tracks.get(unit);
 if(cached?.event===e)return cached;
 const blade=unit.blade||unit.sword;
 // The Thornback has a moving horn, not a held weapon.
 if(!blade)return;
 const length=unit.blade?-1.273:e.actor==='mire'?1.305:blade.userData.tipY||.844;
 const points=[];
 for(let i=0;i<=14;i++){
  const t=.21+i*.035;
  if(unit.tick)unit.tick(2.15,false,{action:'attack',kind:e.kind,progress:t,bells,distance,height,blocked});
  else animate(unit,2.15,shot,animationTime(e,t),{perform,distance,height});
  points.push({edge:place(blade,[0,length,0]),heel:place(blade,[0,length*.473,0])});
 }
 const result={event:e,points};
 tracks.set(unit,result);
 return result;
}

// How much of the idle life a figure shows. Those taking part in an order
// hand over to its choreography and pick the idle up again as it ends.
export function vitality(s,a,e,t){
 const hit=e?.hits.find(h=>h.id===a.id);
 const calm=e&&(e.actor===a.id||hit)?1-smooth(0,.12,t)+smooth(.86,1,t):1;
 const hero=a.side==='hero';
 const won=!hero?0:e?.kind==='win'?smooth(0,.35,t):+(s.result==='win');
 // The solo stage has no health to show.
 const wounded=hp=>hp>0?1-smooth(.2,.5,hp/(a.max||hp)):0;
 let hurt=wounded(a.hp);
 if(hit)hurt=mix(hurt,wounded(hit.hp),smooth(.75,1,t));
 // A raised guard holds still. It goes up with the order and drops on the tide.
 let guard=a.guard?1:0;
 if(e?.kind==='guard'&&e.actor===a.id)guard=mix(guard,1,smooth(.04,.68,t));
 if(e?.kind==='tide')guard*=1-smooth(.59,1,t);
 if(e?.lower?.includes(a.id))guard*=1-smooth(.72,1,t);
 let ready=+(s.active===a.id&&!s.result);
 if(e?.nextReady!==undefined)ready=mix(ready,+(e.nextReady===a.id),smooth(.64,1,t));
 return {
  calm:calm*(1-.6*guard)*(1-won),
  ready:hero?ready*calm*(1-guard)*(1-hurt):0,
  hurt:hurt*calm*(1-won),
  cheer:won
 };
}

export function pose(units,s,e,t,moment,reduce,u){
 let sample;
 const sea=u.sea.value,shot=shotEvent(e);
 // The Warden commits to a lane. If someone closes the distance, his
 // first victim is closer than the last square marked by the warning.
 const thrust=e?.actor==='mire'&&e.kind==='cleave';
 const contact=thrust&&firstContact(e);
 const mark=contact?.at||e?.to,target=support(s,mark,sea);
 const parry=contact?.guarded&&!contact.dead&&contact.id==='mara';
 const bells=e?.kind==='ring'&&t>=impact?[...s.bells,e.to]:s.bells;
 for(const a of s.units){
  const unit=units[a.id],active=e?.actor===a.id;
  const move=active&&e.kind==='move';
  const hit=e?.hits.find(h=>h.id===a.id);
  const blocked=active&&parry?'parry':null;
  let p=support(s,a.at,sea),yaw=stanceYaw(a.at,a.face),distance=1,dy=0,travel,footing;
  if(move){
   ({p,yaw,travel,footing}=walkPose(s,e,t,sea,a.face,reduce,unit));
   if(e.order==='lunge'&&e.aim)dy=support(s,e.aim,sea)[1]-target[1];
   u.wake.value.set(p[0],p[2]);
  }else if(active&&target&&cell(e.from)&&mark!==e.from){
   const orient=aim(e.from,mark);
   if(e.order==='lunge')yaw=orient;
   yaw+=Math.atan2(sin(orient-yaw),cos(orient-yaw))*(reduce?1:smooth(0,.15,t));
   dy=target[1]-p[1];distance=Math.hypot(target[0]-p[0],target[2]-p[2]);
  }else if(!reduce&&hit&&(hit.dodged||hit.guarded)&&!hit.dead&&!unit.tick&&e.actor){
   const orient=aim(a.at,e.from);
   yaw+=Math.atan2(sin(orient-yaw),cos(orient-yaw))*pulse(t,0,.24,.68,1);
   dy=support(s,e.from,sea)[1]-p[1];
  }
  yaw=turned(yaw,e,a.id,move?e.to:a.at,t,reduce);
  unit.root.position.set(...p);unit.root.rotation.y=yaw;
  // A film keeps its authored head and body, with none of the board's idle.
  const life=s.film?undefined:vitality(s,a,e,t);
  // The held shaft and the one in flight must coincide. Sample the wrist
  // immediately before release, even when playback jumps straight to impact.
  if(active&&!reduce&&shot.kind==='arrow'&&t>=release(e)&&t<.62){
   const before=release(e)-.000001;
   if(unit.tick)unit.tick(moment,false,{action:'attack',kind:e.kind,progress:before,distance,height:dy});
   else animate(unit,moment,shot,before,{perform,distance,height:dy});
   const shaft=unit.shaft||unit.nocked;
   sample={tail:place(shaft,[0,0,0]),tip:place(shaft,[0,0,unit.shaft?.788:.636])};
  }else if(active&&!reduce&&t>.225&&t<.71&&['strike','riposte','cleave','slam','hammer','hook','spear','lunge'].includes(attack(e))){
   sample=trace(unit,e,shot,bells,distance,dy,blocked);
  }
  if(unit.tick){
   const struck=hit?.damage>0&&t>=impact;
   const block=hit?.guarded&&!hit.dead;
   // A daze lasts through whatever else happens to the figure. The last clip
   // of an order eases it in or out where the new round changes it.
   // Some staggers pass at once, and are roused in the clip that lands them.
   const down=dazed(s,a),jolted=!down&&active&&e.kind==='interrupt',rousing=!!e?.rouse?.includes(a.id);
   const fresh=jolted&&!rousing;
   let daze=down?1:jolted?smooth(0,.397,t):hit?.frozen?smooth(impact,1,t):0;
   if(rousing)daze*=1-smooth(.6,1,t);
   if(e?.slump?.includes(a.id))daze=mix(daze,1,smooth(.6,1,t));
   const action=a.hp<=0||struck&&hit.dead?'death':block?'guard':struck?'hurt':move?'move':
    jolted||down?'stun':active?'attack':'idle';
   const progress=a.hp<=0?1:struck&&!block?(t-impact)/(1-impact):t;
   // Open a path through the Warden's shield *before* the blade arrives.
   // Continue the same solver at contact so a riposte cannot pop the wrist.
   const cut=a.id==='mire'&&hit?.damage>0&&!block&&['strike','spear','lunge'].includes(shot?.kind);
   const kind=cut?'strike':!fresh&&e?.kind==='interrupt'?'daze':e?.kind;
   const incoming=cut&&!struck?{kind,progress:t,dead:hit.dead}:null;
   unit.tick(moment,reduce,{action,bells,kind,progress,dead:a.hp<=0,distance,height:dy,
    hitAngle:hit&&e.actor&&cell(e.from)&&a.at!==e.from?aim(a.at,e.from)-yaw:0,damage:hit?.damage??0,
    incoming,blocked,travel,footing,life,steps:move?e.path.length-1:0,daze:fresh?undefined:daze});
  }else{
   const guard=a.guard&&!(active&&e.kind==='parry')?'parry':null;
   animate(unit,moment,response(a,e,shot),active?animationTime(e,t):t,
    {perform,received:hit,lowering:!!e?.lower?.includes(a.id),bearingGuard:!!a.guard,riposte:active&&e.kind==='parry',life,film:s.film,reduce,dead:a.hp<=0,guard,distance,height:dy,travel,footing,pos:p,yaw});
  }
 }
 return sample;
}
