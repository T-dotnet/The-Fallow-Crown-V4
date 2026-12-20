import {actionSubjects} from '../../shrine/action-focus.mjs';
import {clamp,smooth} from '../../shrine/forge.mjs';
import {guardLimit} from './optics.mjs';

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

function subjects({board,state,clip,world,locked,selected}){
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
 }else if(locked||selected){
  if(selected)add(units.find(u=>u.id===state.active)?.at,state.active);
  for(const at of [selected,locked])if(at)add(at,units.find(u=>u.at===at)?.id);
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
export function focusShelf(view,cast,miniature=false){
 const points=cast.map(({feet,radius})=>[...groundPoint(feet,view),radius]);
 let slope=miniature?.21:0;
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

function guards(view,plane,{board,state,world},only){
 const [r,f,mid,half]=plane,keep=[];
 for(const u of state.units){
  if(only&&only!==u.id)continue;
  if(u.safe||u.yielded||!u.hp||!board.cell(u.at))continue;
  const feet=world?.anchor?.(u.id)||giantJoint(world,u.id)||board.point(u.at);
  const [x,z]=groundPoint(feet,view),radius=footprint(u.id,world);
  if(Math.abs(x*r+z*f-mid)+radius<=half)continue;
  keep.push(x,z,radius);
  if(keep.length>=3*guardLimit)break;
 }
 return keep;
}

// Provide an explicit, per-draw optical prescription. Never mutate the
// camera used by hit tests, a held action cut or a summon director.
export function lensView(view,opts){
 const {base,zoom=1,mode='action',width=1280,height=800,reduce,cinema=true}=opts;
 const miniature=mode==='diorama';
 const moving=!!opts.clip&&cinema&&!reduce;
 // During the two processions the director lifts the spirit clear of
 // scenery along the eye ray. Focusing on the caster would blur its face.
 if(opts.approach||view.procession||mode==='sharp'&&(!moving||!opts.manual))return {...view,focusBand:null};
 const cast=moving?(opts.cast||subjects(opts)):null;
 if(opts.manual&&moving&&view!==base)view=fitAction(view,cast,opts);
 const close=base?zoom*base.span/view.span:Math.max(zoom,opts.clip?14.5/view.span:1);
 const strength=miniature?1:smooth(1.19,1.96,close);
 if(mode==='sharp'||!strength)return {...view,focusBand:null};
 const plane=focusShelf(view,cast||subjects(opts.clip?{...opts,clip:null}:opts),miniature);
 // On a planning shot preserve all standing figures, not just the
 // inspected unit. This also protects idling units in reduced motion.
 const keep=moving&&cast.length?[]:guards(view,plane,opts);
 const scale=smooth(370,980,Math.min(width,height));
 const radius=(miniature?2.36+.94*scale:1.86+.84*scale)*strength;
 const feather=moving?miniature?1.32:1.71:miniature?2.23:2.86;
 return {...view,focusBand:{plane,feather,radius,guards:keep}};
}

// Measure an animated rig only once per event. Hold focus with the
// director between consecutive Auto orders, including brief silent beats.
export function focusTrack(){
 let event,cast,held,band,mode;
 const unchanged=v=>held===v||held&&held.span===v.span&&held.pitch===v.pitch&&held.yaw===v.yaw&&
  held.look.every((x,i)=>x===v.look[i]);
 return (view,opts)=>{
  const e=opts.clip?.event;
  const live=opts.cinema!==false&&!opts.reduce;
  const pause=e?['tide','weather','interrupt','recovery'].includes(e.kind)&&!e.hits?.length&&!e.damage?.length:opts.auto;
  if(pause&&live&&mode===opts.mode&&unchanged(view)){
   // A silent reaction can stun a sentry away from the original impact.
   // Keep the original shelf steady and shield that sentry separately.
   if(band&&e?.kind==='interrupt'&&e.actor&&event!==e){
    const extra=guards(view,band.plane,opts,e.actor);
    if(extra.length&&band.guards.length+extra.length<=3*guardLimit)
     band={...band,guards:[...band.guards,...extra]};
    event=e;cast=null;
   }
   return {...view,focusBand:band};
  }
  if(e!==event||mode!==opts.mode){
   event=e;mode=opts.mode;
   cast=e&&live&&(mode!=='sharp'||opts.manual)?subjects(opts):null;
  }
  const frame=lensView(view,{...opts,cast});
  held=view;band=frame.focusBand;
  return frame;
 };
}
