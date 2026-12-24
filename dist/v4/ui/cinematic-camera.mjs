// The film director for cinematic Auto battle. It only reads the battle: the
// player's own camera, the rules and the save never change. The camera is
// orthographic, so a shot is a bearing, a tilt, a width and a point of aim.
// It holds still. The bearing never turns, and the frame moves only when the
// next action would leave it.
import {actionSubjects} from '../../shrine/action-focus.mjs';
import {smooth,mix,lerp,sin,cos} from '../../shrine/forge.mjs';

const quiet=['weather','tide','interrupt','recovery'];
const delta=(a,b)=>Math.atan2(sin(a-b),cos(a-b));
// How long one reframing takes, and the slower settle for the curtain call.
export const ease=1.3,curtainEase=3;

// Frame standing figures in the projected axes, then aim at their middle.
// The film bars cover the top and bottom, so keep everyone between them.
const open=.84;
export function fit(subjects,yaw,pitch,aspect,{height=3.4,width=3.2,pad=.55}={}){
 const right=[cos(yaw),0,-sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch)];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
 const middle=[0,0,0];
 for(const {feet,height:tall=1.76,radius=.55} of subjects){
  const x=dot(feet,right),y=dot(feet,up);
  l=Math.min(l,x-radius);r=Math.max(r,x+radius);
  b=Math.min(b,y-.2);t=Math.max(t,y+tall*up[1]+.2);
  for(let i=0;i<3;i++)middle[i]+=feet[i]/subjects.length;
 }
 const span=Math.max(width,height*aspect,r-l+pad*2,(t-b+pad*2)*aspect/open);
 const x=(l+r)/2-dot(middle,right),y=(b+t)/2-dot(middle,up);
 return {look:middle.map((v,i)=>v+right[i]*x+up[i]*y),span,yaw,pitch};
}

export function between(a,b,k){
 if(k<=0)return a;
 if(k>=1)return b;
 return {look:lerp(a.look,b.look,k),span:a.span*(b.span/a.span)**k,
  yaw:a.yaw+delta(b.yaw,a.yaw)*k,pitch:mix(a.pitch,b.pitch,k)};
}

const fatal=e=>!!e?.hits?.some(h=>h.dead);

// The killing blow lingers. Start after contact so its sound stays in time.
export function slowMotion(clip){
 if(!clip||!fatal(clip.event))return 1;
 return clip.progress>=.46&&clip.progress<.7?.42:1;
}

// Screen position in shares of the frame's width and height, from its middle.
function onScreen(view,p,aspect){
 const [x,y,z]=p.map((v,i)=>v-view.look[i]),{yaw,pitch,span}=view;
 const across=x*cos(yaw)-z*sin(yaw);
 const up=y*cos(pitch)-(x*sin(yaw)+z*cos(yaw))*sin(pitch);
 return [across/span,up*aspect/span];
}
// Everyone already stands well inside this shot, and it isn't much too wide.
function holds(view,goal,subjects,aspect){
 if(view.span>goal.span*1.4)return false;
 return subjects.every(({feet,height=1.76})=>[0,height].every(h=>{
  const [x,y]=onScreen(view,[feet[0],feet[1]+h,feet[2]],aspect);
  return Math.abs(x)<.4&&Math.abs(y)<.4;
 }));
}

export function makeDirector(){
 let shot,move,event,curtain=false;
 function reset(){shot=move=event=undefined;curtain=false}

 const figures=(o,list)=>list.flatMap(u=>{const feet=o.anchor?.(u.id)||o.point(u.at);return feet?[{feet}]:[]});
 const standing=o=>o.state.units.filter(u=>u.hp&&!u.safe&&!u.yielded);
 // One composition takes in the whole action: a walk's full path, or the
 // attacker together with everyone the blow reaches.
 function cast(o){
  const e=o.clip.event;
  if(quiet.includes(e.kind)&&!e.hits?.length&&!e.damage?.length||e.kind==='win'||e.kind==='loss')return [];
  return actionSubjects(e,{point:o.point,anchor:o.anchor,units:o.state.units});
 }
 function compose(o,subjects){
  const aspect=o.width/o.height;
  return fit(subjects,o.base.yaw,o.base.pitch-.04,aspect,{height:4.4,width:5,pad:.8});
 }
 function steer(o,goal,length){
  // A cut is calmer than sweeping across the court.
  const far=Math.hypot(...goal.look.map((v,i)=>v-shot.look[i]))>shot.span*.75||
   Math.abs(delta(goal.yaw,shot.yaw))>.6;
  if(far){shot=goal;move=undefined}
  else move={from:shot,to:goal,at:o.time,length};
 }

 // `authored` is a shot already composed for a summons or a giant. Those
 // are kept whole. Everything else holds, or eases once to a new frame.
 function frame(o){
  if(o.reduce)return shot=o.base;
  if(o.authored){
   event=move=undefined;
   return shot=o.authored;
  }
  const first=!shot;
  if(first){
   const {look,span,yaw,pitch}=o.from||o.base;
   shot={look,span,yaw,pitch};
  }
  if(o.clip){
   if(o.clip.event!==event){
    event=o.clip.event;
    const subjects=cast(o);
    if(subjects.length){
     const goal=compose(o,subjects);
     if(first||!holds(move?.to||shot,goal,subjects,o.width/o.height))steer(o,goal,ease);
    }
   }
  }else if(o.state.result){
   if(!curtain){
    curtain=true;
    const alive=standing(o),heroes=alive.filter(u=>u.side==='hero');
    const subjects=figures(o,o.state.result==='win'&&heroes.length?heroes:alive);
    if(subjects.length)steer(o,compose(o,subjects),curtainEase);
   }
  }else if(first){
   // Turned on between orders: settle once on whoever acts next.
   const alive=standing(o),actor=alive.find(u=>u.id===o.state.active);
   const subjects=figures(o,actor?[actor]:alive);
   if(subjects.length)steer(o,compose(o,subjects),ease);
  }
  if(move){
   const k=smooth(0,move.length,o.time-move.at);
   shot=between(move.from,move.to,k);
   if(k===1)move=undefined;
  }
  return shot;
 }
 return {frame,reset};
}
