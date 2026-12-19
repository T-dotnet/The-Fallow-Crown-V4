import {field,point,cell,aim,bell,road,mapId,stairs} from './board.mjs';
import {PI,sin,cos,clamp,smooth,mix,lerp,shift,add,mul,sub,dot} from './forge.mjs';
import {sky} from './weather.mjs';
import {cadence,passage} from './cadence.mjs';
import {rite} from './callings.mjs';

export const walk=k=>['move','jump','enemy-move'].includes(k);
export const casting=k=>!!rite(k)||['lightning','ember','frost','lantern','beacon','rally','sunburst','tempest','sanctuary','vesna','harvest'].includes(k);
// A phone cut holds a stable event reference for its entire shot. Alias
// only here, leaving the order, XP, announcement and replay untouched.
const takes=new WeakMap();
export function stageEvent(e){
 const art=rite(e?.kind);
 if(!art)return e;
 if(!takes.has(e))takes.set(e,{...e,kind:art.motion,rite:e.kind});
 return takes.get(e);
}
const plans=new WeakMap();
function walkClock(e,t=0){
 if(e.actor!=='thorn'){
  if(!plans.has(e))plans.set(e,cadence(e.path.map(point),e.kind==='enemy-move',e.path.map(id=>landings.get(id))));
  return plans.get(e);
 }
 // The Thornback uses diagonal pairs of hooves on a separate gait.
 const foe=e.kind==='enemy-move',n=e.path.length-1;
 const ramp=foe?.08:.12;
 const times=[0];
 for(let i=0;i<n;i++){
  const rise=Math.abs(cell(e.path[i+1])?.y-cell(e.path[i])?.y);
  const step=(foe?.42:.49)+(rise>.29?foe?.1:.13:0);
  times.push(times[i]+step);
 }
 const seconds=times[n]+ramp;
 if(t<=0||t>=1)return {seconds,times,ramp,travel:t<=0?0:n};
 const now=t*seconds;
 const elapsed=now<ramp?.5*now*now/ramp:
  now>seconds-ramp?times[n]-.5*(seconds-now)**2/ramp:now-.5*ramp;
 let i=0;
 while(i+1<n&&elapsed>=times[i+1])i++;
 return {seconds,travel:i+(elapsed-times[i])/(times[i+1]-times[i])};
}

// The sound follows the heel or the diagonal hoof pair. 'index' addresses
// path.slice(1), the destination surfaces, even at double speed.
// Compress the playback clock, keeping IK, camera and footstep cues
// sampled from the same normalized phase. Hooves already have a fast trot.
const walkSpeed=e=>e.actor==='thorn'?1:2.1;
export function footfalls(event,duration){
 const kind=event?.kind||event?.key,path=event?.path;
 if(!['move','enemy-move'].includes(kind)||!Array.isArray(path)||path.length<2||path.some(id=>!cell(id)))return [];
 const {seconds,times,ramp,marks}=walkClock(event.kind?event:{...event,kind});
 const n=path.length-1,hits=[];
 const rate=duration>0?duration/seconds:1/walkSpeed(event);
 if(marks)return marks.map(({time,index,pitch},i)=>({
  time:time*rate,index,stair:!!pitch,landing:i===marks.length-1
 }));
 function strike(index,on,stair){
  const u=mix(times[index],times[index+1],on-index);
  const time=u<ramp*.5?Math.sqrt(2*ramp*u):
   times[n]-u<ramp*.5?seconds-Math.sqrt(2*ramp*(times[n]-u)):u+.5*ramp;
  hits.push({time:time*rate,index,stair,landing:false});
 }
 // poseThorn offsets the diagonal pairs by .16 and .66 cycles.
 for(let i=0;i<3*n;i++)strike(Math.floor(i/3),(.34+i*.5)/1.5,false);
 hits.at(-1).landing=true;
 return hits;
}
export const timeFor=e=>e.kind==='harvest'?5.4:e.kind==='vesna'?5.8:e.kind==='sanctuary'&&e.actor==='guard'?5.1:walk(e.kind)&&e.kind!=='jump'?walkClock(e).seconds/walkSpeed(e):({
 slam:1.86,incense:2.12,toll:2.24,judgment:2.36,ruin:3.4,
 strike:1.45,bash:1.51,lightning:2.08,frost:1.86,ember:1.73,charge:1.52,spear:1.59,arrow:1.58,
 parry:1.62,counter:1.88,dodge:1.35,defeat:1.85,beacon:2.28,jump:1.26,
 lunge:1.59,sunburst:1.971,tempest:2.55,rally:1.44,sanctuary:2.18,renew:.72,lantern:1.48,guard:.74,burn:.73,poison:.7,weather:1.36
}[rite(e.kind)?.motion||e.kind]||1)+(e.defeated.length?.42:0);
export const angle=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
export function headings(){
 const mara=bell?PI-.19:road?aim(road.home,road.spawns.mire):1.17;
 if(road)return {mara,archer:mara+.26,guard:mara-.11,healer:mara+.19,mage:mara+.04,smith:mara-.1,scout:mara+.24,
  ...Object.fromEntries(Object.entries(road.spawns).map(([id,tile])=>[id,aim(tile,road.home)]))};
 return {mara,archer:mara+.26,guard:mara-.11,healer:mara+.19,mage:mara+.04,smith:mara-.1,scout:mara+.24,
  ...(bell?{hammer:0,censer:0,halo:0,heart:0}:{mire:-1.27,extra:-.72,thorn:-.62})};
}
export const people=s=>[{id:'mara',at:s.at,hp:s.hp,max:s.max,name:'Mara Venn'},...(s.allies||[]),...s.foes];
export const tide=s=>sky(s).storm?(s.boss?.451:.335):0;
export function floorAt(s,id){
 const t=cell(id),y=t.y;
 if(s.ice[id])return Math.max(y+(t.kind==='='?.071:0),tide(s)+.038);
 return y+(t.kind==='='?.048:0);
}
export function place(s,id){
 const p=point(id);p[1]=floorAt(s,id);return p;
}
// Glassfen's steps project into the lower square. The unit and its
// touch target stand on the clear side of that landing. Board picks,
// paths, area effects and all rules still use the centre of the tile.
const landings=new Map(mapId==='glassfen'?stairs.map(([a,b])=>{
 const [lo,hi]=cell(a).y<cell(b).y?[a,b]:[b,a];
 const {x,z}=cell(lo),top=cell(hi);
 const pad=top.y-cell(lo).y>.55?.229:.183;
 return [lo,[(x-top.x)*pad,(z-top.z)*pad]];
}):[]);
export function unitPlace(s,id,actor){
 const p=place(s,id),shift=actor!=='thorn'&&landings.get(id);
 if(shift){p[0]+=shift[0];p[2]+=shift[1]}
 return p;
}
// Derive every pose from a resolver event so a movie, a replay and a live
// command use the same positions, footfall distances, reactions and damage.
export function direction(e,prev){
 const next={...prev};
 if(e.kind==='lunge')next[e.actor]=aim(e.landing,e.to);
 else if(e.path&&walk(e.kind))next[e.actor]=aim(e.path.at(-2),e.to);
 else if(e.origin){
  next[e.attacker]=aim(e.origin,e.from);
  next.mara=aim(e.kind==='dodge'?e.to:e.from,e.origin);
 }else if(e.from!==e.to){
  next[e.actor]=aim(e.from,e.to);
  if(!casting(e.kind))for(const id of e.hits){
   // A marked cross or wave can strike several people on different tiles.
   const at=e.damage?.find(hit=>hit.id===id)?.at||e.to;
   if(at!==e.from)next[id]=aim(at,e.from);
  }
 }
 return next;
}
export function samplePose(s,e,t,heads=headings()){
 const peopleHere=people(s),map={};
 const dest=e?direction(e,heads):heads;
 for(const u of peopleHere){
  const pos=unitPlace(s,u.at,u.id);
  // Old saves only have Mara's heading and the original enemy headings.
  const facing=heads[u.id]??heads.mara??0;
  const a=map[u.id]={pos,yaw:angle(facing,dest[u.id]??facing,smooth(0,.177,t)),dead:!u.hp,guard:u.id==='mara'?s.guard:null};
  if(!e)continue;
  const active=u.id===e.actor;
  const attacked=e.attacker===u.id||e.hits.includes(u.id);
  if(e.kind==='guard'&&active)a.guard=e.guard;
  if(active||attacked){
   const b=active?e.origin||e.to:e.from;
   const v=unitPlace(s,b,active?e.hits[0]:e.actor);
   a.height=v[1]-pos[1];a.distance=Math.hypot(pos[0]-v[0],pos[2]-v[2]);
   if(!a.distance)a.distance=1;
  }
  if(e.kind==='lunge'&&(active||attacked)){
   const tile=unitPlace(s,e.landing,e.actor),victim=unitPlace(s,e.to,e.hits[0]);
   a.height=(victim[1]-tile[1])*(active?1:-1);a.distance=1;
   if(active){
    const flight=smooth(.049,.341,t);
    a.pos=lerp(pos,tile,flight);a.pos[1]+=.218*sin(flight*PI);
    a.yaw=angle(aim(e.from,e.landing),aim(e.landing,e.to),smooth(.169,.364,t));
   }
  }else if(active&&e.path?.length>1&&u.id!=='thorn'&&(e.kind==='move'||e.kind==='enemy-move')){
   Object.assign(a,passage(walkClock(e),t,e.path.map(id=>unitPlace(s,id,u.id)),facing));
  }else if(active&&e.path?.length>1){
   const p=e.path,n=p.length-1,leap=e.kind==='jump',evade=e.kind==='dodge';
   const k=leap?clamp((t-.119)/.64):evade?smooth(.191,.633,t):t;
   const distance=leap||evade?k*n:walkClock(e,t).travel,i=Math.min(n-1,Math.floor(distance)),u=distance-i;
   const here=unitPlace(s,p[i],u.id),there=unitPlace(s,p[i+1],u.id);
   a.pos=lerp(here,there,u);a.travel=distance;a.moving=!evade;
   if(leap||evade)a.pos[1]+=4*k*(1-k)*(evade?.14:.74+Math.abs(a.height)*.26);
   else {
    a.footing={points:p.map(id=>place(s,id)),facing};
    const dy=there[1]-here[1];
    // Stair treads project into the lower cell. Feet crest the upper lip
    // halfway across the edge, with the same profile when descending.
    if(Math.abs(dy)>.29)a.pos[1]=mix(here[1],there[1],dy>0?smooth(0,.58,u):smooth(.42,1,u));
   }
   if(!evade){
    const from=i?aim(p[i-1],p[i]):facing,to=aim(p[i],p[i+1]);
    const pivot=!i&&!leap?.18+.23*smooth(.513,2.38,Math.abs(angle(from,to,1)-from)):.18;
    a.yaw=angle(from,to,smooth(0,pivot,u));
    if(i+1<n)a.yaw=angle(a.yaw,aim(p[i+1],p[i+2]),.47*smooth(.79,1,u));
    if(i&&u<.18)a.yaw=angle(from,to,.47+.53*smooth(0,.18,u));
    if(a.footing){
     // Eyes and shoulders pick up a turn one pace before the hips.
     const next=i+1<n?aim(p[i+1],p[i+2]):to;
     const look=angle(to,next,smooth(.507,.969,u));
     a.footing.bank=clamp(angle(a.yaw,look,1)-a.yaw,-1,1)*smooth(0,.162,distance);
    }
   }else a.yaw=angle(aim(e.from,e.origin),dest[e.actor],k);
  }
  if(e.push?.id===u.id){
   const p=smooth(.451,.815,t);
   a.pos=lerp(pos,unitPlace(e.frame,e.push.to,u.id),p);a.pos[1]+=.156*sin(PI*p);
  }
 }
 return map;
}

export const frame=(look,span,yaw,pitch)=>({look,span,yaw,pitch});
export const axes=(yaw,pitch)=>({
 right:[cos(yaw),0,-sin(yaw)],up:[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)],
 toward:[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
});
export function blendView(a,b,t){
 return frame(lerp(a.look,b.look,t),Math.exp(mix(Math.log(a.span),Math.log(b.span),t)),angle(a.yaw,b.yaw,t),mix(a.pitch,b.pitch,t));
}
// Integrate a smooth velocity ramp at each end of the camera move. Both
// velocity and acceleration vanish as the player regains control. Keep
// the middle of the ramp at a steady speed instead of rushing through it.
export function glide(t){
 const r=.29,u=clamp(t),x=Math.min(u,1-u),k=x/r;
 const distance=(x<r?r*k*k*k*(1-.5*k):x-.5*r)/(1-r);
 return u<.5?distance:1-distance;
}
// The next portrait or a differently sized command tray can change the
// tactical view, even with the same player zoom. Interpolate the actual
// visible frames instead of silently changing a pinch or pan setting.
export function tacticalHandoff(from,to){
 const {right,up}=axes(from.yaw,from.pitch),delta=sub(to.look,from.look);
 const travel=Math.hypot(dot(delta,right),dot(delta,up))/Math.min(from.span,to.span);
 const distance=travel+Math.abs(Math.log(to.span/from.span));
 if(distance<1e-6)return null;
 const duration=clamp(200+435*Math.sqrt(distance),235,740);
 return {duration,at:t=>t<=0?from:t>=1?to:blendView(from,to,glide(t))};
}
export function shotPulse(e,t,hold){
 if(hold)return 1;
 const seconds=timeFor(e);
 // Let the lens travel through the wind-up. A fixed half-second push
 // reached full magnification while the projectile was still leaving
 // the bow, then had to pull back and zoom in a second time on impact.
 // Reserve a steady interval for the hit (.46) and any riposte (.61).
 if(!walk(e.kind)&&seconds>=1.35){
  const enter=clamp(.99/seconds,.36,.445);
  const exit=clamp(1.04/seconds,.35,e.kind==='counter'?.385:.428);
  return glide(t/enter)*glide((1-t)/exit);
 }
 // A single step or damage tick can be over in a few frames. Leave the
 // map steady there. Longer shots still reach full framing before impact.
 const strength=smooth(.56,1.44,seconds);
 const enter=clamp(.52/seconds,.22,.34);
 const exit=clamp(.57/seconds,.21,.34);
 return strength*glide(t/enter)*glide((1-t)/exit);
}
// Pick a side once from the event's fixed bearing. Taking the shortest
// path to a moving shot every frame flips the orbit at the antipode. Limit
// the turn during brief reactions so a poison tick cannot spin the field.
export function blendShot(wide,shot,t,e,bearing=0){
 if(t<=0)return wide;
 const orbit=angle(wide.yaw,bearing,1)-wide.yaw;
 const sweep=angle(bearing,shot.yaw,1)-bearing;
 if(!walk(e.kind)&&timeFor(e)>=1.35){
  // Keep a deliberate tabletop rotation. A reversed board used to turn
  // almost half a revolution and immediately turn all the way back.
  const yaw=wide.yaw+t*1.36*Math.tanh((orbit+sweep)/1.36);
  const pitch=mix(wide.pitch,shot.pitch,t);
  // A tall phone fits much more world into its tactical lens. Ease off
  // the largest pushes without changing a closer player's framing.
  const scale=Math.log(wide.span/shot.span),limit=Math.log(6);
  const zoom=scale<=limit?scale:limit+.16*Math.tanh((scale-limit)/.16);
  const span=wide.span*Math.exp(-zoom*t);
  if(t>=1)return frame(shot.look,span,yaw,pitch);
  // Keep the subject on a direct screen-space path even while rotating
  // and tilting. Interpolating the world focus alone draws a hook when
  // a fighter stands far from the centre of a rotated board.
  const a=axes(wide.yaw,wide.pitch),b=axes(yaw,pitch);
  const delta=sub(shot.look,wide.look);
  const offset=add(add(mul(b.right,dot(delta,a.right)),mul(b.up,dot(delta,a.up))),
   mul(b.toward,dot(delta,a.toward)));
  return frame(sub(shot.look,mul(offset,(1-t)*span/wide.span)),span,yaw,pitch);
 }
 const limit=Math.min(PI,timeFor(e)*(walk(e.kind)?.34:.91));
 const yaw=wide.yaw+(clamp(orbit,-limit,limit)+sweep)*t;
 const span=Math.exp(mix(Math.log(wide.span),Math.log(shot.span),t));
 // Interpolate the subject's distance from centre in screen space.
 // Linear world-space panning lets a distant subject slip *out* of
 // frame as the lens closes, then races to catch up during the last frames.
 const pan=1-(1-t)*Math.min(1,span/wide.span);
 return frame(lerp(wide.look,shot.look,pan),span,yaw,mix(wide.pitch,shot.pitch,t));
}
export function resetView(width,height){
 const portrait=height>width*1.14;
 if(road){
  const yaw={ford:-.459,ferry:.389,archive:-.321,kiln:-.405,gate:-.423,
   scales:-.31,furrow:.294,orchard:-.398,weir:-.384,mill:.356,letter:-.255,rope:-.327,honey:.397,saltroad:-.361,gorge:-.266}[road.id];
  return {yaw,tilt:portrait?.635:height<540?.449:.555,zoom:1,pan:[0,0,0]};
 }
 if(bell)return {yaw:portrait?-.39:-.198,tilt:portrait?.61:height<540?.462:.505,zoom:1,pan:[0,0,0]};
 return {yaw:portrait?-.965:-.312,tilt:portrait?.668:height<540?.38:.477,zoom:1,pan:[0,0,0]};
}
// Project the board, the height of a standing fighter, and the skyline into
// the same safe rectangle as the touch picker. The actual controls can leave
// less than a third of a small phone's height free during boss encounters.
export function boardFrame(cam,w,h,insets,tiles,landmarks,pitch,at,eye,minSpan,padX,show=1){
 const {yaw,zoom,pan}=cam,{right,up}=axes(yaw,pitch);
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,focus=eye;
 for(const {id,x,y,z} of tiles){
  if(id===at)focus=[x,y+.68,z];
  const u=x*right[0]+z*right[2],v=x*up[0]+y*up[1]+z*up[2];
  l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);t=Math.max(t,v+1.6*up[1]);
 }
 for(const p of landmarks){
  const u=dot(p,right),v=dot(p,up);
  l=mix(l,Math.min(l,u),show);r=mix(r,Math.max(r,u),show);
  b=mix(b,Math.min(b,v),show);t=mix(t,Math.max(t,v),show);
 }
 const {left=0,right:edge=0,top=0,bottom=0}=insets;
 const freeW=Math.max(1,w-left-edge-8),freeH=Math.max(1,h-top-bottom-8);
 const fit=Math.max((r-l+padX)*w/freeW,(t-b+.21)*w/freeH,minSpan);
 const span=fit/zoom;
 // Zoom keys follow the selected actor immediately, including at the first
 // 1.32x step. Pinch gestures still lock their own world point via cam.pan.
 const follow=Math.max(1-zoom**-1.42,smooth(1,2.4,zoom));
 const cx=mix((l+r)*.5,dot(right,focus),follow)+(edge-left)*span/(2*w);
 const cy=mix((b+t)*.5,dot(up,focus),follow)-(bottom-top)*span/(2*w);
 const look=add(add(eye,mul(right,cx-dot(right,eye))),mul(up,cy-dot(up,eye)));
 const view=frame(add(look,pan),span,yaw,pitch);
 if(follow)view.tracking={at,follow};
 return view;
}
// A zoomed lens follows the commanded fighter. Return to the *new* tactical
// focus during the animation, before the next rules frame takes effect.
export function arrival(wide,s,e,t){
 if(!wide.tracking||!e?.frame?.at||t<=0)return wide;
 const {at,follow}=wide.tracking;
 const ally=at===s.at?null:s.allies?.find(a=>a.at===at);
 if(at!==s.at&&!ally)return wide;
 const to=ally?e.frame.allies?.find(a=>a.id===ally.id&&a.hp)?.at||e.frame.at:e.frame.at;
 if(at===to)return wide;
 const delta=mul(sub(point(to),point(at)),follow*smooth(.04,.96,t));
 const {right,up}=axes(wide.yaw,wide.pitch);
 const motion=add(mul(right,dot(right,delta)),mul(up,dot(up,delta)));
 return {...wide,look:add(wide.look,motion)};
}
const crests={ford:[3.74,4.76,-2.929],ferry:[-4.74,4.54,-2.95],archive:[0,5.63,-3.7],kiln:[0,5.4,-3.25],gate:[0,5.21,-3.2],
   scales:[0,4.7,-5.3],furrow:[-2,4.55,-7.42],orchard:[4.1,4.78,-6.4],weir:[0,5.08,-6],mill:[-3.9,5.97,-6.5],
   letter:[1,5.4,-6.12],rope:[3.58,5.84,-6.63],honey:[-3,4.77,-6.22],saltroad:[2.4,4.45,-5.7],gorge:[1.32,5.73,-6.]};
const skyline=[road?(crests[road.id]||[0,4.7,-5.3]):[2.6,4.24,-3.95]];
export function tactical(cam,width,height,insets,at){
 const portrait=width/height<.87;
 const {yaw,tilt}=cam;
 const back=smooth(.15,-.68,cos(yaw));
 const pitch=clamp(tilt+back*.46,.285,1.31);
 const disk=portrait?9.12:height<530?12.3:13.9;
 // Ease the landmark out of the fit while turning away from the facade.
 const show=road?smooth(.14,.46,cos(yaw)):smooth(.08,.4,cos(yaw+.37));
 return boardFrame(cam,width,height,insets,field,skyline,pitch,at,
  [0,1.7,-.37],disk,portrait?.94:1.26,show);
}
export function inspection(pose,id,ratio,rotation,zoom,up){
 // Interpolate the full and close framings while pinching. Switching lenses
 // at a threshold used to jerk the focus up and zoom *out* on a fallen unit.
 const beast=id==='thorn',dead=pose.dead,head=smooth(1.12,1.88,zoom);
 const y=dead?.21:beast?mix(.53,.7,head):mix(.691,1.11,head);
 const wide=dead?2:beast?mix(2.21,2.755,head):mix(2.39,1.707,head);
 const high=dead?1.15:mix(beast?1.5:1.97,1.416,head);
 return frame(shift(pose.pos,0,y+up),Math.max(wide,high*ratio)/zoom,
  pose.yaw+(beast?.52:-.526)+rotation,dead?.473:mix(.19,.084,head));
}
// Ana raises the lamp, then the light settles on the injured figure. Hold
// both in a two-shot at arm's length and track across longer distances.
export function aidView(e,poses,t,ratio){
 const caster=poses[e.actor],recipient=poses[e.healedId||'mara'];
 const from=shift(caster.pos,0,.91),to=shift(recipient.pos,0,.83);
 const d=Math.hypot(...sub(to,from)),near=1-smooth(1.05,2.52,d);
 const follow=mix(.26*near,1-.23*near,glide((t-.14)/.346));
 const focus=shift(lerp(from,to,follow),0,.14*sin(PI*follow));
 const side=Math.atan2(to[0]-from[0],to[2]-from[2])-PI/2;
 const yaw=angle(side+(cos(side)<0?PI:0),-.37,.19)+.21*(t-.5);
 const span=2.84+near*.87*d+(1-follow)*.17*d;
 return frame(focus,Math.max(span,2.14*ratio),yaw,.209+.112*sin(PI*follow));
}
function shoot(s,e,poses,t,ratio){
 if(e.actor==='healer'&&e.kind==='rally'&&e.healedId!==e.actor)return [aidView(e,poses,t,ratio),0];
 const a=place(s,e.from),b=place(s,e.origin||e.to);
 const dir=e.from===(e.origin||e.to)?poses[e.actor].yaw:aim(e.from,e.origin||e.to);
 const spinDir=cos(dir-PI/2)>=0?1:-1;
 let yaw=dir-PI/2*spinDir; // keep the camera clear of the upper retaining wall
 if(Math.abs(cos(yaw))<.32)yaw+=sin(yaw)>0?-.35:.35;
 let bearing=yaw;
 const side=sin(dir-yaw)>=0?1:-1;
 const fright=e.defeated.length?smooth(.51,.89,t):0;
 const pan=.13*sin(t*PI);
 const actor=poses[e.actor].pos;
 const high=Math.abs(b[1]-a[1]);
 const d=e.kind==='lunge'?2-smooth(.06,.34,t):Math.hypot(a[0]-b[0],a[2]-b[2]);
 let focus=shift(lerp(a,b,.47),0,.746),span=2.69,pitch=.21;
 if(e.kind==='tempest'){
  const loc=e.tiles.map(point).reduce(add,[0,0,0]);
  focus=lerp(shift(actor,0,.98),shift(mul(loc,1/Math.max(1,e.tiles.length)),0,.54),smooth(.19,.42,t));
  span=2.82+smooth(.185,.451,t)*8.4;pitch=.47;bearing=-.312;yaw=bearing+.17*t;
 }else if(['beacon','lantern','sanctuary','rally','renew'].includes(e.kind)){
  bearing=dir-.83;yaw=bearing+t*.47;
  focus=shift(actor,0,.98);
  if(e.kind==='beacon')focus=lerp(focus,road?shift(point(e.to),0,.84):[5.49,1.49,2],.44);
  span=2.54+.81*t;pitch=.21-.12*sin(t*PI);
 }else if(casting(e.kind)||e.kind==='arrow'||e.attack==='arrow'){
  const arrow=e.kind==='arrow'||e.attack==='arrow';
  const launch=arrow&&e.origin?b:a,land=arrow&&e.origin?a:b;
  // Lead the missile. The shooter and intended landing are known before
  // release, so the camera needn't race the projectile across the field.
  const follow=glide((t-.148)/.317);
  yaw+=side*(.195-.314*follow);
  if(d>2.12){
   focus=shift(lerp(launch,land,.20+.77*follow),0,mix(1,arrow?.74:.63,follow)+.12*sin(follow*PI));
   span=(arrow?3.05:3.88)+(1-follow)*Math.min(.93,d*.16);
   pitch=mix(.22,arrow?.26:.47,follow);
  }else{
   focus=shift(lerp(launch,land,.29+.3*follow),0,.84);
   span=2.69+d*.68;pitch=.25+.18*follow;
  }
 }else if(walk(e.kind)){
  focus=shift(actor,0,.66);
  span=e.kind==='enemy-move'?6.9:5.27;pitch=.419;
  yaw-=side*(.55-.25*t);
 }else if(['poison','burn','guard'].includes(e.kind)){
  focus=shift(actor,0,.755);
  bearing=dir-.54;yaw=bearing+.23*t;span=2.38;pitch=.16;
 }else{
  yaw+=side*(.265-.43*t);
  const hit=sin(PI*smooth(.115,.854,t));
  const contact=poses[e.attacker||e.actor].pos;
  const victim=poses[e.attacker?'mara':e.hits[0]]?.pos||b;
  focus=shift(lerp(contact,victim,.49),0,.746-.059*hit);
  span=2.91-.58*hit+high*.49+Math.max(0,d-1);
  pitch=.218-.112*hit+.202*fright+.08*high;
 }
 if(fright){
  const body=e.defeated.map(id=>poses[id].pos).reduce(add,[0,0,0]);
  focus=lerp(focus,shift(mul(body,1/e.defeated.length),0,.294),.646*fright);span+=.309*fright;pitch+=.165*fright;
 }
 const safe=Math.max(1.78,1.965+high*.34-fright*.11);
 return [frame(focus,Math.max(span,safe*ratio*(1-.067*sin(t*PI))),yaw,clamp(pitch,.084,.906)),bearing];
}
// Ordinary turns keep the map's orientation. With Auto we stay at the
// player's chosen scale unless this is a decisive action. The trigger is
// latched on the order, so tapping Stop during a shot cannot move the lens.
export function battleShot(wide,shot,s,e,t,ratio,power,bearing,{auto=false,fast=false}={}){
 const kind=e.kind;
 if(!power||walk(kind)||['poison','burn','weather','guard','renew'].includes(kind))return wide;
 const win=e.frame?.result==='win',finishing=win||!!e.defeated?.length||kind==='beacon';
 const follow=wide.tracking?.follow||0;
 if(auto&&!finishing&&!follow)return wide;
 const weight=power*shotPulse(e,t,false);
 if(!weight)return wide;
 const enemy=e.attacker||s.foes.some(u=>u.id===e.actor);
 const strength=(fast?.58:1)*(1-.83*follow);
 const group=e.hits?.length>1||e.damage?.length>1;
 const lift=auto?(finishing?.14:0):group?.19:finishing?1.03:enemy?.21:casting(kind)?.54:.66;
 // Set a single focal length for the action. Enemy recoil, closing
 // distance and the moving projectile must not pulse the camera a second
 // time. Neither a close manual view nor a wide phone frame is enlarged
 // beyond what can show the two combatants together.
 const room=Math.max(1,wide.span/Math.max(4.2,ratio*2.67));
 const gain=Math.min(1+lift*strength,room);
 const span=gain===1?wide.span:wide.span*Math.exp(-weight*Math.log(gain));
 const limit=(auto||group?0:enemy?.063:finishing?.275:.179)*strength;
 const orbit=angle(wide.yaw,bearing,1)-wide.yaw;
 const sweep=angle(bearing,shot.yaw,1)-bearing;
 const yaw=wide.yaw+limit*weight*Math.tanh(orbit+sweep);
 const pitch=mix(wide.pitch,shot.pitch,limit*weight*.84);
 // Zoom about the point of contact in screen space. Keep the subject
 // where the player was looking instead of recentering every target.
 const a=axes(wide.yaw,wide.pitch),b=axes(yaw,pitch),delta=sub(shot.look,wide.look);
 const center=(auto?0:group?.13:enemy?.11:finishing?.46:.28)*strength;
 function offset(axis,edge){
  const initial=dot(delta,axis);
  const goal=clamp((1-center)*initial,-edge*wide.span,edge*wide.span);
  return mix(initial,goal,weight)*span/wide.span;
 }
 const x=offset(a.right,.34),y=offset(a.up,.31/ratio);
 const axial=dot(delta,a.toward);
 const keep=add(add(mul(b.right,x),mul(b.up,y)),mul(b.toward,axial));
 return frame(sub(shot.look,keep),span,yaw,pitch);
}
export function cinematic(wide,s,e,poses,t,ratio,power=1,hold=false,options){
 if(!e||e.kind==='weather')return wide;
 wide=arrival(wide,s,e,t);
 if(!power)return wide;
 const [shot,bearing]=shoot(s,e,poses,t,ratio);
 if(!hold)return battleShot(wide,shot,s,e,t,ratio,power,bearing,options);
 const walkPower=e.kind==='enemy-move'?.51:e.kind==='move'?.62:1;
 const pulse=shotPulse(e,t,hold);
 const k=power*walkPower*pulse;
 return blendShot(wide,shot,k,e,bearing);
}
