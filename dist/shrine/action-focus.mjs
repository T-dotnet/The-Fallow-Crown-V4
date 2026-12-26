// Fixed cuts for touch battles. Decide on a lens at the start of a resolved
// action and keep it still through the first step, contact and recovery.
// A tap, hover, threat preview or choice of order has no event to film.
import {clamp,smooth,add,sub,shift,mul,dot,sin,cos} from './forge.mjs';

const moving=e=>['move','jump','enemy-move'].includes(e.kind);
const part=id=>['heart','hammer','censer','halo'].includes(id);
const ending=e=>['win','loss','ruin'].includes(e.kind);
const quiet=e=>['weather','tide','interrupt','recovery'].includes(e.kind)&&!e.damage?.length&&!e.hits?.length;
const delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
function basis({yaw,pitch}){
 return {right:[cos(yaw),0,-sin(yaw)],up:[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)]};
}

// Friendly squares can be crossed in one order. Let the runner take the
// inside of a turn and the waiting ally give way on the same flagstone.
// Only the sampled pose and its private boot targets move.
export function passingRoom(e,poses,units,cell){
 if(e?.kind!=='move'||!e.path||e.path.length<3)return;
 const runner=poses[e.actor],points=runner?.footing?.points;
 if(!points)return;
 const passing=[];
 for(const {at,id,hp,swallowed} of units){
  if(!hp||swallowed||id===e.actor)continue;
  const i=e.path.indexOf(at);
  if(i<=0||i===points.length-1)continue;
  const a=cell(e.path[i-1]),b=cell(at),c=cell(e.path[i+1]);
  let x=2*b.x-a.x-c.x,z=2*b.z-a.z-c.z;
  const turn=x||z;
  if(!turn){
   x=Math.abs(a.z-b.z);z=-Math.abs(a.x-b.x);
   const room=s=>b.edges.some(k=>{
    const t=cell(k);
    return t.x===b.x+s*x&&t.z===b.z+s*z&&t.kind!=='~'&&t.y===b.y&&!units.some(u=>u.hp&&u.at===k);
   });
   if(!room(1)&&room(-1)){x=-x;z=-z}
  }else{x*=.707;z*=.707}
  // Judge both the resting stance and the clearance between the two
  // bodies as they pass. Neither is represented by a static path point.
  const p=poses[id];
  passing.push([p.pos,1.65,.49],[shift(p.pos,.55*x,0,.55*z),1.65,.43]);
  const d=Math.abs(runner.travel-i),step=turn?.095:.185;
  points[i]=shift(points[i],-x*step,0,-z*step);
  if(d>=1)continue;
  const drift=step*smooth(1,0,d);
  runner.pos=shift(runner.pos,-x*drift,0,-z*drift);
  const s=sin(p.yaw),c0=cos(p.yaw);
  p.aside=[x*c0-z*s,x*s+z*c0,smooth(.96,.32,d)];
 }
 return passing;
}

// Use the real rig attachment for a boss organ. Its seat can be several
// storeys below the point where the weapon connects. Reversed blows use
// the original defender's square as their impact, not the riposte's tip.
export function actionSubjects(e,{point,anchor,units=[],includeLandings=false}){
 const path=moving(e),cast=[],used=new Set();
 const byId=id=>units.find(u=>u.id===id);
 const hit=e.hits?.map(h=>typeof h==='string'?h:h.id)||[];
 const hitAt=id=>e.damage?.find(h=>h.id===id)?.at||e.hits?.find(h=>h.id===id)?.at||byId(id)?.at;
 function include(at,id,priority=false){
  if(!at&&!part(id))return;
  const key=part(id)?id:at;
  if(used.has(key))return;
  const joint=part(id)&&anchor?.(id);
  const feet=joint?shift(joint,0,-.72):point(at);
  if(!feet)return;
  used.add(key);
  const beast=id==='thorn'||id==='beast',tall=id==='boss'||id==='knight';
  cast.push({at,id,feet,height:joint?1.44:tall?2.27:beast?1.4:1.76,
   radius:joint?.84:beast?.82:tall?.72:.525,priority});
 }
 if(path){
  include(e.from,e.actor);
  for(const at of e.path||[])include(at,e.actor);
  include(e.to,e.actor);
 }else{
  const target=e.origin?e.from:e.to;
  const primary=e.origin?'mara':hit.find(id=>hitAt(id)===target)||units.find(u=>u.hp&&!u.swallowed&&u.at===target)?.id;
  const source=e.origin||e.from,actor=e.part||e.attacker||e.actor;
  const passive=e.kind==='weather'||e.kind==='tide';
  if(!passive)include(source,actor);
  if(!passive||!hit.length)include(target,primary,true);
  if(e.mark&&(e.attack||e.kind)==='slam'&&actor==='hammer'){
   // The Thresher swings across the marked row, travelling past the
   // countering defender by the time the return blow reaches the sickle.
   const row=e.tiles?.map(point).filter(Boolean)||[],aim=point(e.mark);
   if(aim&&row.length>2){
    const right=row.reduce((a,p)=>p[0]>a[0]?p:a,aim);
    cast.push({feet:shift(right,.49,.26,-.94),height:1.55,radius:.76});
   }
  }
  if(e.landing)include(e.landing,e.actor);
  for(const id of hit)include(hitAt(id),id,true);
  // A thaw or harpoon can move a victim off the square that took
  // damage. Keep the receiving bank in the same V3 cut.
  if(includeLandings)for(const h of e.hits||[])if(h.to&&h.to!==h.at)include(h.to,h.id,true);
  for(const h of e.damage||[])if(h.at)include(h.at,h.id,true);
  if(!cast.length)include(byId(actor)?.at,actor);
 }
 return cast;
}

// Reserve space for the battle caption and the stop/skip controls. The
// full-size command deck is hidden until the tactical view returns.
function windowFor({width:w,height:h,insets={},auto}){
 const tall=h>=w,side=tall?Math.min(25,w*.066):Math.min(68,w*.085);
 const left=Math.max(side,Math.min(insets.left||0,w*.12));
 const right=Math.max(side,Math.min(insets.right||0,w*.12));
 const top=tall?Math.min(.19*h,128):Math.min(.17*h,60);
 const bottom=tall?Math.min(.23*h,auto?160:140):Math.min(.3*h,auto?111:95);
 return {w,h,W:w-left-right,H:h-top-bottom,cx:(left-right)/2,cy:(bottom-top)/2,tall};
}

function limits(cast,right,up){
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
 for(const {feet,height,radius} of cast){
  const x=dot(feet,right),y=dot(feet,up);
  l=Math.min(l,x-radius);r=Math.max(r,x+radius);
  b=Math.min(b,y-.16);t=Math.max(t,y+height*up[1]+.23);
 }
 return {l,r,b,t};
}

function usable(view,cast,rect){
 const {right,up}=basis(view),a=limits(cast,right,up),scale=rect.w/view.span;
 const x=dot(view.look,right)+rect.cx/scale,y=dot(view.look,up)+rect.cy/scale;
 // Keep the shot for a parry or a second adjacent hit. The group must
 // still fit and remain near the centre, not just inside the display.
 return (x-a.l)*scale<rect.W*.52&&(a.r-x)*scale<rect.W*.52&&
  (y-a.b)*scale<rect.H*.52&&(a.t-y)*scale<rect.H*.52&&
  Math.abs((a.l+a.r)*.5-x)*scale<rect.W*.19&&Math.abs((a.b+a.t)*.5-y)*scale<rect.H*.21;
}

function obstructions(cast,{surfaces=[],units=[],point,passing,event,party}){
 // The Thornback's snout extends into the next fighter's silhouette.
 const beast=party&&event.hits?.includes('thorn')&&cast.find(a=>a.id==='thorn')?.feet;
 const blockers=passing?.slice()||[];
 for(const a of units){
  if(a.safe||a.yielded||a.swallowed||!a.hp||cast.some(u=>u.id===a.id||u.at===a.at))continue;
  const pos=point(a.at);
  if(pos)blockers.push([pos,a.id==='boss'?2.25:1.65,
   beast&&Math.hypot(beast[0]-pos[0],beast[2]-pos[2])<1.01?.72:.51]);
 }
 for(const {x,y,z} of surfaces){
  if(cast.some(u=>y>u.feet[1]+.21))blockers.push([[x,y,z],0,.66]);
 }
 return blockers;
}

function occlusion(cast,blockers,right,up){
 let score=0;
 for(const a of cast){
  const p=a.feet;
  let worst=0;
  for(const [q,height,radius] of blockers){
   const dx=q[0]-p[0],dz=q[2]-p[2];
   if(dz*right[0]-dx*right[2]<.43)continue;
   const gap=Math.abs(dx*right[0]+dz*right[2]);
   if(gap>radius+.21)continue;
   const y=dx*up[0]+dz*up[2]+(q[1]-p[1])*up[1];
   if(y>a.height*up[1]&&height)continue;
   worst=Math.max(worst,clamp((radius+.21-gap)*2)*clamp((y+height*up[1]-.08)/.83));
  }
  score+=worst*(a.priority?1.45:1);
 }
 return score;
}

// Pick the most legible three-quarter side of the action. Prefer a clear
// line of sight over a straight-on angle through a friend or a high stair.
export function cutView(base,cast,opts,previous){
 const rect=windowFor(opts),{w,W,H,tall,cx,cy}=rect;
 const a=cast[0].feet,b=cast.at(-1).feet,axis=sub(b,a);
 const distance=Math.hypot(axis[0],axis[2]);
 const blockers=obstructions(cast,opts);
 const path=moving(opts.event);
 const magic=['ember','fire','lightning','storm','writ','vesna','oath','harvest','deluge','charge','decree','prism'].includes(opts.event.order||opts.event.kind);
 const height=magic?3.48:path?3.23:2.87;
 const floor=Math.max(tall?(magic?2.58:2.39):3.58,height*w/H);
 // Across a portrait screen a side-on view wastes most of the frame.
 // Look obliquely along a longer path so the stride reads in depth.
 const long=tall&&distance>=2.3;
 const axisAim=long?(path?.34:.46):.78;
 const bearing=base.yaw;
 let best=null,cost=Infinity;
 const turns=[0,-.37,.37,-.73,.73,-1.1,1.1,-1.44,1.44];
 if(long){
  const bearingTo=Math.atan2(axis[0],axis[2]);
  for(const turn of [bearingTo-.34,bearingTo+.34,bearingTo-Math.PI-.34,bearingTo-Math.PI+.34]){
   const d=delta(turn,bearing);
   if(Math.abs(d)<1.52)turns.push(d);
  }
 }
 for(const turn of turns){
  const yaw=bearing+turn;
  for(const pitch of opts.sight?[path?.42:.328,.52,.68,.85,1]:[path?.42:.328,.52,.68,.85]){
   const {right,up}=basis({yaw,pitch}),{l,r,b:bottom,t:top}=limits(cast,right,up);
   const span=Math.max(floor,(r-l+(tall?.16:.32))*w/W,(top-bottom+(magic?.64:.32))*w/H);
   const separation=distance>.1?Math.abs(dot(axis,right))/distance:.76;
   const side=delta(yaw,previous?.yaw??bearing);
   const shotCost=occlusion(cast,blockers,right,up)*2.8+(opts.sight?opts.sight(cast,yaw,pitch)*6:0)+
    1.32*Math.abs(axisAim-separation)+3*clamp((long?.27:.52)-separation)+
    .27*Math.abs(turn)+(previous?.345:.13)*Math.abs(side)+
    1.54*(pitch-.3)+(long?1.7:1.09)*Math.log(span/floor);
   if(shotCost>=cost)continue;
   const h=(l+r)/2-cx*span/w,v=(bottom+top)/2-cy*span/w+(magic?.14:0);
   const centre=mul(add(a,b),.5);
   const look=add(centre,add(mul(right,h-dot(centre,right)),mul(up,v-dot(centre,up))));
   best={look,span,yaw,pitch};cost=shotCost;
  }
 }
 if(previous&&previous.span<best.span*1.32&&usable(previous,cast,rect)&&
  occlusion(cast,blockers,basis(previous).right,basis(previous).up)<.53&&
  (!opts.sight||opts.sight(cast,previous.yaw,previous.pitch)<.2))return previous;
 return best;
}

export function makeActionFocus(){
 let held=null,lastEvent=null,until=-Infinity;
 function clear(){held=null;lastEvent=null}
 function reset(){clear();until=-Infinity}
 function interrupt(now){clear();until=now+1.75}
 function follow(base,opts){
  const {event:e,time,auto,finished}=opts;
  if(finished||time<until||!e&&!auto){clear();return base}
  if(!e||e===lastEvent)return held||base;
  lastEvent=e;
  if(ending(e)){held=null;return base}
  if(quiet(e))return held||base;
  const authored=opts.actionShot?.(e);
  if(authored)return held=authored;
  const cast=actionSubjects(e,opts);
  if(cast.length)held=cutView(base,cast,opts,held);
  return held||base;
 }
 return {follow,interrupt,reset,get live(){return !!held}};
}
