// Glassfen B and B+ share one focal plane throughout a camera move.
import {smooth,mix} from '../../shrine/forge.mjs';
import {groundPoint,subjects,fitAction,focusShelf,activeShot,giantJoint,footprint,
 focusTrack as trackSubjects} from '../../v3/lens/camera.mjs';
import {glassfen,outline} from './profile.mjs';
import {tiltWeight} from './optics.mjs';

export const focusThreshold=1.6;
const gentleRadius=6.6;

// Measure the chamfered tray along the focus axis. The window may include
// substantial empty tabletop on a phone or after rotating a narrow map.
function wideScene(view,model,radius,briefing,ratio){
 const slope=.13;
 let near=-Infinity,far=Infinity;
 for(const corner of outline(0,0,model||glassfen)){
  const [x,z]=groundPoint(corner,view);
  const d=x*slope+z;
  near=Math.max(near,d);
  far=Math.min(far,d);
 }
 // On a castle the tray runs far beyond the frame. Measure what is in view.
 if(model?.scale&&!briefing){
  const seen=.62*view.span*ratio/Math.sin(view.pitch);
  near=Math.max(1,Math.min(near,seen));far=Math.min(-1,Math.max(far,-seen));
 }
 const half=(near-far)*.5;
 // Keep the full tray, including raised scenery and the front rank, in
 // focus while reading the objective. Only the outlying islands fall away.
 if(briefing)return {wide:true,plane:[slope,1,(near+far)*.5,half],tilt:0,feather:.42*half,radius,guards:[]};
 const mid=(near+far)*.5-(1.26-view.look[1])*tiltWeight/Math.tan(view.pitch);
 // Everything at a given depth gets the same lens, including the figures.
 // A circular mask around a moving unit would sharpen the scenery behind it.
 return {wide:true,plane:[slope,1,mid,.29*half],tilt:tiltWeight,feather:.71*half,radius,guards:[]};
}

export function lensView(view,opts){
 const {base,zoom=1,mode='action',width=1280,height=800}=opts;
 const active=activeShot(view,opts);
 const cast=active?(opts.cast||subjects(opts)):null;
 if(active&&opts.manual&&view!==base)view=fitAction(view,cast,opts);
 if(mode==='sharp'||mode==='low'||opts.approach||opts.reduce)
  return {...view,focusBand:null};

 // Drive the transition with the camera itself, in either direction.
 // A pan, a walk or a guard at the resting zoom cannot pulse the lens.
 const push=base?base.span/view.span:active?14.5/view.span:1;
 const close=zoom*push;
 // A unit on a large campaign map can occupy half the pixels it does in
 // Glassfen. Limit the circle of confusion by the projected tile scale
 // so a distant miniature still has a readable silhouette.
 const tilePixels=width/view.span;
 const radius=Math.min(gentleRadius*Math.min(1,Math.min(width,height)/1150),.42+.072*tilePixels);
 const boost=1+.2*smooth(focusThreshold,2.2,close);
 if(mode!=='gentle'){
  if(!cast?.length||close<=focusThreshold)return {...view,focusBand:null};
  // Stay sharp between orders in Auto, behind a following camera or on a
  // manually zoomed board. Ease the blur up and away again with each one,
  // even if the camera stays above the threshold the whole time.
  let strength=smooth(focusThreshold,2.2,close);
  if(opts.auto||opts.tracking||opts.manual&&zoom>focusThreshold){
   // A held shot has no clock. A walk leads up to an action and can be too
   // short to fade, so an order that only moves stays sharp too.
   const walk=(opts.auto||opts.tracking)&&/move$/.test(opts.clip.event.kind);
   const t=opts.clip.progress??1;
   strength*=walk?0:smooth(0,.19,t)*(1-smooth(.81,1,t));
   if(!strength)return {...view,focusBand:null};
  }
  return {...view,focusBand:{plane:focusShelf(view,cast),feather:1.71,
   radius:radius*boost*strength,guards:[]}};
 }

 const band=wideScene(view,opts.model,radius,opts.briefing,height/width);
 const k=cast?.length||view.procession?smooth(1.03,2.2,push):0;
 if(!k)return {...view,focusBand:band};
 // Processions lift the spirit off the board. Track the camera's point
 // of interest instead of the empty square under the apparition.
 const shelf=view.procession?[0,1,0,1.46]:focusShelf(view,cast);
 // Morph the plane itself. Fading the whole aperture out and back in made
 // the field snap to full sharpness halfway through each attack.
 const plane=band.plane.map((v,i)=>mix(v,shelf[i],k));
 return {...view,focusBand:{plane,tilt:tiltWeight*(1-k)/plane[1],
  feather:mix(band.feather,1.91,k),radius:radius*mix(1,boost,k),guards:[]}};
}

// The cinematic view keeps one soft background from start to finish. Its
// strength never changes and it never follows one actor: the sharp zone holds
// the point of aim and every standing figure in frame. It lands with a cut,
// opens quickly for a figure that needs it and closes slowly.
export function filmFocus(){
 let last,lo,hi;
 return (view,{state,board,world,width=1280,height=800,film})=>{
  const {yaw,pitch,span,look}=view,time=film?.time;
  const tall=span*height/width;
  let near=-1,far=1;
  for(const u of state?.units||[]){
   if(!u.hp||u.swallowed||u.safe||u.yielded||!board?.cell(u.at))continue;
   const feet=world?.anchor?.(u.id)||giantJoint(world,u.id)||board.point(u.at);
   const [x,z]=groundPoint(feet,view);
   const up=(feet[1]+1-look[1])*Math.cos(pitch)-z*Math.sin(pitch);
   if(Math.abs(x)>span*.55||Math.abs(up)>tall*.55)continue;
   const reach=footprint(u.id,world);
   near=Math.min(near,z-reach);far=Math.max(far,z+reach);
  }
  const dt=time-last?.time;
  const cut=!(dt>=0&&dt<1)||Math.abs(Math.sin((yaw-last.yaw)/2))>.04||
   Math.abs(Math.log(span/last.span))>.15||Math.hypot(...look.map((v,i)=>v-last.look[i]))>span*.2;
  if(cut){lo=near;hi=far}
  else{
   const ease=widening=>1-Math.exp(-dt/(widening?.12:.8));
   lo=mix(lo,near,ease(near<lo));
   hi=mix(hi,far,ease(far>hi));
  }
  last={time,yaw,span,look};
  return {plane:[0,1,(lo+hi)/2,(hi-lo)/2+.15],feather:1.36,
   radius:gentleRadius*Math.max(.45,Math.min(1,Math.min(width,height)/1150)),guards:[]};
 };
}

function samePose(a,b){
 return a===b||a&&a.span===b.span&&a.pitch===b.pitch&&a.yaw===b.yaw&&
  a.look.every((x,i)=>x===b.look[i]);
}

// Hold the subjects, not the projection. The V4 plane and tilt still need
// to follow the camera as it settles during a pause or a silent reaction.
export function focusTrack(){
 const track=trackSubjects(lensView);
 return (view,opts)=>{
  if(opts.tracking===undefined&&opts.auto&&opts.base)
   opts={...opts,tracking:!samePose(view,opts.base)};
  const frame=track(view,opts),band=frame.focusBand;
  // Action has cleared since the last order, so don't pull focus from it.
  if(opts.mode!=='gentle'&&band?.prior){delete band.prior;delete band.hold}
  return frame;
 };
}
