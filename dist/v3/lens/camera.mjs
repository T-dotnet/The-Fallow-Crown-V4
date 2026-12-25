import {actionSubjects} from '../../shrine/action-focus.mjs';
import {clamp,smooth} from '../../shrine/forge.mjs';
import {guardLimit} from './optics.mjs';
export {subjects,fitAction,giantJoint,footprint};
export const focusThreshold=1.6;
const gentleRadius=6.6;

// Keep the lens in the same horizontal axes as the renderer. The camera's
// elevation is deliberately absent. A tall figure's feet and eyes have the
// same focus distance even when the camera is high above a stair.
export function groundPoint(p,{look,yaw}){
 const x=p[0]-look[0],z=p[2]-look[2],c=Math.cos(yaw),s=Math.sin(yaw);
 return [x*c-z*s,x*s+z*c];
}

const giantPart=id=>id==='boss'||id==='left'||id==='right';
function giantJoint(world,id){
 if(giantPart(id)&&world?.cast?.lord)return world.cast.lord.anchor?.(id);
 return world?.cast?.bird?.anchor?.(id);
}
function footprint(id,world){
 if(giantPart(id)){
  if(world?.cast?.lord||world?.cast?.bird)return id==='boss'?1.66:1.26;
  return id==='boss'?1.17:.96;
 }
 return ['heart','hammer','censer','halo','beast','thorn','knight'].includes(id)?.97:.73;
}

function subjects({board,state,clip,world}){
 const point=at=>board.cell(at)?board.point(at):null;
 const anchor=id=>world?.anchor?.(id)||giantJoint(world,id);
 const units=state.units,event=clip?.event;
 const cast=event?actionSubjects(event,{point,anchor,units}):[];
 function add(at,id){
  if(!at||cast.some(u=>u.at===at))return;
  const feet=point(at);
  if(feet)cast.push({at,id,feet});
 }
 if(event){
  // Keep the landing square of a shove, harpoon pull or jump in the
  // original shot. The shelf must not race the victim across the board.
  for(const at of event.path||[])add(at,event.actor);
  for(const hit of event.hits||[])if(hit.to!==hit.at)add(hit.to,hit.id);
  // The face and its moving weapon share the shot, even when the
  // attack belongs to a separately targeted hand, antler or coil.
  if(world?.cast?.lord&&event.kind==='sweep')add(board.spawn.boss,'boss');
 }
 // Some acts attach attack labels to a live joint several squares away
 // from its seat. Include both ends to protect a perched wing or bell.
 for(const {at,id} of cast.slice()){
  const joint=giantJoint(world,id);
  if(joint)cast.push({feet:[joint[0],joint[1]-.65,joint[2]],id,at,height:1.55,radius:.9});
 }
 return cast.map(({feet,id,radius=.525,height=1.76})=>({feet,radius:footprint(id,world),width:radius,height}));
}

// Keep the original desktop camera path. A long arrow, a knockback or
// a tall stair can put the shooter outside the tracking shot at impact.
// Only adjust the axes that would lose someone, and let the view settle
// back exactly where the player left it. The phone director already fits
// its cast. Summons, establishing shots and Auto have their own cameras.
function fitAction(view,cast,{width:w=1280,height:h=800,clip}){
 if(cast.length<2)return view;
 const t=clip.progress,k=smooth(.04,.265,t)*(1-smooth(.72,.955,t));
 if(!k)return view;
 const {yaw,pitch,look}=view,c=Math.cos(yaw),s=Math.sin(yaw);
 const cv=Math.cos(pitch),sv=Math.sin(pitch);
 let l=Infinity,r=-Infinity,b=Infinity,a=-Infinity;
 for(const u of cast){
  const [x,z]=groundPoint(u.feet,view),y=(u.feet[1]-look[1])*cv-z*sv;
  l=Math.min(l,x-u.width);r=Math.max(r,x+u.width);
  a=Math.max(a,y+u.height*cv+.13);b=Math.min(b,y-.15);
 }
 const side=.5-Math.min(.048,52/w);
 const top=(h*.5-Math.min(106,h*.18))/w,bottom=(h*.5-Math.min(62,h*.15))/w;
 const span=Math.max(view.span,(r-l)/(2*side),(a-b)/(top+bottom));
 // Ease the stop over a fraction of a tile as a figure approaches the
 // edge. This avoids sudden changes in tracking velocity at the boundary.
 function centre(lo,hi){
  const pad=Math.min(.22,(hi-lo)*.5);
  if(pad<=0||lo>=pad)return lo;
  if(hi<=-pad)return hi;
  if(lo>-pad)return (lo+pad)**2/(4*pad);
  if(hi<pad)return -((hi-pad)**2)/(4*pad);
  return 0;
 }
 const x=centre(r-side*span,l+side*span)*k,y=centre(a-top*span,b+bottom*span)*k;
 if(!x&&!y&&span===view.span)return view;
 return {...view,span:view.span+(span-view.span)*k,
  look:[look[0]+x*c-y*sv*s,look[1]+y*cv,look[2]-x*s-y*sv*c]};
}

// Follow the line joining the principals. Looking straight along an
// arrow's flight, limit the slope and instead extend the clear interval.
// Enclosing the entire cast also protects the segment between any pair,
// including a high projectile arc, the full route of a run or a chain hit.
export function focusShelf(view,cast){
 const points=cast.map(({feet,radius})=>[...groundPoint(feet,view),radius]);
 let slope=0;
 if(points.length>=2){
  const [a,b]=points[0],[x,z]=points[1],dx=x-a,dz=z-b;
  slope=clamp(-dx*dz/(dx*dx+.055),-1.42,1.42);
 }
 const norm=Math.hypot(slope,1),r=slope/norm,f=1/norm;
 let lo=Infinity,hi=-Infinity;
 for(const [x,z,radius] of points){
  const distance=x*r+z*f;
  lo=Math.min(lo,distance-radius);hi=Math.max(hi,distance+radius);
 }
 return [r,f,points.length?(lo+hi)*.5:0,Math.max(points.length?.88:1.06,(hi-lo)*.5+.09)];
}

// Keep subject framing independent of blur, including when Sharp is selected.
export function activeShot(view,{clip,approach,reduce,cinema=true,tracking,base,board}){
 const e=clip?.event;
 if(!e||!cinema||reduce||approach||view.procession)return false;
 // A guard can have a directed close-up. A move shown on the untouched
 // tactical camera must not switch lenses just because a clip started.
 if(tracking&&(e.kind==='guard'||e.kind==='end'))return true;
 if(tracking===false&&view===base)return false;
 // Defeated giants have a final directed shot before the result screen.
 if(e.kind==='win'&&board?.heroic&&e.actor==='boss'&&view!==base)return true;
 return !['tide','interrupt','weather','recovery','guard','end','win','loss'].includes(e.kind)||
  !!(e.hits?.length||e.damage?.length);
}
// The wide reference uses soft outer edges at the ordinary board pitch.
// Keep each standing figure clear even on a raised tile near a screen edge.
function wideScene(view,{state,board,world},radius){
 if(!state?.units||!board)return null;
 const guards=[];
 const {pitch,look}=view;
 for(const u of state.units){
  if(u.safe||u.yielded||!u.hp||!board.cell(u.at))continue;
  const feet=world?.anchor?.(u.id)||giantJoint(world,u.id)||board.point(u.at);
  const [x,z]=groundPoint(feet,view);
  const y=(feet[1]+.67-look[1])*Math.cos(pitch)-z*Math.sin(pitch);
  if(guards.length>=3*guardLimit)return null;
  guards.push(x,y,Math.max(.702,footprint(u.id,world)*.9));
 }
 const n=Math.hypot(.21,1);
 return {wide:true,plane:[.21/n,1/n,0,1.34],feather:3.98,radius:radius*(board.aperture??1),guards};
}

function portrait({state,locked,world,board}){
 if(!locked)return;
 const u=state?.units?.find(u=>u.at===locked&&u.hp&&!u.safe&&!u.yielded);
 if(!u||!board?.cell(u.at))return;
 const feet=world?.anchor?.(u.id)||giantJoint(world,u.id)||board.point(u.at);
 return [{feet,radius:footprint(u.id,world)}];
}

function pullFocus(band,plane,weight){
 if(!plane||!weight||!band||band.wide)return;
 if(plane.every((v,i)=>Math.abs(v-band.plane[i])<1e-5))return;
 band.prior=plane;
 band.hold=weight;
}

export function lensView(view,opts){
 const {base,zoom=1,mode='action',width=1280,height=800}=opts;
 const active=activeShot(view,opts);
 const cast=active?(opts.cast||subjects(opts)):null;
 if(active&&opts.manual&&view!==base)view=fitAction(view,cast,opts);
 if(mode==='sharp'||opts.approach||view.procession||opts.reduce)
  return {...view,focusBand:null};
 // The base already contains manual zoom. Account for it exactly once.
 const close=base?zoom*base.span/view.span:active?14.5/view.span:zoom;
 const short=Math.min(width,height);
 // Keep the wide exposure through the approach. The two different depth
 // fields crossfade once, instead of closing and reopening the aperture.
 const wideRadius=gentleRadius*clamp(short/1366,.27,1);
 const bridge=mode==='gentle'&&active&&cast.length>0;
 const rimRadius=wideRadius*(1-smooth(1.16,focusThreshold,bridge?zoom:close));
 if(mode==='gentle'&&close<=focusThreshold){
  return {...view,focusBand:rimRadius>.07?wideScene(view,opts,rimRadius):null};
 }
 if(!(close>focusThreshold))return {...view,focusBand:null};
 // Explicitly framing a character in Gentle also isolates their portrait.
 // Panning, plain zoom and square selection alone don't choose a subject.
 const locked=mode==='gentle'&&(!opts.clip||view===base||opts.manual)&&portrait(opts);
 const principals=active?cast:locked;
 if(!principals?.length)return {...view,focusBand:null};
 // A tight action shot gets B+. Keep the same full-width clear strip
 // through the weapons and the target, then soften scenery sooner.
 const boost=active?1+.2*smooth(1.9,2.2,close):1;
 const scale=clamp(short/1228,.41,1);
 const strength=smooth(focusThreshold,2.2,close);
 const band={plane:focusShelf(view,principals),feather:1.36,radius:gentleRadius*boost*scale,guards:[]};
 if(bridge&&strength<1&&rimRadius>.07){
  const wide=wideScene(view,opts,rimRadius);
  if(wide){
   band.rim=1-strength;
   band.rimRadius=wide.radius;
   band.guards=wide.guards;
  }
 }
 if(!band.rim)band.radius*=strength;
 // A player can initiate an attack from an already magnified board.
 // Return to their chosen focus without flashing at either clip boundary.
 if(active&&opts.manual&&zoom>focusThreshold){
  const t=opts.clip.progress;
  const k=smooth(0,.19,t)*(1-smooth(.81,1,t));
  const resting=locked?gentleRadius*scale*smooth(focusThreshold,2.2,zoom):0;
  band.radius=resting+(band.radius-resting)*k;
  if(!band.radius)return {...view,focusBand:null};
  if(locked)pullFocus(band,focusShelf(view,locked),1-k);
 }
 return {...view,focusBand:band};
}

// The desktop director eases out of its previous shot. A phone either
// holds that same composition or cuts directly to a new group. Allow for
// the small fraction of a frame elapsed by the time an order first draws.
function continuesShot(a,b){
 return Math.abs(b.span/a.span-1)<.03&&Math.abs(b.pitch-a.pitch)<.03&&
  Math.cos(a.yaw-b.yaw)>.9995&&Math.hypot(a.look[0]-b.look[0],a.look[1]-b.look[1],a.look[2]-b.look[2])<a.span*.03;
}

// An animated joint may move between frames. Measure it once per order to
// keep the attacker, target and path in focus without chasing a swinging arm.
export function focusTrack(render=lensView){
 let event,cast,held,prior,board;
 return (view,opts)=>{
  const tracking=opts.tracking&&!opts.reduce&&opts.cinema!==false&&
   !opts.approach&&!view.procession&&opts.mode!=='sharp'&&opts.mode!=='low'&&!opts.state?.result;
  if(board!==opts.board){
   board=opts.board;event=cast=held=prior=null;
  }
  if(activeShot(view,opts)){
   if(opts.clip.event!==event){
    prior=tracking&&held&&continuesShot(held.view,view)?held.cast:null;
    event=opts.clip.event;
    cast=subjects(opts);
   }
   if(cast.length){
    const frame=render(view,{...opts,cast});
    held=tracking?{event,cast,view}:null;
    // A run can end in a strike without a camera cut. Ease the depth
    // change through the wind-up, and settle well before contact.
    if(held&&prior&&opts.clip.progress<.21&&frame.focusBand&&!frame.focusBand.wide){
     // Project both groups through the same camera and edition. In V4 the
     // board still contributes to the plane when the push is partial.
     const old=render(view,{...opts,cast:prior}).focusBand;
     pullFocus(frame.focusBand,old?.plane,1-smooth(0,.21,opts.clip.progress));
    }
    return frame;
   }
  }
  // Auto holds its shot through a pause, weather tick or silent reaction.
  // Borrow only the captured focus points, never replay the action. The
  // director drops tracking on a pan, return to planning or end of battle.
  if(tracking&&held){
   held.view=view;
   return render(view,{...opts,manual:false,clip:{event:held.event},cast:held.cast});
  }
  event=cast=held=prior=null;
  return render(view,opts);
 };
}
